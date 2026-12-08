import type { AddressInfo } from 'node:net'
import type { BinarySource, BinaryTransport } from '../binary-checksum'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import fs from 'fs-extra'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadVerifiedBinary, fetchSmallText, parseSha256Sums, sha256File } from '../binary-checksum'

// Force the curl path to fail so fetchSmallText exercises its fetch fallback
// against the local server (and never a proxy from the developer's env).
vi.mock('node:child_process', async (original) => {
  const actual = await original<typeof import('node:child_process')>()
  return { ...actual, execFile: vi.fn((_file: string, _args: unknown, _options: unknown, callback: (error: Error) => void) => {
    callback(new Error('curl disabled in tests'))
  }) }
})

const ASSET = 'codeagent-wrapper-linux-amd64'
const GOOD = Buffer.from('good binary\n')
const EVIL = Buffer.from('tampered binary\n')
const sha = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')

/** path → body; anything missing is a 404. */
let routes: Record<string, Buffer | string> = {}
let baseUrl = ''
let dir = ''
const server = createServer((request, response) => {
  const body = routes[request.url ?? '']
  if (body === undefined) response.writeHead(404).end()
  else response.writeHead(200).end(body)
})

let mirror: BinarySource
let github: BinarySource

const transport: BinaryTransport = {
  async download(url, destPath) {
    const response = await fetch(url)
    if (!response.ok) return false
    await fs.writeFile(destPath, Buffer.from(await response.arrayBuffer()))
    return true
  },
  fetchText: (url, timeoutMs) => fetchSmallText(url, timeoutMs),
}

const run = (destPath = join(dir, 'codeagent-wrapper')) => downloadVerifiedBinary({
  assetName: ASSET,
  destPath,
  sources: [mirror, github],
  trustedSource: github,
  transport,
})

beforeAll(async () => {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  mirror = { name: 'Mirror', url: `${baseUrl}/mirror`, timeoutMs: 5000 }
  github = { name: 'GitHub', url: `${baseUrl}/github`, timeoutMs: 5000 }
})
afterAll(() => new Promise<void>(resolve => server.close(() => resolve())))
beforeEach(async () => {
  dir = await fs.mkdtemp(join(tmpdir(), 'ccg-checksum-'))
  routes = {}
})
afterEach(() => fs.remove(dir))

describe('parseSha256Sums', () => {
  it('reads text and binary mode lines, CRLF and uppercase hex; skips junk', () => {
    const a = sha('a')
    const b = sha('b')
    const sums = parseSha256Sums(`${a}  one\r\n${b.toUpperCase()} *two.exe\n<html>not a manifest</html>\n${'0'.repeat(63)}  short\n`)
    expect([...sums]).toEqual([['one', a], ['two.exe', b]])
  })
})

describe('sha256File', () => {
  it('matches the in-memory digest', async () => {
    const file = join(dir, 'blob')
    await fs.writeFile(file, Buffer.alloc(300_000, 7))
    expect(await sha256File(file)).toBe(sha(Buffer.alloc(300_000, 7)))
  })
})

describe('downloadVerifiedBinary', () => {
  it('installs a binary whose hash matches the GitHub manifest', async () => {
    routes = { [`/mirror/${ASSET}`]: GOOD, '/github/SHA256SUMS': `${sha(GOOD)}  ${ASSET}\n` }
    const outcome = await run()
    expect(outcome).toEqual({ ok: true, source: 'Mirror', checksum: 'verified', warning: undefined })
    expect(await fs.readFile(join(dir, 'codeagent-wrapper'))).toEqual(GOOD)
    expect(await fs.pathExists(join(dir, 'codeagent-wrapper.download'))).toBe(false)
  })

  it('discards a mismatching mirror binary and takes the next source', async () => {
    routes = {
      [`/mirror/${ASSET}`]: EVIL,
      // A tampered mirror vouching for itself must not win over GitHub's manifest.
      '/mirror/SHA256SUMS': `${sha(EVIL)}  ${ASSET}\n`,
      [`/github/${ASSET}`]: GOOD,
      '/github/SHA256SUMS': `${sha(GOOD)}  ${ASSET}\n`,
    }
    const outcome = await run()
    expect(outcome).toMatchObject({ ok: true, source: 'GitHub', checksum: 'verified' })
    expect(await fs.readFile(join(dir, 'codeagent-wrapper'))).toEqual(GOOD)
  })

  it('refuses to install when every source mismatches and keeps the old binary', async () => {
    const dest = join(dir, 'codeagent-wrapper')
    await fs.writeFile(dest, 'previous version')
    routes = { [`/mirror/${ASSET}`]: EVIL, [`/github/${ASSET}`]: EVIL, '/github/SHA256SUMS': `${sha(GOOD)}  ${ASSET}\n` }
    const outcome = await run(dest)
    expect(outcome.ok).toBe(false)
    expect(outcome.error).toMatch(/SHA-256 mismatch for codeagent-wrapper-linux-amd64 from Mirror .*GitHub .*refusing to install/)
    expect(await fs.readFile(dest, 'utf8')).toBe('previous version')
    expect(await fs.readdir(dir)).toEqual(['codeagent-wrapper'])
  })

  it('installs unverified with a warning when no source publishes SHA256SUMS', async () => {
    routes = { [`/mirror/${ASSET}`]: GOOD }
    const outcome = await run()
    expect(outcome).toMatchObject({ ok: true, source: 'Mirror', checksum: 'unverified' })
    expect(outcome.warning).toMatch(/SHA256SUMS unavailable from every source/)
    expect(await fs.readFile(join(dir, 'codeagent-wrapper'))).toEqual(GOOD)
  })

  it('installs unverified with a warning when the asset is not in the manifest', async () => {
    routes = { [`/mirror/${ASSET}`]: GOOD, '/github/SHA256SUMS': `${sha(GOOD)}  codeagent-wrapper-darwin-arm64\n` }
    const outcome = await run()
    expect(outcome).toMatchObject({ ok: true, checksum: 'unverified' })
    expect(outcome.warning).toMatch(/codeagent-wrapper-linux-amd64 is not listed in SHA256SUMS \(GitHub\)/)
  })

  it('falls back to the serving source\'s manifest when GitHub has none', async () => {
    routes = { [`/mirror/${ASSET}`]: EVIL, '/mirror/SHA256SUMS': `${sha(GOOD)}  ${ASSET}\n`, [`/github/${ASSET}`]: GOOD }
    const outcome = await run()
    // The mirror's manifest still catches a corrupt mirror binary; GitHub's own binary then has no manifest.
    expect(outcome).toMatchObject({ ok: true, source: 'GitHub', checksum: 'unverified' })
  })

  it('reports a plain download failure without an error message', async () => {
    expect(await run()).toEqual({ ok: false })
  })
})

describe('fetchSmallText', () => {
  it('returns the body, null on 404, null when oversized', async () => {
    routes = { '/small': 'hello', '/big': Buffer.alloc(64 * 1024 + 1, 97) }
    expect(await fetchSmallText(`${baseUrl}/small`, 5000)).toBe('hello')
    expect(await fetchSmallText(`${baseUrl}/missing`, 5000)).toBeNull()
    expect(await fetchSmallText(`${baseUrl}/big`, 5000)).toBeNull()
  })
})
