import type { BackendModelOptions, ModelType } from '../types'

/**
 * Per-backend model + reasoning-effort configuration (v3.8.0).
 *
 * Config shape (config.toml):
 *   [routing.models.codex]
 *   model = "gpt-6.2-sol"      # "" = let the CLI pick its default
 *   effort = "medium"          # omitted = CLI default
 *   reviewEffort = "high"      # used instead of effort for reviewer calls
 *
 * The legacy `routing.geminiModel` / `grokModel` / `kimiModel` /
 * `opencodeModel` fields keep working: they are read when
 * `routing.models.<backend>.model` is absent.
 */

export const MODEL_BACKENDS: readonly ModelType[] = ['codex', 'claude', 'antigravity', 'gemini', 'grok', 'kimi', 'opencode']

/** Defaults applied when the user never chose a model (unchanged for gemini, grok moved to 4.7). */
export const DEFAULT_BACKEND_MODELS: Partial<Record<ModelType, string>> = {
  gemini: 'gemini-3.1-pro-preview',
  grok: 'grok-4.7',
}

/**
 * Effort levels the wrapper forwards for each backend (mirrors
 * codeagent-wrapper/model_options.go). gemini and kimi have no effort flag;
 * opencode's --variant is provider specific, so any simple token is allowed.
 */
export const BACKEND_EFFORTS: Partial<Record<ModelType, readonly string[]>> = {
  codex: ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra'],
  claude: ['low', 'medium', 'high', 'xhigh', 'max'],
  antigravity: ['low', 'medium', 'high', 'xhigh', 'max'],
  grok: ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
  opencode: ['minimal', 'low', 'medium', 'high', 'max'],
}

/** Model ids removed upstream → their replacement, applied when config is read. */
export const RETIRED_MODELS: Record<string, { backend: ModelType, replacement: string }> = {
  'grok-composer-2.5-fast': { backend: 'grok', replacement: 'grok-4.7-build-fast' },
}

const LEGACY_FIELDS = {
  gemini: 'geminiModel',
  grok: 'grokModel',
  kimi: 'kimiModel',
  opencode: 'opencodeModel',
} as const

type LegacyBackend = keyof typeof LEGACY_FIELDS

/** Wrapper flag that pre-5.17 binaries understand, per legacy backend. */
const LEGACY_WRAPPER_FLAGS: Record<LegacyBackend, string> = {
  gemini: '--gemini-model',
  grok: '--grok-model',
  kimi: '--kimi-model',
  opencode: '--opencode-model',
}

/** Template values are interpolated into shell lines unquoted — keep them inert. */
const SAFE_VALUE = /^[\w.:/@+-]+$/

export interface RoutingModelFields {
  frontend?: { models?: string[], primary?: string }
  backend?: { models?: string[], primary?: string }
  review?: { models?: string[] }
  geminiModel?: string
  grokModel?: string
  kimiModel?: string
  opencodeModel?: string
  models?: Partial<Record<string, BackendModelOptions>>
}

export function canonicalBackend(name: string): string {
  const key = name.trim().toLowerCase()
  return key === 'agy' ? 'antigravity' : key
}

export function isSafeModelValue(value: string): boolean {
  return SAFE_VALUE.test(value)
}

export function supportsEffort(backend: string): boolean {
  return BACKEND_EFFORTS[canonicalBackend(backend) as ModelType] !== undefined
}

export function isValidEffort(backend: string, effort: string): boolean {
  const b = canonicalBackend(backend)
  if (b === 'opencode')
    return /^[A-Za-z0-9][\w.-]*$/.test(effort)
  return (BACKEND_EFFORTS[b as ModelType] ?? []).includes(effort)
}

function isLegacyBackend(backend: string): backend is LegacyBackend {
  return backend in LEGACY_FIELDS
}

/** Effective model/effort settings for one backend. `model` '' = CLI default. */
export function resolveBackendOptions(routing: RoutingModelFields | undefined, backend: string): Required<BackendModelOptions> {
  const b = canonicalBackend(backend)
  const entry = routing?.models?.[b] ?? {}
  let model = entry.model
  if (model === undefined && isLegacyBackend(b))
    model = routing?.[LEGACY_FIELDS[b]]
  if (model === undefined || (model === '' && entry.model === undefined))
    model = DEFAULT_BACKEND_MODELS[b as ModelType] ?? ''
  const effort = (entry.effort ?? '').trim()
  const reviewEffort = (entry.reviewEffort ?? '').trim()
  return {
    model: model.trim(),
    effort: effort && isValidEffort(b, effort) ? effort : '',
    reviewEffort: reviewEffort && isValidEffort(b, reviewEffort) ? reviewEffort : '',
  }
}

/** Backends a routing config can dispatch to (primary + model lists + review). */
export function usedBackends(routing: RoutingModelFields | undefined): string[] {
  const list = [
    routing?.frontend?.primary || 'antigravity',
    routing?.backend?.primary || 'codex',
    ...(routing?.frontend?.models ?? []),
    ...(routing?.backend?.models ?? []),
    ...(routing?.review?.models ?? []),
  ]
  return [...new Set(list.map(canonicalBackend))].filter(b => (MODEL_BACKENDS as readonly string[]).includes(b))
}

/**
 * Wrapper flags for one backend, each followed by a space. Model-only
 * settings of the legacy backends use the old per-backend flags, so a default
 * configuration renders exactly what pre-5.17 wrappers accept.
 */
export function wrapperFlagsFor(routing: RoutingModelFields | undefined, backend: string): string {
  const b = canonicalBackend(backend)
  const { model, effort, reviewEffort } = resolveBackendOptions(routing, b)
  let flags = ''
  if (model && isSafeModelValue(model))
    flags += isLegacyBackend(b) ? `${LEGACY_WRAPPER_FLAGS[b]} ${model} ` : `--model ${b}=${model} `
  if (effort)
    flags += `--effort ${b}=${effort} `
  if (reviewEffort)
    flags += `--review-effort ${b}=${reviewEffort} `
  return flags
}

const HARD_CODED_BACKEND = /--backend\s+([a-z0-9-]+)(?:\s|$)/
const CONDITIONAL_BACKEND = /--backend\s+<([a-z0-9|-]+)>/

/**
 * Which backends a template line can call: hard-coded, `<a|b>`, or all used.
 * A --parallel call may mix backends per task (`backend:` lines), so it gets
 * every used backend's scoped flags and the wrapper picks per task.
 */
export function lineBackends(line: string, routing: RoutingModelFields | undefined): string[] {
  if (/--parallel(?:\s|$)/.test(line))
    return usedBackends(routing)
  const hard = line.match(HARD_CODED_BACKEND)
  if (hard)
    return [canonicalBackend(hard[1])]
  const cond = line.match(CONDITIONAL_BACKEND)
  if (cond)
    return [...new Set(cond[1].split('|').filter(Boolean).map(canonicalBackend))]
  return usedBackends(routing)
}

/** Replace `{{MODEL_FLAGS}}` line by line with the flags its backends need. */
export function injectModelFlags(content: string, routing: RoutingModelFields | undefined): string {
  if (!content.includes('{{MODEL_FLAGS}}'))
    return content
  return content.split('\n').map((line) => {
    if (!line.includes('{{MODEL_FLAGS}}'))
      return line
    const flags = lineBackends(line, routing).map(b => wrapperFlagsFor(routing, b)).join('')
    return line.replace(/\{\{MODEL_FLAGS\}\}/g, flags)
  }).join('\n')
}

/**
 * Map retired model ids to their replacement. Mutates and returns the notices
 * (one line each) so the caller decides how to show them.
 */
export function migrateRetiredModels(routing: RoutingModelFields | undefined): string[] {
  if (!routing)
    return []
  const notices: string[] = []
  const swap = (current: string | undefined): string | undefined => {
    const retired = current ? RETIRED_MODELS[current] : undefined
    if (!retired)
      return current
    notices.push(`CCG: ${retired.backend} model ${current} is no longer offered; using ${retired.replacement}.`)
    return retired.replacement
  }
  routing.grokModel = swap(routing.grokModel)
  if (routing.grokModel === undefined)
    delete routing.grokModel
  for (const entry of Object.values(routing.models ?? {})) {
    if (entry?.model)
      entry.model = swap(entry.model)
  }
  return [...new Set(notices)]
}

/**
 * Write a backend's choices into routing.models and keep the legacy field of
 * gemini/grok/kimi/opencode in sync (older CCG versions and hooks read it).
 */
export function setBackendOptions(routing: RoutingModelFields, backend: string, options: BackendModelOptions): void {
  const b = canonicalBackend(backend)
  const entry: BackendModelOptions = { model: (options.model ?? '').trim() }
  if (options.effort)
    entry.effort = options.effort
  if (options.reviewEffort)
    entry.reviewEffort = options.reviewEffort
  routing.models = { ...(routing.models ?? {}), [b]: entry }
  if (isLegacyBackend(b))
    routing[LEGACY_FIELDS[b]] = entry.model
}

export type ModelFields = Pick<RoutingModelFields, 'geminiModel' | 'grokModel' | 'kimiModel' | 'opencodeModel' | 'models'>

/** Copy only the model-related routing fields (deep copy of `models`). */
export function pickModelFields(routing?: RoutingModelFields): ModelFields {
  const out: ModelFields = {}
  for (const field of Object.values(LEGACY_FIELDS)) {
    const value = routing?.[field]
    if (typeof value === 'string')
      out[field] = value
  }
  if (routing?.models)
    out.models = JSON.parse(JSON.stringify(routing.models))
  return out
}
