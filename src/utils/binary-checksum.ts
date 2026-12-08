import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import fs from 'fs-extra'

/** Checksum manifest published next to the binaries, in `sha256sum` format. */
export const CHECKSUM_FILE = 'SHA256SUMS'

/** The manifest lists six binaries; anything far larger is not a manifest. */
const MAX_SUMS_BYTES = 64 * 1024
const SUMS_TIMEOUT_MS = 20_000

export interface BinarySource { name: string, url: string, timeoutMs: number }

/**
 * - `verified`: the downloaded file's SHA-256 matched the manifest entry.
 * - `unverified`: no manifest from any source (releases built before SHA256SUMS
 *   existed) or no entry for the asset. Soft-fail during the transition.
 */
export type BinaryChecksumStatus = 'verified' | 'unverified'

declare module '../types' {
  interface InstallResult {
    /** SHA256SUMS outcome for a freshly downloaded wrapper; absent when no download happened. */
    binChecksum?: BinaryChecksumStatus
  }
}

export interface BinaryDownloadOutcome {
  ok: boolean
  source?: string
  checksum?: BinaryChecksumStatus
  /** One line explaining why an installed binary is unverified. */
  warning?: string
  /** Why nothing was installed when every download succeeded but failed verification. */
  error?: string
}

export interface BinaryTransport {
  download: (url: string, destPath: string, timeoutMs: number) => Promise<boolean>
  fetchText: (url: string, timeoutMs: number) => Promise<string | null>
}

/** Parse `sha256sum` output (`<hex>  <name>` or `<hex> *<name>`) into name → lowercase hex. */
export function parseSha256Sums(text: string): Map<string, string> {
  const sums = new Map<string, string>()
  for (const line of text.split(/\r?\n/)) {
    const match = /^([0-9a-f]{64}) [ *](\S.*)$/i.exec(line.trim())
    if (match && !sums.has(match[2])) sums.set(match[2], match[1].toLowerCase())
  }
  return sums
}

/** Streaming SHA-256 of a file, lowercase hex. */
export function sha256File(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256')
    createReadStream(path)
      .on('error', reject)
      .on('data', chunk => hash.update(chunk))
      .on('end', () => resolve(hash.digest('hex')))
  })
}

function curlText(url: string, timeoutMs: number): Promise<string | null> {
  // execFile with an argv array: nothing passes through a shell.
  const args = ['-fsSL', '--max-time', String(Math.ceil(timeoutMs / 1000)), '--max-filesize', String(MAX_SUMS_BYTES), url]
  return new Promise((resolve) => {
    execFile('curl', args, { encoding: 'utf8', timeout: timeoutMs + 5000, maxBuffer: MAX_SUMS_BYTES * 2, windowsHide: true }, (error, stdout) => {
      resolve(error ? null : String(stdout))
    })
  })
}

async function fetchTextDirect(url: string, timeoutMs: number): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { redirect: 'follow', signal: controller.signal })
    if (!response.ok) return null
    const body = await response.arrayBuffer()
    return body.byteLength > MAX_SUMS_BYTES ? null : Buffer.from(body).toString('utf8')
  }
  catch {
    return null
  }
  finally {
    clearTimeout(timer)
  }
}

/**
 * Fetch a small text file. curl first (honours HTTPS_PROXY / ALL_PROXY, like the
 * binary download), then Node fetch. Returns null on any failure.
 */
export async function fetchSmallText(url: string, timeoutMs = SUMS_TIMEOUT_MS): Promise<string | null> {
  return (await curlText(url, timeoutMs)) ?? fetchTextDirect(url, timeoutMs)
}

type SumsLoader = (source: BinarySource) => Promise<Map<string, string> | null>

function createSumsLoader(transport: BinaryTransport): SumsLoader {
  const cache = new Map<string, Promise<Map<string, string> | null>>()
  return (source) => {
    let pending = cache.get(source.url)
    if (!pending) {
      pending = transport.fetchText(`${source.url}/${CHECKSUM_FILE}`, Math.min(source.timeoutMs, SUMS_TIMEOUT_MS))
        .then((text) => {
          const sums = text === null ? null : parseSha256Sums(text)
          return sums && sums.size > 0 ? sums : null
        })
      cache.set(source.url, pending)
    }
    return pending
  }
}

interface ExpectedHash { expected?: string, warning?: string }

async function lookupExpectedHash(
  assetName: string,
  source: BinarySource,
  trusted: BinarySource,
  loadSums: SumsLoader,
): Promise<ExpectedHash> {
  // The GitHub Release copy is authoritative, so a tampered mirror cannot vouch for itself.
  let sums = await loadSums(trusted)
  let origin = trusted.name
  if (!sums && source.url !== trusted.url) {
    // GitHub unreachable or without a manifest. The mirror's own manifest still catches
    // corrupt or truncated downloads, but not a compromised mirror (weaker guarantee).
    sums = await loadSums(source)
    origin = source.name
  }
  if (!sums) return { warning: `${CHECKSUM_FILE} unavailable from every source; ${assetName} installed without SHA-256 verification` }
  const expected = sums.get(assetName)
  if (!expected) return { warning: `${assetName} is not listed in ${CHECKSUM_FILE} (${origin}); installed without SHA-256 verification` }
  return { expected }
}

/**
 * Download `assetName` from each source in turn and check it against SHA256SUMS.
 * The file is written to `<destPath>.download` and only moved into place once it
 * passes, so a mismatching binary never replaces the installed one.
 */
export async function downloadVerifiedBinary(options: {
  assetName: string
  destPath: string
  sources: readonly BinarySource[]
  trustedSource: BinarySource
  transport: BinaryTransport
}): Promise<BinaryDownloadOutcome> {
  const { assetName, destPath, sources, trustedSource, transport } = options
  const tempPath = `${destPath}.download`
  const loadSums = createSumsLoader(transport)
  const mismatches: string[] = []

  for (const source of sources) {
    await fs.remove(tempPath)
    if (!(await transport.download(`${source.url}/${assetName}`, tempPath, source.timeoutMs))) continue

    const { expected, warning } = await lookupExpectedHash(assetName, source, trustedSource, loadSums)
    if (expected) {
      const actual = await sha256File(tempPath)
      if (actual !== expected) {
        await fs.remove(tempPath)
        mismatches.push(`${source.name} (got ${actual.slice(0, 12)}, expected ${expected.slice(0, 12)})`)
        continue
      }
    }
    await fs.move(tempPath, destPath, { overwrite: true })
    return { ok: true, source: source.name, checksum: expected ? 'verified' : 'unverified', warning }
  }

  await fs.remove(tempPath)
  if (mismatches.length === 0) return { ok: false }
  return { ok: false, error: `SHA-256 mismatch for ${assetName} from ${mismatches.join(', ')}; refusing to install it` }
}
