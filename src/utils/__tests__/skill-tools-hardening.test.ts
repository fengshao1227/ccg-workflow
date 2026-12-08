import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { delimiter, join, relative } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '../../..')
const TOOLS = join(ROOT, 'templates/skills/tools')
const DSH_SKILLS = join(ROOT, 'dsh-ccg/skills')
const SHARED_TOOLS = ['gen-docs', 'lib', 'verify-change', 'verify-module', 'verify-quality', 'verify-security']
const isWin = process.platform === 'win32'

const dirs: string[] = []
afterEach(() => { for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true }) })

function tempDir(prefix: string) {
  const dir = fs.mkdtempSync(join(tmpdir(), prefix))
  dirs.push(dir)
  return dir
}

function listFiles(dir: string): string[] {
  const out: string[] = []
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = join(d, e.name)
      if (e.isDirectory()) walk(full)
      else out.push(relative(dir, full))
    }
  }
  walk(dir)
  return out.sort()
}

// The repo root is ESM; the tools are CommonJS and ship behind their own
// package.json boundary, so stage them the same way before loading them.
function stageTools() {
  const dir = tempDir('ccg-tools-')
  for (const name of ['lib', 'verify-quality', 'verify-security']) fs.cpSync(join(TOOLS, name), join(dir, name), { recursive: true })
  fs.writeFileSync(join(dir, 'package.json'), '{"type":"commonjs"}\n')
  return dir
}

function stageHooks() {
  const dir = tempDir('ccg-hooks-')
  fs.copyFileSync(join(ROOT, 'templates/hooks/task-utils.js'), join(dir, 'task-utils.js'))
  fs.writeFileSync(join(dir, 'package.json'), '{"type":"commonjs"}\n')
  return dir
}

const tools = stageTools()
const load = createRequire(join(tools, 'package.json'))
const quality = load('./verify-quality/scripts/quality_checker.js')
const hasPowerShell = Boolean(quality.findPowerShell())
dirs.length = 0 // keep the staged tools for the whole file

function writeScan(files: Record<string, string>) {
  const dir = tempDir('ccg-scan-')
  for (const [name, body] of Object.entries(files)) fs.writeFileSync(join(dir, name), body)
  return dir
}

function metricsByName(scanDir: string) {
  const result = quality.scanDirectory(scanDir)
  return Object.fromEntries(result.file_metrics.map((m: any) => [relative(scanDir, m.path), m]))
}

const PS_SAMPLE = [
  '# c1', '$a = 1 # trailing', '<# block', ' still #>', '$b = 2 <# inline #>',
  '<# one #> # two', '$s = "<# not"', '# after', '$h = @"', '# in here', '"@', '',
].join('\n')
const PS_COMMENT_LINES = [1, 3, 4, 6, 8]

describe('dsh-ccg ships the same quality gates as templates', () => {
  it.each(SHARED_TOOLS)('%s is byte-identical in both places', (name) => {
    const a = join(TOOLS, name)
    const b = join(DSH_SKILLS, name)
    expect(listFiles(b)).toEqual(listFiles(a))
    for (const file of listFiles(a)) expect(fs.readFileSync(join(b, file)).equals(fs.readFileSync(join(a, file))), file).toBe(true)
  })
})

describe('verify-quality: cmd/bat and PowerShell comments', () => {
  it('counts REM, @rem, @REM and :: as batch comments, case-insensitively', () => {
    const body = ['@echo off', 'REM one', '@rem two', '  :: three', '@REM four', 'rem', 'remark.exe', 'echo hi', ''].join('\r\n')
    const scan = writeScan({ 'a.bat': body, 'b.cmd': body })
    const m = metricsByName(scan)
    for (const name of ['a.bat', 'b.cmd']) {
      expect(m[name].comment_lines).toBe(5)
      expect(m[name].code_lines).toBe(3)
    }
    const out = JSON.parse(execFileSync(process.execPath, [join(tools, 'verify-quality/scripts/quality_checker.js'), scan, '--json'], { encoding: 'utf8' }))
    expect(out.files_scanned).toBe(2)
    expect(out.total_code_lines).toBe(6)
  })

  it('heuristic fallback handles inline <# #>, multi-line blocks, strings and here-strings', () => {
    expect([...quality.classifyPowerShellHeuristic(PS_SAMPLE)].sort((x: number, y: number) => x - y)).toEqual(PS_COMMENT_LINES)
    // line 2 has code after the block closes; a stray `#>` outside a block is a line comment
    expect([...quality.classifyPowerShellHeuristic('<# a\r\n b #> $x = 1\r\n#> tail\r\n')]).toEqual([1, 3])
  })

  it('uses the heuristic for every .ps1 when PowerShell gives no answer', () => {
    const scan = writeScan({ 'a.ps1': PS_SAMPLE })
    const m = quality.analyzeGenericFile(join(scan, 'a.ps1'))
    expect(m.metrics.comment_lines).toBe(PS_COMMENT_LINES.length)
    expect(m.metrics.code_lines).toBe(6)
  })

  // Where a real PowerShell exists (GitHub's ubuntu runners) the checker starts it,
  // and pwsh cold start alone can exceed vitest's 5 s default.
  it.skipIf(isWin)('never runs a pwsh planted in the scanned project, even with "." on PATH', { timeout: 60_000 }, () => {
    const scan = writeScan({ 'a.ps1': '# c\n$a = 1\n' })
    const marker = join(scan, 'hijacked')
    fs.writeFileSync(join(scan, 'pwsh'), `#!/bin/sh\necho x > "${marker}"\n`, { mode: 0o755 })
    execFileSync(process.execPath, [join(tools, 'verify-quality/scripts/quality_checker.js'), scan, '--json'], {
      cwd: scan, encoding: 'utf8', env: { ...process.env, PATH: `.${delimiter}${delimiter}${process.env.PATH}` },
    })
    expect(fs.existsSync(marker)).toBe(false)
  })

  it.skipIf(!hasPowerShell)('PowerShell tokenizer classifies all files in one call, without acting on using/DSC statements', { timeout: 60_000 }, () => {
    const scan = writeScan({
      'a.ps1': PS_SAMPLE,
      'b.psm1': 'using module ./nope.psm1\nusing assembly ./nope.dll\n# note\nConfiguration C { Import-DscResource -ModuleName Nope }\n',
    })
    const files = [join(scan, 'a.ps1'), join(scan, 'b.psm1'), join(scan, 'missing.ps1')]
    const result = quality.classifyPowerShellFiles(files)
    expect([...result.get(files[0])].sort((x: number, y: number) => x - y)).toEqual(PS_COMMENT_LINES)
    expect([...result.get(files[1])]).toEqual([3])
    expect(result.has(files[2])).toBe(false)
  })
})

describe('verify-security: PowerShell and batch files', () => {
  it('flags hard-coded secrets in .ps1 and .bat/.cmd, but not references, prompts or comments', () => {
    const scan = writeScan({
      'deploy.ps1': '$password = "hunter2hunter2"\n',
      'deploy.bat': '@echo off\r\nset DB_PASSWORD=hunter2hunter2\r\nset TOKEN=%1\r\nset /p PASSWORD=Enter:\r\nrem set password=hunter2hunter2\r\n:: set secret=hunter2hunter2\r\n',
      'run.cmd': '@SET "api_key=abcd1234efgh"\r\nset secret=!OTHER!\r\n',
    })
    let stdout = ''
    try {
      execFileSync(process.execPath, [join(tools, 'verify-security/scripts/security_scanner.js'), scan, '--json'], { encoding: 'utf8' })
    } catch (e: any) { stdout = e.stdout }
    const out = JSON.parse(stdout)
    expect(out.files_scanned).toBe(3)
    expect(out.passed).toBe(false)
    const hits = out.findings.map((f: any) => `${relative(scan, f.file_path)}:${f.line_number}`).sort()
    expect(hits).toEqual(['deploy.bat:2', 'deploy.ps1:1', 'run.cmd:1'])
  })
})

describe.skipIf(isWin)('hooks: git runs without a shell and outside the cwd search path', () => {
  const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' })

  function project() {
    const dir = tempDir('ccg-proj-')
    git(dir, 'init', '-q', '-b', 'main')
    git(dir, 'config', 'user.email', 'ci@example.invalid')
    git(dir, 'config', 'user.name', 'ci')
    git(dir, 'config', 'commit.gpgsign', 'false')
    const marker = join(dir, 'hijacked')
    fs.writeFileSync(join(dir, 'git'), `#!/bin/sh\necho x > "${marker}"\n`, { mode: 0o755 })
    return { dir, marker }
  }

  function withDotPath<T>(fn: () => T): T {
    const saved = process.env.PATH
    process.env.PATH = `.${delimiter}${delimiter}${saved}`
    try { return fn() } finally { process.env.PATH = saved }
  }

  it('getGitInfo ignores a git planted in the project', () => {
    const utils = createRequire(join(stageHooks(), 'package.json'))('./task-utils.js')
    const { dir, marker } = project()
    git(dir, 'commit', '-q', '--allow-empty', '-m', 'init')
    const info = withDotPath(() => utils.getGitInfo(dir))
    expect(info.branch).toBe('main')
    expect(info.dirtyCount).toBe(1) // the planted ./git itself
    expect(fs.existsSync(marker)).toBe(false)
  })

  it('autoCommitTask passes the message as one argument, never as shell text', () => {
    const utils = createRequire(join(stageHooks(), 'package.json'))('./task-utils.js')
    const { dir, marker } = project()
    fs.mkdirSync(join(dir, '.ccg/tasks/t1'), { recursive: true })
    fs.writeFileSync(join(dir, '.ccg/tasks/t1/task.json'), '{}\n')
    const message = 'chore: "; touch pwned; echo " $(touch pwned2) `touch pwned3`'
    expect(withDotPath(() => utils.autoCommitTask(dir, message))).toBe(true)
    expect(git(dir, 'log', '-1', '--format=%s').trim()).toBe(message)
    for (const f of ['pwned', 'pwned2', 'pwned3']) expect(fs.existsSync(join(dir, f))).toBe(false)
    expect(fs.existsSync(marker)).toBe(false)
  })

  it('resolveExecutable skips empty and relative PATH entries', () => {
    const utils = createRequire(join(stageHooks(), 'package.json'))('./task-utils.js')
    const { dir } = project()
    expect(utils.resolveExecutable('git', { PATH: `.${delimiter}${delimiter}rel/bin` })).toBeNull()
    expect(utils.resolveExecutable('git', { PATH: dir })).toBe(join(dir, 'git'))
  })
})
