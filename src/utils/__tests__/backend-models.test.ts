import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'pathe'
import { describe, expect, it } from 'vitest'
import { migrateRetiredModels, pickModelFields, resolveBackendOptions, setBackendOptions, wrapperFlagsFor } from '../backend-models'
import { injectConfigVariables, injectHookConfig, PACKAGE_ROOT } from '../installer-template'

const base = {
  mode: 'smart',
  frontend: { models: ['antigravity'], primary: 'antigravity' },
  backend: { models: ['codex'], primary: 'codex' },
  review: { models: ['codex', 'antigravity'] },
}

describe('resolveBackendOptions', () => {
  it('keeps old configs working: legacy fields, defaults, and grok moving to 4.7', () => {
    expect(resolveBackendOptions({ geminiModel: 'gemini-3.8-flash' }, 'gemini').model).toBe('gemini-3.8-flash')
    expect(resolveBackendOptions({}, 'gemini').model).toBe('gemini-3.1-pro-preview')
    expect(resolveBackendOptions({ grokModel: 'grok-4.5' }, 'grok').model).toBe('grok-4.5')
    expect(resolveBackendOptions({}, 'grok').model).toBe('grok-4.7')
    expect(resolveBackendOptions({ grokModel: '' }, 'grok').model).toBe('grok-4.7')
    expect(resolveBackendOptions({ kimiModel: '' }, 'kimi').model).toBe('')
    expect(resolveBackendOptions({}, 'codex')).toEqual({ model: '', effort: '', reviewEffort: '' })
  })

  it('prefers routing.models, where "" means CLI default', () => {
    const routing = { grokModel: 'grok-4.5', models: { grok: { model: '' }, codex: { model: 'gpt-6.2-astra', effort: 'high', reviewEffort: 'xhigh' } } }
    expect(resolveBackendOptions(routing, 'grok').model).toBe('')
    expect(resolveBackendOptions(routing, 'codex')).toEqual({ model: 'gpt-6.2-astra', effort: 'high', reviewEffort: 'xhigh' })
    expect(resolveBackendOptions({ models: { antigravity: { model: 'gemini-4-neon-high' } } }, 'agy').model).toBe('gemini-4-neon-high')
  })

  it('drops efforts the backend does not accept', () => {
    expect(resolveBackendOptions({ models: { claude: { effort: 'ultra' } } }, 'claude').effort).toBe('')
    expect(resolveBackendOptions({ models: { gemini: { effort: 'high' } } }, 'gemini').effort).toBe('')
    expect(resolveBackendOptions({ models: { opencode: { effort: 'max' } } }, 'opencode').effort).toBe('max')
  })
})

describe('config migration and writes', () => {
  it('maps the retired grok-composer-2.5-fast to grok-4.7-build-fast with one notice', () => {
    const routing: any = { grokModel: 'grok-composer-2.5-fast', models: { grok: { model: 'grok-composer-2.5-fast' } } }
    const notices = migrateRetiredModels(routing)
    expect(routing.grokModel).toBe('grok-4.7-build-fast')
    expect(routing.models.grok.model).toBe('grok-4.7-build-fast')
    expect(notices).toHaveLength(1)
    expect(migrateRetiredModels({ grokModel: 'grok-4.7' })).toEqual([])
  })

  it('setBackendOptions mirrors legacy fields and omits empty efforts', () => {
    const routing: any = {}
    setBackendOptions(routing, 'grok', { model: 'grok-4.7-build-fast', effort: '', reviewEffort: 'high' })
    setBackendOptions(routing, 'codex', { model: '', effort: 'medium' })
    expect(routing.grokModel).toBe('grok-4.7-build-fast')
    expect(routing.models.grok).toEqual({ model: 'grok-4.7-build-fast', reviewEffort: 'high' })
    expect(routing.models.codex).toEqual({ model: '', effort: 'medium' })
    expect(pickModelFields({ ...routing, frontend: { primary: 'x' } } as any)).not.toHaveProperty('frontend')
  })
})

describe('{{MODEL_FLAGS}} injection', () => {
  const routing = {
    ...base,
    models: {
      codex: { model: 'gpt-6.2-sol', effort: 'medium', reviewEffort: 'xhigh' },
      antigravity: { model: 'gemini-4-carbon-high', effort: 'high' },
    },
  }

  it('renders nothing extra for a default config (old wrappers stay compatible)', () => {
    const out = injectConfigVariables('w --backend {{BACKEND_PRIMARY}} {{MODEL_FLAGS}}- "$W"', { routing: base })
    expect(out).toBe('w --backend codex - "$W"')
  })

  it('hard-coded backend lines get only that backend\'s flags', () => {
    const out = injectConfigVariables('w --backend {{BACKEND_PRIMARY}} {{MODEL_FLAGS}}- "$W"', { routing })
    expect(out).toBe('w --backend codex --model codex=gpt-6.2-sol --effort codex=medium --review-effort codex=xhigh - "$W"')
  })

  it('conditional lines get scoped flags for each alternative', () => {
    const out = injectConfigVariables('w --backend <{{BACKEND_PRIMARY}}|{{FRONTEND_PRIMARY}}> {{MODEL_FLAGS}}- "$W"', { routing })
    expect(out).toContain('--model codex=gpt-6.2-sol')
    expect(out).toContain('--model antigravity=gemini-4-carbon-high --effort antigravity=high')
  })

  it('runtime $MODEL lines get every configured backend', () => {
    const out = injectConfigVariables('w --backend $MODEL {{MODEL_FLAGS}}- "$W"', { routing })
    expect(out).toContain('codex=gpt-6.2-sol')
    expect(out).toContain('antigravity=gemini-4-carbon-high')
  })

  it('parallel lines get every used backend (tasks may pick their own backend)', () => {
    const out = injectConfigVariables('w --parallel --backend {{BACKEND_PRIMARY}} {{MODEL_FLAGS}}<<', { routing })
    expect(out).toContain('--model codex=gpt-6.2-sol')
    expect(out).toContain('--model antigravity=gemini-4-carbon-high')
  })

  it('legacy backends keep their pre-5.17 flags for model-only settings', () => {
    const r = { ...base, backend: { models: ['grok'], primary: 'grok' } }
    expect(injectConfigVariables('w --backend {{BACKEND_PRIMARY}} {{MODEL_FLAGS}}-', { routing: r })).toBe('w --backend grok --grok-model grok-4.7 -')
    const g = { ...base, frontend: { models: ['gemini'], primary: 'gemini' } }
    expect(injectConfigVariables('w --backend {{FRONTEND_PRIMARY}} {{MODEL_FLAGS}}-', { routing: g })).toBe('w --backend gemini --gemini-model gemini-3.1-pro-preview -')
  })

  it('never emits a value that could break the shell line', () => {
    expect(wrapperFlagsFor({ models: { codex: { model: 'x; rm -rf ~' } } }, 'codex')).toBe('')
  })

  it('legacy placeholders follow routing.models too', () => {
    const r = { ...base, backend: { models: ['grok'], primary: 'grok' }, grokModel: 'grok-4.5', models: { grok: { model: 'grok-4.7-build-fast' } } }
    expect(injectConfigVariables('w --backend grok {{GROK_MODEL_FLAG}}-', { routing: r })).toBe('w --backend grok --grok-model grok-4.7-build-fast -')
    const cliDefault = { ...r, models: { grok: { model: '' } } }
    expect(injectConfigVariables('w --backend grok {{GROK_MODEL_FLAG}}-', { routing: cliDefault })).toBe('w --backend grok -')
  })

  it('hook snapshot carries ready-made wrapper flags', () => {
    const out = injectHookConfig('const routing = JSON.parse("{{HOOK_CONFIG_JSON}}")', { routing }, '/i')
    const snapshot = JSON.parse(JSON.parse(out.slice(out.indexOf('(') + 1, out.lastIndexOf(')'))))
    expect(snapshot.wrapperFlags.codex).toBe('--model codex=gpt-6.2-sol --effort codex=medium --review-effort codex=xhigh')
    expect(snapshot.models.grok).toBe('grok-4.7')
    expect(snapshot.models.kimi).toBeUndefined()
  })
})

describe('shipped templates', () => {
  const roots = ['templates/commands', 'templates/commands-legacy', 'templates/engine', 'templates/codex/AGENTS.md']
  const files = (p: string): string[] => statSync(p).isDirectory() ? readdirSync(p).flatMap(f => files(join(p, f))) : [p]
  const all = roots.flatMap(r => files(join(PACKAGE_ROOT, r))).filter(f => f.endsWith('.md'))

  it('every wrapper call line carries {{MODEL_FLAGS}} and no per-backend placeholder remains', () => {
    const missing: string[] = []
    for (const file of all) {
      const text = readFileSync(file, 'utf-8')
      expect(text, file).not.toMatch(/\{\{(GEMINI|GROK|KIMI|OPENCODE)_MODEL_FLAG\}\}/)
      for (const line of text.split('\n')) {
        if (/codeagent-wrapper[^\n]*--backend\s+\S/.test(line) && !line.includes('{{MODEL_FLAGS}}'))
          missing.push(`${file}: ${line.slice(0, 120)}`)
      }
    }
    expect(missing).toEqual([])
  })
})
