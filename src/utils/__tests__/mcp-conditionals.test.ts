/**
 * Templates may only name MCP tools the user installed (v3.8.0).
 *
 * A sub-agent told to use a tool it cannot see does not fail — it carries on
 * without it (v3.6.3). `<!-- ccg:if-mcp id -->…<!-- ccg:end -->` blocks are
 * resolved by injectConfigVariables; these tests pin the resolver, the data
 * source, and that no template names a tool outside such a block.
 */

import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'pathe'
import { afterAll, describe, expect, it } from 'vitest'
import { applyMcpConditionals, detectInstalledMcpServers, injectConfigVariables, PACKAGE_ROOT } from '../installer-template'

const TEMPLATES = join(PACKAGE_ROOT, 'templates')

/** Template trees installed through injectConfigVariables (installer.ts). */
const INJECTED = ['commands', 'commands-legacy', 'engine', 'codex/AGENTS.md']

function walk(path: string): string[] {
  const full = join(TEMPLATES, path)
  if (path.endsWith('.md')) return [full]
  return readdirSync(full, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(join(path, e.name)) : e.name.endsWith('.md') ? [join(full, e.name)] : [])
}

const injectedFiles = INJECTED.flatMap(walk)
const read = (f: string): string => readFileSync(f, 'utf-8')

describe('applyMcpConditionals', () => {
  const block = 'a\n<!-- ccg:if-mcp context7 -->\nuse context7\n<!-- ccg:else -->\nuse WebFetch\n<!-- ccg:end -->\nb\n'

  it('keeps the block when the server is installed', () => {
    expect(applyMcpConditionals(block, ['context7'], 'skip')).toBe('a\nuse context7\nb\n')
  })

  it('takes the else branch when it is not', () => {
    expect(applyMcpConditionals(block, ['grok-search'], 'skip')).toBe('a\nuse WebFetch\nb\n')
  })

  it('keeps the block when the inventory is unknown (pre-3.8 behaviour)', () => {
    expect(applyMcpConditionals(block, undefined, 'skip')).toBe('a\nuse context7\nb\n')
  })

  it('drops a block without else and leaves no blank line', () => {
    const t = 'a\n<!-- ccg:if-mcp exa -->\nuse exa\n<!-- ccg:end -->\nb'
    expect(applyMcpConditionals(t, [], 'skip')).toBe('a\nb')
  })

  it('works inline', () => {
    const t = 'Look it up with <!-- ccg:if-mcp context7 -->context7<!-- ccg:else -->WebSearch<!-- ccg:end -->.'
    expect(applyMcpConditionals(t, [], 'skip')).toBe('Look it up with WebSearch.')
    expect(applyMcpConditionals(t, ['context7'], 'skip')).toBe('Look it up with context7.')
  })

  it('a|b means any of them', () => {
    const t = '<!-- ccg:if-mcp grok-search|exa -->web<!-- ccg:end -->'
    expect(applyMcpConditionals(t, ['exa'], 'skip')).toBe('web')
    expect(applyMcpConditionals(t, ['context7'], 'skip')).toBe('')
  })

  it('`search` follows mcpProvider, not the inventory', () => {
    const t = '<!-- ccg:if-mcp search -->mcp<!-- ccg:else -->grep<!-- ccg:end -->'
    expect(applyMcpConditionals(t, [], 'fast-context')).toBe('mcp')
    expect(applyMcpConditionals(t, undefined, 'skip')).toBe('grep')
  })

  it('injectConfigVariables resolves blocks before placeholders', () => {
    const t = '<!-- ccg:if-mcp search -->`{{MCP_SEARCH_TOOL}}`<!-- ccg:else -->rg<!-- ccg:end -->'
    expect(injectConfigVariables(t, { mcpProvider: 'fast-context' })).toBe('`mcp__fast-context__fast_context_search`')
    expect(injectConfigVariables(t, { mcpProvider: 'skip' })).toBe('rg')
  })
})

describe('detectInstalledMcpServers', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ccg-mcp-'))
  afterAll(() => rmSync(dir, { recursive: true, force: true }))

  it('reads user-scope mcpServers and adds planned ones', async () => {
    const file = join(dir, 'ok.json')
    writeFileSync(file, JSON.stringify({ mcpServers: { 'context7': {}, 'fast-context': {} }, projects: { '/p': { mcpServers: { exa: {} } } } }))
    expect(await detectInstalledMcpServers(['grok-search', 'context7'], file)).toEqual(['context7', 'fast-context', 'grok-search'])
  })

  it('missing file = no servers yet (planned only)', async () => {
    expect(await detectInstalledMcpServers(['context7'], join(dir, 'absent.json'))).toEqual(['context7'])
    expect(await detectInstalledMcpServers([], join(dir, 'absent.json'))).toEqual([])
  })

  it('unreadable file = unknown', async () => {
    const file = join(dir, 'bad.json')
    writeFileSync(file, '{ not json')
    expect(await detectInstalledMcpServers(['context7'], file)).toBeUndefined()
  })
})

describe('templates name only MCP tools the user has', () => {
  /** Tool names a template must not mention outside a conditional block or placeholder. */
  const TOOLS = /ace-tool|ace_tool|grok-search|grok_search|context7|playwright|deepwiki|\bexa\b|contextweaver|fast-context|fast_context|codegraph|mcp__/i

  /**
   * Documented exceptions. rules/ is copied without injection, and
   * ccg-codegraph.md is the usage guide *for* that server — installer.ts should
   * skip it when codegraph is known absent (not a template concern).
   */
  const EXCEPTIONS = new Set(['rules/ccg-codegraph.md'])

  it('no tool is named when nothing is installed', () => {
    const offenders: string[] = []
    for (const file of [...injectedFiles, ...walk('rules')]) {
      if (EXCEPTIONS.has(relative(TEMPLATES, file))) continue
      const out = injectConfigVariables(read(file), { mcpProvider: 'skip', mcpServers: [] })
      out.split('\n').forEach((line, i) => {
        if (TOOLS.test(line)) offenders.push(`${relative(TEMPLATES, file)}:${i + 1}: ${line.trim()}`)
      })
    }
    expect(offenders).toEqual([])
  })

  const CONFIGS = {
    'unknown inventory': { mcpProvider: 'fast-context' },
    'everything installed': { mcpProvider: 'ace-tool', mcpServers: ['ace-tool', 'context7', 'grok-search', 'exa', 'codegraph'] },
    'nothing installed': { mcpProvider: 'skip', mcpServers: [] },
    'search only': { mcpProvider: 'contextweaver', mcpServers: ['contextweaver'] },
  }

  for (const [name, config] of Object.entries(CONFIGS)) {
    it(`no marker or MCP placeholder leaks (${name})`, () => {
      for (const file of injectedFiles) {
        const out = injectConfigVariables(read(file), config)
        expect(out, relative(TEMPLATES, file)).not.toMatch(/<!-- ccg:|\{\{MCP_SEARCH_(?:TOOL|PARAM)\}\}/)
      }
    })
  }

  it('markers only appear where they are processed, balanced and unnested', () => {
    const all = walk('').filter(f => !f.includes('/skills/domains/security/'))
    for (const file of all) {
      const text = read(file)
      if (!text.includes('<!-- ccg:')) continue
      const rel = relative(TEMPLATES, file)
      expect(injectedFiles, `${rel} has markers but is installed without injection`).toContain(file)
      let open = false
      for (const m of text.matchAll(/<!-- ccg:(if-mcp [\w.|-]+|else|end) -->/g)) {
        const kind = m[1].split(' ')[0]
        expect(kind === 'if-mcp' ? !open : open, `${rel}: unbalanced or nested '${m[0]}'`).toBe(true)
        if (kind !== 'else') open = kind === 'if-mcp'
      }
      expect(open, `${rel}: unclosed ccg:if-mcp`).toBe(false)
    }
  })

  it('installed tools keep their original wording', () => {
    const codexExec = read(join(TEMPLATES, 'commands-legacy/codex-exec.md'))
    const out = injectConfigVariables(codexExec, CONFIGS['everything installed'])
    expect(out).toContain('use context7 MCP to query their latest documentation')
    expect(out).toContain('use grok-search MCP for web search')
    expect(out).toContain('`mcp__ace-tool__search_context`')
  })
})
