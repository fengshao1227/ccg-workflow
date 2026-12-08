import { homedir } from 'node:os'
import fs from 'fs-extra'
import { join } from 'pathe'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getBackupsDir, isSafeRelativePath, listBackups, loadBackup, pruneBackups, restoreBackup, snapshot, snapshotSafe } from '../backup'

vi.mock('node:os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:os')>()
  return { ...actual, homedir: vi.fn() }
})

const posixOnly = it.skipIf(process.platform === 'win32')
let home: string
let dsh: string
let tick = 0
const opts = (extra: Record<string, unknown> = {}) => ({ home, dshHome: dsh, now: () => new Date(Date.UTC(2026, 11, 8, 10, 0, 0, tick++)), ...extra })
const settings = () => join(home, '.claude', 'settings.json')
const mode = async (path: string) => (await fs.stat(path)).mode & 0o777

beforeEach(async () => {
  home = await fs.mkdtemp(join(await fs.realpath('/tmp'), 'ccg-backup-'))
  dsh = join(home, '.dsh')
  vi.mocked(homedir).mockReturnValue(home)
  await fs.outputFile(settings(), '{"env":{"ANTHROPIC_AUTH_TOKEN":"secret-original"}}')
  await fs.chmod(settings(), 0o644)
  await fs.outputFile(join(home, '.codex', 'config.toml'), 'model = "a"\n')
})

afterEach(async () => {
  await fs.remove(home)
  vi.restoreAllMocks()
})

describe('snapshot', () => {
  it('records existing files with hash/size/mode and absent files as existed:false', async () => {
    const { manifest, created } = await snapshot('init', opts())
    expect(created).toBe(true)
    expect(manifest.reason).toBe('init')
    const byPath = Object.fromEntries(manifest.entries.map(e => [e.path, e]))
    expect(byPath['.claude/settings.json']).toMatchObject({ root: 'home', kind: 'file', existed: true, mode: 0o644 })
    expect(byPath['.claude/settings.json'].sha256).toMatch(/^[0-9a-f]{64}$/)
    expect(byPath['.gemini/settings.json']).toMatchObject({ existed: false })
    expect(byPath['.claude/commands/ccg']).toMatchObject({ kind: 'dir', existed: false })
    expect(byPath['.zshrc']).toBeUndefined()
  })

  it('records shell rc files and DSH profile manifests only when present', async () => {
    await fs.outputFile(join(home, '.zshrc'), 'export A=1\n')
    await fs.outputJson(join(dsh, 'profiles', 'p1', 'package.json'), { name: 'p1' })
    const { manifest } = await snapshot('x', opts())
    expect(manifest.entries.find(e => e.path === '.zshrc')?.existed).toBe(true)
    expect(manifest.entries.find(e => e.root === 'dsh' && e.path === 'profiles/p1/package.json')?.existed).toBe(true)
  })

  it('skips a snapshot identical to the previous one', async () => {
    const first = await snapshot('a', opts())
    const second = await snapshot('b', opts())
    expect(second.created).toBe(false)
    expect(second.id).toBe(first.id)
    expect(await listBackups(opts())).toHaveLength(1)
  })

  posixOnly('creates the backup tree 0700 and every file 0600', async () => {
    const { dir } = await snapshot('perm', opts())
    expect(await mode(getBackupsDir(opts()))).toBe(0o700)
    expect(await mode(dir)).toBe(0o700)
    expect(await mode(join(dir, 'files', 'home', '.claude'))).toBe(0o700)
    expect(await mode(join(dir, 'manifest.json'))).toBe(0o600)
    expect(await mode(join(dir, 'files', 'home', '.claude', 'settings.json'))).toBe(0o600)
  })

  it('snapshotSafe never prints file content and warns instead of throwing', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect((await snapshotSafe('safe', opts()))?.created).toBe(true)
    await fs.outputFile(join(home, '.claude', '.ccg', 'backups-blocker'), '')
    expect(await snapshotSafe('fail', opts({ home: join(home, '.claude', '.ccg', 'backups-blocker', 'x') }))).toBeNull()
    const printed = [...log.mock.calls, ...warn.mock.calls].flat().join('\n')
    expect(printed).not.toContain('secret-original')
    expect(warn).toHaveBeenCalled()
  })
})

describe('restoreBackup', () => {
  it('round-trips content and mode, deletes files that did not exist, and takes a pre-restore snapshot', async () => {
    const { id } = await snapshot('init', opts())
    await fs.writeFile(settings(), '{"env":{"ANTHROPIC_AUTH_TOKEN":"secret-changed"}}')
    await fs.chmod(settings(), 0o600)
    await fs.outputFile(join(home, '.gemini', 'settings.json'), '{}')
    await fs.remove(join(home, '.codex', 'config.toml'))

    const result = await restoreBackup('latest', opts())
    expect(result.manifest.id).toBe(id)
    expect(result.changes.map(c => `${c.action}:${c.display}`).sort()).toEqual([
      'create:~/.codex/config.toml',
      'delete:~/.gemini/settings.json',
      'update:~/.claude/settings.json',
    ])
    expect(await fs.readFile(settings(), 'utf-8')).toContain('secret-original')
    if (process.platform !== 'win32') expect(await mode(settings())).toBe(0o644)
    expect(await fs.pathExists(join(home, '.gemini', 'settings.json'))).toBe(false)
    expect(await fs.readFile(join(home, '.codex', 'config.toml'), 'utf-8')).toBe('model = "a"\n')

    const pre = await loadBackup(result.preRestoreId!, opts())
    expect(pre.reason).toBe('pre-restore')
    await restoreBackup(pre.id, opts())
    expect(await fs.readFile(settings(), 'utf-8')).toContain('secret-changed')
    expect(await fs.pathExists(join(home, '.gemini', 'settings.json'))).toBe(true)
  })

  it('restores DSH profile manifests under DSH_HOME', async () => {
    const profile = join(dsh, 'profiles', 'p1', 'package.json')
    await fs.outputJson(profile, { name: 'p1' })
    await snapshot('dsh', opts())
    await fs.outputJson(profile, { name: 'p1', dependencies: { 'dsh-ccg': 'file:x' } })
    await restoreBackup('latest', opts())
    expect(await fs.readJson(profile)).toEqual({ name: 'p1' })
  })

  it('does nothing and takes no snapshot when files already match', async () => {
    await snapshot('init', opts())
    const result = await restoreBackup('latest', opts())
    expect(result.changes).toEqual([])
    expect(result.preRestoreId).toBeNull()
    expect(await listBackups(opts())).toHaveLength(1)
  })

  it.each([
    ['../outside.txt'],
    ['.claude/../../outside.txt'],
    ['/etc/passwd'],
    ['C:/Windows/evil'],
  ])('rejects a manifest whose path escapes the root: %s', async (path) => {
    const { id, dir } = await snapshot('init', opts())
    const manifest = await fs.readJson(join(dir, 'manifest.json'))
    manifest.entries.push({ root: 'home', path, kind: 'file', existed: true, sha256: 'a'.repeat(64), size: 1, mode: 0o644 })
    await fs.writeJson(join(dir, 'manifest.json'), manifest)
    await fs.writeFile(settings(), 'changed')
    await expect(restoreBackup(id, opts())).rejects.toThrow(/Unsafe path/)
    expect(await fs.readFile(settings(), 'utf-8')).toBe('changed')
    expect(await listBackups(opts())).toHaveLength(0)
  })

  it('refuses a corrupt backup copy without touching any file', async () => {
    const { dir } = await snapshot('init', opts())
    await fs.writeFile(join(dir, 'files', 'home', '.claude', 'settings.json'), 'tampered')
    await fs.writeFile(settings(), 'changed')
    await expect(restoreBackup('latest', opts())).rejects.toThrow(/corrupt/)
    expect(await fs.readFile(settings(), 'utf-8')).toBe('changed')
  })

  it('rejects unknown ids', async () => {
    await expect(loadBackup('latest', opts())).rejects.toThrow(/No backups/)
    await expect(loadBackup('../../etc', opts())).rejects.toThrow(/Unknown backup/)
  })
})

describe('pruneBackups', () => {
  async function makeBackups(count: number): Promise<string[]> {
    const ids: string[] = []
    for (let i = 0; i < count; i++) {
      await fs.writeFile(settings(), `{"n":${i}}`)
      ids.push((await snapshot(`n${i}`, opts({ skipPrune: true }))).id)
    }
    return ids
  }

  it('keeps the newest N', async () => {
    const ids = await makeBackups(5)
    expect(await pruneBackups(2, opts())).toEqual([ids[2], ids[1], ids[0]])
    expect((await listBackups(opts())).map(b => b.id)).toEqual([ids[4], ids[3]])
  })

  it('runs automatically after a snapshot with the configured keep', async () => {
    await makeBackups(3)
    await fs.writeFile(settings(), '{"n":"last"}')
    await snapshot('last', opts({ keep: 2 }))
    expect(await listBackups(opts())).toHaveLength(2)
  })

  it('rejects a negative keep', async () => {
    await expect(pruneBackups(-1, opts())).rejects.toThrow(/keep/)
  })
})

describe('isSafeRelativePath', () => {
  it('accepts only relative paths inside the root', () => {
    expect(isSafeRelativePath('.claude/settings.json', '/h')).toBe(true)
    expect(isSafeRelativePath('../x', '/h')).toBe(false)
    expect(isSafeRelativePath('a/../../x', '/h')).toBe(false)
    expect(isSafeRelativePath('a\\..\\..\\x', '/h')).toBe(false)
    expect(isSafeRelativePath('/abs', '/h')).toBe(false)
    expect(isSafeRelativePath('', '/h')).toBe(false)
    expect(isSafeRelativePath('a\0b', '/h')).toBe(false)
    expect(isSafeRelativePath(42, '/h')).toBe(false)
  })
})
