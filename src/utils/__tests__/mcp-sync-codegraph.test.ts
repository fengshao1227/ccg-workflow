import { mkdtempSync } from 'node:fs'
import { join } from 'pathe'
import { afterAll, describe, expect, it, vi } from 'vitest'
import fs from 'fs-extra'
import { parse } from 'smol-toml'

const sandbox = vi.hoisted(() => {
  const { mkdtempSync } = require('node:fs') as typeof import('node:fs')
  const { join } = require('node:path') as typeof import('node:path')
  return mkdtempSync(join(require('node:os').tmpdir(), 'ccg-mcpsync-home-'))
})
vi.mock('node:os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:os')>()
  return { ...actual, homedir: () => sandbox }
})

const { syncMcpToCodex, syncMcpToGemini } = await import('../installer-mcp')

describe('MCP mirror covers every server init installs', () => {
  afterAll(async () => { await fs.remove(sandbox) })

  it('mirrors codegraph to Codex and Gemini, leaves user servers alone, and removes it when gone', async () => {
    const codegraph = { type: 'stdio', command: 'npx', args: ['-y', '@colbymchenry/codegraph@latest', 'serve', '--mcp'] }
    await fs.outputJson(join(sandbox, '.claude.json'), { mcpServers: { codegraph, mine: { command: 'mine' } } })
    expect((await syncMcpToCodex()).synced).toEqual(['codegraph'])
    expect((await syncMcpToGemini()).synced).toEqual(['codegraph'])
    const codex = () => parse(fs.readFileSync(join(sandbox, '.codex', 'config.toml'), 'utf-8')) as any
    expect(codex().mcp_servers.codegraph.args).toEqual(codegraph.args)
    expect(codex().mcp_servers.mine).toBeUndefined()
    expect((await fs.readJson(join(sandbox, '.gemini', 'settings.json'))).mcpServers.codegraph.command).toBe('npx')

    await fs.outputJson(join(sandbox, '.claude.json'), { mcpServers: { mine: { command: 'mine' } } })
    expect((await syncMcpToCodex()).removed).toEqual(['codegraph'])
    expect(codex().mcp_servers.codegraph).toBeUndefined()
  })
})
