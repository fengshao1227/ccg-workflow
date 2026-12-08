import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'pathe'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import fs from 'fs-extra'

// Every homedir()-relative path (~/.claude.json, CCG config) lives in a sandbox.
const sandbox = vi.hoisted(() => {
  const { mkdtempSync } = require('node:fs') as typeof import('node:fs')
  const { join } = require('node:path') as typeof import('node:path')
  return mkdtempSync(join(require('node:os').tmpdir(), 'ccg-mcpwire-home-'))
})
vi.mock('node:os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:os')>()
  return { ...actual, homedir: () => sandbox }
})

const { getAllCommandIds, installWorkflows, refreshMcpDependentFiles } = await import('../installer')

const EXPECTED = readFileSync(join(__dirname, '..', 'installer.ts'), 'utf-8').match(/EXPECTED_BINARY_VERSION = '([^']+)'/)![1]
const CONTEXT7 = 'use context7 MCP to query'
const GROK = 'use grok-search MCP for web search'
const claudeJson = join(sandbox, '.claude.json')
const setServers = (ids: string[]) => fs.outputJson(claudeJson, { mcpServers: Object.fromEntries(ids.map(id => [id, { command: 'npx' }])) })

const dirs: string[] = []
async function freshInstallDir(): Promise<string> {
  const dir = mkdtempSync(join(tmpdir(), 'ccg-mcpwire-'))
  dirs.push(dir)
  const bin = join(dir, 'bin', 'codeagent-wrapper')
  await fs.outputFile(bin, `#!/usr/bin/env node\nconsole.log("codeagent-wrapper version ${EXPECTED}")\n`, { mode: 0o755 })
  return dir
}
const install = (dir: string, extra: Record<string, unknown> = {}) =>
  installWorkflows(getAllCommandIds(), dir, true, { mcpProvider: 'fast-context', ...extra })
const read = (dir: string, rel: string) => fs.readFile(join(dir, rel), 'utf-8')
const rule = (dir: string) => join(dir, 'rules', 'ccg-codegraph.md')

describe.skipIf(process.platform === 'win32')('MCP inventory wiring', () => {
  beforeEach(async () => { await fs.remove(claudeJson) })
  afterAll(async () => { for (const d of [...dirs, sandbox]) await fs.remove(d) })

  it('counts servers init installs later (plannedMcpServers) on a first install', { timeout: 60_000 }, async () => {
    const dir = await freshInstallDir()
    expect((await install(dir, { plannedMcpServers: ['context7'] })).errors).toEqual([])
    const codexExec = await read(dir, 'commands/ccg/codex-exec.md')
    expect(codexExec).toContain(CONTEXT7)
    expect(codexExec).not.toContain(GROK)
    expect(codexExec).not.toContain('<!-- ccg:')
    expect(await fs.pathExists(rule(dir))).toBe(false)
  })

  it('reads ~/.claude.json and installs the codegraph rule only with codegraph', { timeout: 60_000 }, async () => {
    const dir = await freshInstallDir()
    await setServers(['codegraph', 'grok-search'])
    await install(dir)
    expect(await read(dir, 'commands/ccg/codex-exec.md')).toContain(GROK)
    expect(await fs.pathExists(rule(dir))).toBe(true)

    // codegraph removed → the untouched CCG copy goes away on reinstall
    await setServers([])
    await install(dir)
    expect(await fs.pathExists(rule(dir))).toBe(false)
    expect(await read(dir, 'commands/ccg/codex-exec.md')).not.toContain(GROK)
  })

  it('keeps a codegraph rule the user edited', { timeout: 60_000 }, async () => {
    const dir = await freshInstallDir()
    await fs.outputFile(rule(dir), '# my own codegraph notes\n')
    await setServers([])
    await install(dir)
    expect(await read(dir, 'rules/ccg-codegraph.md')).toBe('# my own codegraph notes\n')
  })

  it('unreadable ~/.claude.json keeps every mention (unknown inventory)', { timeout: 60_000 }, async () => {
    const dir = await freshInstallDir()
    await fs.outputFile(claudeJson, '{ not json')
    await install(dir)
    const codexExec = await read(dir, 'commands/ccg/codex-exec.md')
    expect(codexExec).toContain(CONTEXT7)
    expect(codexExec).toContain(GROK)
    expect(await fs.pathExists(rule(dir))).toBe(true)
  })

  it('refreshMcpDependentFiles re-renders only installed MCP-dependent files', { timeout: 60_000 }, async () => {
    const dir = await freshInstallDir()
    await setServers([])
    await install(dir)
    const before = await read(dir, 'commands/ccg/plan.md')
    const config = { routing: { frontend: { primary: 'antigravity', models: ['antigravity'] }, backend: { primary: 'codex', models: ['codex'] } }, mcp: { provider: 'fast-context' } } as any

    await setServers(['context7', 'grok-search', 'codegraph'])
    const added = await refreshMcpDependentFiles({ installDir: dir, config })
    expect(added.errors).toEqual([])
    expect(added.refreshed).toEqual(expect.arrayContaining(['commands/ccg/codex-exec.md', 'rules/ccg-codegraph.md (written)']))
    expect(await read(dir, 'commands/ccg/codex-exec.md')).toContain(GROK)
    expect(await read(dir, 'commands/ccg/plan.md')).toBe(before)

    // Nothing changed → nothing rewritten
    expect((await refreshMcpDependentFiles({ installDir: dir, config })).refreshed).toEqual([])

    await setServers([])
    const removed = await refreshMcpDependentFiles({ installDir: dir, config })
    expect(removed.refreshed).toEqual(expect.arrayContaining(['commands/ccg/codex-exec.md', 'rules/ccg-codegraph.md (removed)']))
    expect(await read(dir, 'commands/ccg/codex-exec.md')).not.toContain(GROK)

    // A file the user never installed is not created
    await fs.remove(join(dir, 'commands/ccg/workflow.md'))
    await refreshMcpDependentFiles({ installDir: dir, config, mcpServers: ['context7'] })
    expect(await fs.pathExists(join(dir, 'commands/ccg/workflow.md'))).toBe(false)
  })

  it('refreshMcpDependentFiles does nothing without a CCG config', async () => {
    expect(await refreshMcpDependentFiles({ installDir: await freshInstallDir(), config: null })).toEqual({ refreshed: [], errors: [] })
  })
})
