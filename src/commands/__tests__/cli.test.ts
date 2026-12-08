import fs from 'fs-extra'
import { join } from 'pathe'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { home } = await vi.hoisted(async () => {
  const nodeFs = await import('node:fs')
  const os = await import('node:os')
  const path = await import('node:path')
  return { home: nodeFs.mkdtempSync(path.join(nodeFs.realpathSync(os.tmpdir()), 'ccg-cli-')) }
})

vi.mock('node:os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:os')>()
  return { ...actual, homedir: () => home }
})
vi.mock('../update', () => ({ update: vi.fn(async () => {}) }))
vi.mock('../menu', () => ({ showMainMenu: vi.fn(async () => {}) }))

const { runCli } = await import('../../cli-setup')
const { update } = await import('../update')
const { showMainMenu } = await import('../menu')
const { listBackups, snapshot } = await import('../../utils/backup')

const ccg = (...args: string[]) => runCli(['node', 'ccg', ...args])
const settings = join(home, '.claude', 'settings.json')
let errors: string[]
let logs: string[]
const stdinTTY = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY')

function setTTY(value: boolean): void {
  Object.defineProperty(process.stdin, 'isTTY', { value, configurable: true })
}

beforeEach(async () => {
  await fs.emptyDir(home)
  process.exitCode = undefined
  errors = []
  logs = []
  vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { errors.push(a.join(' ')) })
  vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => { logs.push(a.join(' ')) })
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.mocked(update).mockClear()
  vi.mocked(showMainMenu).mockClear()
})

afterEach(() => {
  process.exitCode = undefined
  if (stdinTTY) Object.defineProperty(process.stdin, 'isTTY', stdinTTY)
  else delete (process.stdin as { isTTY?: boolean }).isTTY
  vi.restoreAllMocks()
})

describe('command registration', () => {
  it('registers ccg update and runs it in a terminal', async () => {
    setTTY(true)
    await ccg('update')
    expect(update).toHaveBeenCalledTimes(1)
    expect(process.exitCode).toBeUndefined()
  })

  it('refuses ccg update without a TTY instead of hanging on a prompt', async () => {
    setTTY(false)
    await ccg('update')
    expect(update).not.toHaveBeenCalled()
    expect(process.exitCode).toBe(1)
  })

  it('opens the menu for ccg and ccg menu', async () => {
    await ccg()
    await ccg('menu')
    expect(showMainMenu).toHaveBeenCalledTimes(2)
  })

  it('reports an unknown command in one line with a help hint and exit code 1', async () => {
    await ccg('bogus-command')
    expect(process.exitCode).toBe(1)
    expect(showMainMenu).not.toHaveBeenCalled()
    expect(errors).toHaveLength(2)
    expect(errors[0]).toContain('bogus-command')
    expect(errors[1]).toContain('ccg --help')
    expect(errors.join('\n')).not.toMatch(/\n\s+at /)
  })

  it('reports an unknown option without a stack trace', async () => {
    await ccg('doctor', '--bogus')
    expect(process.exitCode).toBe(1)
    expect(errors[0]).toContain('Unknown option `--bogus`')
    expect(errors[1]).toContain('ccg --help')
  })
})

describe('ccg backup', () => {
  beforeEach(async () => {
    await fs.outputFile(settings, '{"env":{"TOKEN":"secret-original"}}')
    await snapshot('init')
    await fs.writeFile(settings, '{"env":{"TOKEN":"secret-changed"}}')
  })

  it('lists backups as JSON', async () => {
    await ccg('backup', 'list', '--json')
    const parsed = JSON.parse(logs.join('\n'))
    expect(parsed.backups).toHaveLength(1)
    expect(parsed.backups[0]).toMatchObject({ reason: 'init', files: 1 })
  })

  it('never prompts without a TTY: fails unless --yes', async () => {
    setTTY(false)
    await ccg('backup', 'restore', 'latest')
    expect(process.exitCode).toBe(1)
    expect(await fs.readFile(settings, 'utf-8')).toContain('secret-changed')

    process.exitCode = undefined
    await ccg('backup', 'restore', 'latest', '--yes')
    expect(process.exitCode).toBeUndefined()
    expect(await fs.readFile(settings, 'utf-8')).toContain('secret-original')
    expect([...logs, ...errors].join('\n')).not.toContain('secret-')
  })

  it('prunes with --keep and validates it', async () => {
    await ccg('backup', 'prune', '--keep', '0')
    expect(await listBackups()).toHaveLength(0)
    await ccg('backup', 'prune', '--keep', 'abc')
    expect(process.exitCode).toBe(1)
  })

  it('snapshots before ccg uninstall and keeps the backups it just made', async () => {
    await fs.outputFile(join(home, '.claude', '.ccg', 'config.toml'), '[general]\n')
    await ccg('uninstall')
    expect(await fs.pathExists(join(home, '.claude', '.ccg', 'config.toml'))).toBe(false)
    const reasons = (await listBackups()).map(b => b.reason)
    expect(reasons[0]).toBe('uninstall')
    expect(reasons).toContain('init')
  })
})
