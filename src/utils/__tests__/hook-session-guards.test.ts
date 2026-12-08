import { execFileSync } from 'node:child_process'
import { chmod, copyFile, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'pathe'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PACKAGE_ROOT } from '../installer-template'

const posixOnly = process.platform === 'win32' ? it.skip : it
const HOOKS = ['task-utils.js', 'subagent-context.js', 'session-guards.js']
const SID = 'session-abc_123'
const WRAPPER_CMD = 'codeagent-wrapper --backend codex - . <<\'EOF\'\nhello\nEOF'

let root = ''
let hookDir = ''
let proj = ''

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'ccg-guards-'))
  hookDir = join(root, 'claude', 'hooks', 'ccg')
  proj = join(root, 'proj')
  await mkdir(hookDir, { recursive: true })
  await mkdir(join(proj, '.git'), { recursive: true })
  for (const f of HOOKS) await copyFile(join(PACKAGE_ROOT, 'templates', 'hooks', f), join(hookDir, f))
})
afterEach(async () => { await rm(root, { recursive: true, force: true }) })

function baseEnv(extra: Record<string, string> = {}): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, CLAUDE_PROJECT_DIR: proj }
  for (const key of Object.keys(env)) if (key.startsWith('CCG_GUARD')) delete env[key]
  return { ...env, ...extra }
}

function run(script: string, input: unknown, extra: Record<string, string> = {}): string {
  const stdin = typeof input === 'string' ? input : JSON.stringify(input)
  return execFileSync(process.execPath, [join(hookDir, script)], { input: stdin, env: baseEnv(extra), cwd: proj, encoding: 'utf8' })
}
const pre = (command: string, extra: Record<string, string> = {}, sid = SID) =>
  run('subagent-context.js', { hook_event_name: 'PreToolUse', session_id: sid, tool_name: 'Bash', tool_input: { command } }, extra)
const fail = (command: string, error: string, extra: Record<string, string> = {}, more: Record<string, unknown> = {}) =>
  run('session-guards.js', { hook_event_name: 'PostToolUseFailure', session_id: SID, tool_name: 'Bash', tool_input: { command }, error, ...more }, extra)
const parse = (out: string) => JSON.parse(out).hookSpecificOutput as Record<string, unknown>

async function activeTask() {
  const dir = join(proj, '.ccg', 'tasks', '001')
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'task.json'), JSON.stringify({ id: 't1', status: 'in_progress' }))
  await writeFile(join(dir, 'plan.md'), 'THE PLAN')
}

// Fake `ps` first on PATH: resolveExecutable picks it up like the real one.
async function fakePs(lines: string[], exitCode = 0): Promise<Record<string, string>> {
  const bin = join(root, 'bin')
  await mkdir(bin, { recursive: true })
  const body = `#!/bin/sh\necho called > "${join(root, 'ps-called')}"\nprintf '%s\\n' ${lines.map(l => `'${l}'`).join(' ')}\nexit ${exitCode}\n`
  await writeFile(join(bin, 'ps'), body)
  await chmod(join(bin, 'ps'), 0o755)
  return { PATH: `${bin}:${process.env.PATH}` }
}

describe('session guards: default off', () => {
  it('prints nothing for plain Bash, even with guard tuning variables set', () => {
    const long = `echo ${'a'.repeat(9000)}`
    expect(pre(long)).toBe('')
    expect(pre(long, { CCG_GUARD_FORCE_LONG: '1', CCG_GUARD_MAX_COMMAND: '10', CCG_GUARD_MODE: 'block' })).toBe('')
    expect(pre(long, { CCG_GUARDS: 'off', CCG_GUARD_FORCE_LONG: '1' })).toBe('')
    expect(pre(long, { CCG_GUARDS: 'bogus-name', CCG_GUARD_FORCE_LONG: '1' })).toBe('')
  })

  it('keeps context injection unchanged and never loads session-guards.js', async () => {
    await activeTask()
    const withFile = pre(WRAPPER_CMD)
    await rm(join(hookDir, 'session-guards.js'))
    expect(pre(WRAPPER_CMD)).toBe(withFile)
    expect(Object.keys(parse(withFile))).toEqual(['hookEventName', 'additionalContext'])
    expect(parse(withFile).additionalContext).toMatch(/^<ccg-injected-context>\n[\s\S]*THE PLAN/)
    expect(pre(WRAPPER_CMD, { CCG_GUARDS: 'all' })).toBe(withFile) // guards on but file missing: fail open
  })

  it('records nothing on PostToolUseFailure', () => {
    expect(fail('npm test', 'Exit code 1')).toBe('')
    expect(existsSync(join(root, 'claude', '.ccg'))).toBe(false)
  })
})

describe('session guards: long-command', () => {
  const env = { CCG_GUARDS: 'long-command', CCG_GUARD_FORCE_LONG: '1' }
  const long = `echo ${'a'.repeat(8001)}`

  it('warns through additionalContext by default', () => {
    const out = parse(pre(long, env))
    expect(out.permissionDecision).toBeUndefined()
    expect(out.additionalContext).toContain('[long-command]')
    expect(out.additionalContext).toContain('limit 8000')
    expect(pre('echo short', env)).toBe('')
  })

  it('denies in block mode', () => {
    const out = parse(pre(long, { ...env, CCG_GUARD_MODE: 'block' }))
    expect(out.permissionDecision).toBe('deny')
    expect(out.permissionDecisionReason).toContain('< prompt.md')
    expect(out.additionalContext).toBeUndefined()
  })

  it('honours CCG_GUARD_MAX_COMMAND and ignores invalid values', () => {
    expect(parse(pre(`echo ${'b'.repeat(150)}`, { ...env, CCG_GUARD_MAX_COMMAND: '100' })).additionalContext).toContain('limit 100')
    expect(pre(`echo ${'b'.repeat(150)}`, { ...env, CCG_GUARD_MAX_COMMAND: '12abc' })).toBe('')
  })

  posixOnly('only applies to win32 unless forced', () => {
    expect(pre(long, { CCG_GUARDS: 'long-command' })).toBe('')
  })

  it('puts the warning before injected task context', async () => {
    await activeTask()
    const ctx = parse(pre(`${WRAPPER_CMD} ${'c'.repeat(8000)}`, env)).additionalContext as string
    expect(ctx.indexOf('[long-command]')).toBeLessThan(ctx.indexOf('<ccg-injected-context>'))
    expect(ctx).toContain('THE PLAN')
  })
})

describe('session guards: wrapper-concurrency', () => {
  const live = ['/Users/x/.claude/bin/codeagent-wrapper', 'codeagent-wrapp', '/bin/zsh', '/Users/x/.claude/bin/codeagent-wrapper', 'node']

  posixOnly('warns at the limit and counts truncated Linux names', async () => {
    const path = await fakePs([...live, '/opt/codeagent-wrapper'])
    const out = parse(pre(WRAPPER_CMD, { ...path, CCG_GUARDS: 'wrapper-concurrency' }))
    expect(out.additionalContext).toContain('4 codeagent-wrapper processes are already running (limit 4)')
  })

  posixOnly('allows under the limit, and denies in block mode', async () => {
    const path = await fakePs(live)
    expect(pre(WRAPPER_CMD, { ...path, CCG_GUARDS: 'wrapper-concurrency' })).toBe('')
    const out = parse(pre(WRAPPER_CMD, { ...path, CCG_GUARDS: 'all', CCG_GUARD_MAX_WRAPPERS: '3', CCG_GUARD_MODE: 'block' }))
    expect(out.permissionDecision).toBe('deny')
    expect(out.permissionDecisionReason).toContain('(limit 3)')
  })

  posixOnly('does not run ps for commands without the wrapper', async () => {
    const path = await fakePs(live)
    expect(pre('ls -la', { ...path, CCG_GUARDS: 'wrapper-concurrency', CCG_GUARD_MAX_WRAPPERS: '1' })).toBe('')
    expect(existsSync(join(root, 'ps-called'))).toBe(false)
  })

  posixOnly('fails open when ps fails', async () => {
    const path = await fakePs(live, 1)
    expect(pre(WRAPPER_CMD, { ...path, CCG_GUARDS: 'wrapper-concurrency', CCG_GUARD_MAX_WRAPPERS: '1' })).toBe('')
    expect(existsSync(join(root, 'ps-called'))).toBe(true)
  })
})

describe('session guards: repeat-failure', () => {
  const env = { CCG_GUARDS: 'repeat-failure' }
  const stateFile = () => join(root, 'claude', '.ccg', 'state', 'guards', `${SID}.json`)

  it('flags the next attempt after N identical failures (numbers ignored)', () => {
    fail('npm test', 'Exit code 1\nFAIL a.test.ts (1.2s)', env)
    fail('npm test', 'Exit code 1\nFAIL a.test.ts (3.4s)', env)
    expect(pre('npm test', env)).toBe('')
    expect(fail('npm test', 'Exit code 1\nFAIL a.test.ts (5.6s)', env)).toBe('')
    expect(parse(pre('npm test', env)).additionalContext).toContain('already failed 3 times')
    expect(pre('npm test', env, 'other-session')).toBe('')
    expect(pre('npm test --watch=false', env)).toBe('')
  })

  it('restarts the count when the error changes; skips interrupts', () => {
    fail('make', 'Exit code 2\nerror A', env)
    fail('make', 'Exit code 2\nerror A', env)
    fail('make', 'Exit code 2\nerror B', env)
    fail('make', 'Exit code 2\nerror B', env, { is_interrupt: true })
    expect(pre('make', { ...env, CCG_GUARD_MAX_REPEAT: '2' })).toBe('')
    expect(parse(pre('make', { ...env, CCG_GUARD_MAX_REPEAT: '1' })).additionalContext).toContain('failed 1 times')
  })

  it('denies once in block mode, then lets the next attempt through', () => {
    for (let i = 0; i < 3; i++) fail('npm test', 'Exit code 1', env)
    const block = { ...env, CCG_GUARD_MODE: 'block' }
    expect(parse(pre('npm test', block)).permissionDecision).toBe('deny')
    expect(pre('npm test', block)).toBe('')
  })

  posixOnly('keeps state private and bounded', async () => {
    for (let i = 0; i < 52; i++) fail(`cmd-${i}`, 'Exit code 1', env)
    const state = JSON.parse(await readFile(stateFile(), 'utf8'))
    expect(Object.keys(state)).toHaveLength(50)
    expect(JSON.stringify(state)).not.toContain('cmd-')
    expect((await stat(stateFile())).mode & 0o777).toBe(0o600)
  }, 30000)

  it('uses CCG_GUARD_STATE_DIR and rejects unsafe session ids', async () => {
    const dir = join(root, 'state')
    run('session-guards.js', { hook_event_name: 'PostToolUseFailure', session_id: '../evil', tool_name: 'Bash', tool_input: { command: 'x' }, error: 'e' }, { ...env, CCG_GUARD_STATE_DIR: dir })
    expect(existsSync(dir)).toBe(false)
    fail('x', 'e', { ...env, CCG_GUARD_STATE_DIR: dir })
    expect(existsSync(join(dir, `${SID}.json`))).toBe(true)
  })
})

describe('session guards: fail open', () => {
  const env = { CCG_GUARDS: 'all', CCG_GUARD_MODE: 'block', CCG_GUARD_FORCE_LONG: '1' }

  it('prints nothing for malformed input', () => {
    for (const input of ['not json', 'null', '[]', '', '{"tool_input":{"command":5}}']) {
      expect(run('subagent-context.js', input, env)).toBe('')
      expect(run('session-guards.js', input, env)).toBe('')
    }
  })

  it('ignores a corrupt state file and non-Bash tools', async () => {
    await mkdir(join(root, 'claude', '.ccg', 'state', 'guards'), { recursive: true })
    await writeFile(join(root, 'claude', '.ccg', 'state', 'guards', `${SID}.json`), '{oops')
    expect(pre('npm test', env)).toBe('')
    fail('npm test', 'Exit code 1', env)
    expect(JSON.parse(await readFile(join(root, 'claude', '.ccg', 'state', 'guards', `${SID}.json`), 'utf8'))).toBeTypeOf('object')
    const agent = { tool_name: 'Agent', session_id: SID, tool_input: { command: 'x'.repeat(9000), prompt: 'p' } }
    expect(run('subagent-context.js', agent, env)).toBe('')
  })
})
