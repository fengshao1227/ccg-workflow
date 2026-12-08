import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'pathe'
import { afterAll, describe, expect, it, vi } from 'vitest'
import fs from 'fs-extra'

// Keep every homedir()-relative read/write (CCG config, ~/.claude.json) in a sandbox.
const sandbox = vi.hoisted(() => {
  const { mkdtempSync } = require('node:fs') as typeof import('node:fs')
  const { join } = require('node:path') as typeof import('node:path')
  return mkdtempSync(join(require('node:os').tmpdir(), 'ccg-hookreg-home-'))
})
vi.mock('node:os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:os')>()
  return { ...actual, homedir: () => sandbox }
})

const { getAllCommandIds, installWorkflows, supportsOptionalHookEvents, uninstallWorkflows } = await import('../installer')

const EXPECTED = readFileSync(join(__dirname, '..', 'installer.ts'), 'utf-8').match(/EXPECTED_BINARY_VERSION = '([^']+)'/)![1]

async function prepare(dir: string): Promise<void> {
  const bin = join(dir, 'bin', process.platform === 'win32' ? 'codeagent-wrapper.exe' : 'codeagent-wrapper')
  await fs.outputFile(bin, `#!/usr/bin/env node\nconsole.log("codeagent-wrapper version ${EXPECTED}")\n`, { mode: 0o755 })
}

type Handler = { type: string, command: string, timeout?: number }
type Group = { matcher?: string, hooks: Handler[] }
const settingsOf = async (dir: string) => (await fs.readJson(join(dir, 'settings.json'))).hooks as Record<string, Group[]>
const ccgGroups = (groups: Group[] = []) => groups.filter(g => g.hooks.some(h => /hooks[\\/]ccg[\\/]/.test(h.command)))
const install = (dir: string, claudeCodeVersion: string | null = '2.1.337') => installWorkflows(getAllCommandIds(), dir, true, { mcpProvider: 'skip', mcpServers: [], claudeCodeVersion } as any)

describe.skipIf(process.platform === 'win32')('CCG hook registration in settings.json', () => {
  const dirs: string[] = []
  const fresh = async () => {
    const dir = mkdtempSync(join(tmpdir(), 'ccg-hookreg-'))
    dirs.push(dir)
    await prepare(dir)
    return dir
  }
  afterAll(async () => { for (const d of [...dirs, sandbox]) await fs.remove(d) })

  it('registers every handler with a timeout in seconds, including the session guard', { timeout: 60_000 }, async () => {
    const dir = await fresh()
    expect((await install(dir)).errors).toEqual([])
    const hooks = await settingsOf(dir)
    expect(Object.keys(hooks).sort()).toEqual(['PostToolUseFailure', 'PreToolUse', 'SessionStart', 'UserPromptSubmit'])
    for (const handler of Object.values(hooks).flatMap(groups => groups.flatMap(g => g.hooks))) {
      expect(handler.timeout).toBeGreaterThan(0)
      expect(handler.timeout).toBeLessThanOrEqual(60)
    }
    expect(hooks.PostToolUseFailure).toEqual([{ matcher: 'Bash', hooks: [{ type: 'command', command: `node ${join(dir, 'hooks', 'ccg', 'session-guards.js')}`, timeout: 5 }] }])
    expect(await fs.pathExists(join(dir, 'hooks', 'ccg', 'session-guards.js'))).toBe(true)
  })

  it('rewrites millisecond timeouts from older releases and drops duplicate CCG entries', { timeout: 60_000 }, async () => {
    const dir = await fresh()
    const ccg = (name: string, timeout: number) => ({ type: 'command', command: `node ${join(dir, 'hooks', 'ccg', name)}`, timeout })
    const user = { matcher: 'Bash', hooks: [{ type: 'command', command: 'echo mine', timeout: 30 }] }
    await fs.outputJson(join(dir, 'settings.json'), {
      env: { KEEP: '1' },
      hooks: {
        UserPromptSubmit: [{ hooks: [ccg('workflow-state.js', 10000), ccg('skill-router.js', 5000)] }, { hooks: [ccg('workflow-state.js', 10000)] }],
        SessionStart: [{ matcher: 'startup|clear|compact', hooks: [ccg('session-start.js', 15000)] }],
        PreToolUse: [user, { matcher: 'Bash|Agent', hooks: [ccg('subagent-context.js', 15000)] }],
      },
    })
    expect((await install(dir)).errors).toEqual([])
    const settings = await fs.readJson(join(dir, 'settings.json'))
    expect(settings.env).toEqual({ KEEP: '1' })
    const hooks = settings.hooks as Record<string, Group[]>
    expect(ccgGroups(hooks.UserPromptSubmit)).toHaveLength(1)
    expect(hooks.UserPromptSubmit[0].hooks.map(h => h.timeout)).toEqual([10, 5])
    expect(hooks.SessionStart[0].hooks[0].timeout).toBe(15)
    // The user's own hook keeps its place and value; CCG's entry is rewritten in its old slot.
    expect(hooks.PreToolUse).toHaveLength(2)
    expect(hooks.PreToolUse[0]).toEqual(user)
    expect(hooks.PreToolUse[1].hooks[0].timeout).toBe(15)
    expect(JSON.stringify(hooks)).not.toMatch(/"timeout":\s*(10000|5000|15000)/)
  })

  it('uninstall removes every CCG event entry, including PostToolUseFailure, and keeps user hooks', { timeout: 60_000 }, async () => {
    const dir = await fresh()
    await install(dir)
    const settings = await fs.readJson(join(dir, 'settings.json'))
    const user = { matcher: 'Bash', hooks: [{ type: 'command', command: 'echo mine' }] }
    settings.hooks.PostToolUseFailure.push(user)
    await fs.writeJson(join(dir, 'settings.json'), settings)
    expect((await uninstallWorkflows(dir)).removedHooks).toBe(true)
    expect((await fs.readJson(join(dir, 'settings.json'))).hooks).toEqual({ PostToolUseFailure: [user] })
  })

  it('skips PostToolUseFailure unless Claude Code is known to be >= 2.1.101, and drops a stale CCG entry', { timeout: 60_000 }, async () => {
    for (const version of ['2.1.100', null]) {
      const dir = await fresh()
      const user = { matcher: 'Bash', hooks: [{ type: 'command', command: 'node /home/me/my-hook.js' }] }
      const stale = { matcher: 'Bash', hooks: [{ type: 'command', command: `node ${join(dir, 'hooks', 'ccg', 'session-guards.js')}`, timeout: 5 }] }
      await fs.outputJson(join(dir, 'settings.json'), { hooks: { PostToolUseFailure: [user, stale] } })
      await install(dir, version)
      const hooks = await settingsOf(dir)
      expect(hooks.PostToolUseFailure, String(version)).toEqual([user])
      expect(Object.keys(hooks).sort()).toEqual(['PostToolUseFailure', 'PreToolUse', 'SessionStart', 'UserPromptSubmit'])
    }
    const bare = await fresh()
    await install(bare, '2.1.90')
    expect(Object.keys(await settingsOf(bare)).sort()).toEqual(['PreToolUse', 'SessionStart', 'UserPromptSubmit'])
  })

  it('compares Claude Code versions numerically', () => {
    expect(supportsOptionalHookEvents('2.1.101 (Claude Code)')).toBe(true)
    expect(supportsOptionalHookEvents('2.1.337')).toBe(true)
    expect(supportsOptionalHookEvents('3.0.0')).toBe(true)
    expect(supportsOptionalHookEvents('2.1.99')).toBe(false)
    expect(supportsOptionalHookEvents('2.0.200')).toBe(false)
    expect(supportsOptionalHookEvents(null)).toBe(false)
    expect(supportsOptionalHookEvents('garbage')).toBe(false)
  })
})

