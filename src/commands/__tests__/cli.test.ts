import fs from 'fs-extra'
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

const ccg = (...args: string[]) => runCli(['node', 'ccg', ...args])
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
