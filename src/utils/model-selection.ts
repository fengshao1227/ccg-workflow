import type { BackendModelOptions, ModelType } from '../types'
import type { RoutingModelFields } from './backend-models'
import ansis from 'ansis'
import inquirer from 'inquirer'
import { BACKEND_EFFORTS, DEFAULT_BACKEND_MODELS, isSafeModelValue, resolveBackendOptions, setBackendOptions, supportsEffort } from './backend-models'

/** Model IDs are interpolated into command templates, so reject shell syntax. */
export function validateOpencodeModel(value: string, isZh = true): true | string {
  const model = value.trim()
  if (!model || /^[\w.-]+\/[\w.:/-]+$/.test(model))
    return true
  return isZh
    ? '请填写 provider/model（不能包含空格或 shell 符号），或留空使用 OpenCode 默认模型'
    : 'Enter provider/model without spaces or shell syntax, or leave empty for the OpenCode default'
}

export async function promptOpencodeModel(currentModel = '', isZh = true): Promise<string> {
  const { selectedOpencodeModel } = await inquirer.prompt([{
    type: 'input',
    name: 'selectedOpencodeModel',
    message: isZh
      ? 'OpenCode 模型 provider/model（留空使用 OpenCode 默认）'
      : 'OpenCode model provider/model (empty uses the OpenCode default)',
    default: currentModel,
    suffix: isZh
      ? '\n  先在 OpenCode 配好 provider；用 opencode models 查看型号，DeepSeek 可用 opencode models deepseek。\n'
      : '\n  Configure your provider in OpenCode first; list IDs with opencode models (DeepSeek: opencode models deepseek).\n',
    validate: (value: string) => validateOpencodeModel(value, isZh),
  }])
  return selectedOpencodeModel.trim()
}

interface ModelChoice { value: string, zh: string, en: string }

/**
 * Model ids offered per backend (verified 2026-12 against `grok models`,
 * `agy models`, codex 0.170's bundled catalog, the claude --help aliases and
 * the Gemini API model list). "Custom" accepts anything else.
 */
export const MODEL_CHOICES: Partial<Record<ModelType, ModelChoice[]>> = {
  codex: [
    { value: 'gpt-6.2-sol', zh: '快速主力，日常编码', en: 'fast go-to model for coding' },
    { value: 'gpt-6.2-astra', zh: '最强，复杂任务', en: 'most capable, complex work' },
  ],
  claude: [
    { value: 'opus', zh: '最新 Opus', en: 'latest Opus' },
    { value: 'sonnet', zh: '最新 Sonnet', en: 'latest Sonnet' },
    { value: 'fable', zh: '最新 Fable', en: 'latest Fable' },
  ],
  antigravity: [
    { value: 'gemini-4-carbon-high', zh: 'Gemini 4 Carbon，最强推理', en: 'Gemini 4 Carbon, deepest reasoning' },
    { value: 'gemini-4-neon-high', zh: 'Gemini 4 Neon，快', en: 'Gemini 4 Neon, fast' },
    { value: 'gemini-4-hydrogen-high', zh: 'Gemini 4 Hydrogen，省', en: 'Gemini 4 Hydrogen, efficient' },
    { value: 'claude-opus-5-5-high', zh: 'Claude Opus 5.5', en: 'Claude Opus 5.5' },
  ],
  gemini: [
    { value: 'gemini-3.1-pro-preview', zh: '默认，gemini-cli 已调校', en: 'default, tuned in gemini-cli' },
    { value: 'gemini-4-carbon', zh: '旗舰；gemini-cli 尚未针对 Gemini 4 调校', en: 'flagship; gemini-cli is not tuned for Gemini 4 yet' },
    { value: 'gemini-4-neon', zh: '快；gemini-cli 尚未针对 Gemini 4 调校', en: 'fast; gemini-cli is not tuned for Gemini 4 yet' },
    { value: 'gemini-3.8-flash', zh: '最新 Flash', en: 'latest Flash' },
  ],
  grok: [
    { value: 'grok-4.7', zh: '最新', en: 'latest' },
    { value: 'grok-4.7-build-fast', zh: '快速编码', en: 'fast coding' },
    { value: 'grok-4.6', zh: 'grok CLI 默认', en: 'grok CLI default' },
    { value: 'grok-4.5', zh: '上一代', en: 'previous generation' },
  ],
}

const CLI_DEFAULT = '__cli_default__'
const CUSTOM = '__custom__'

function backendLabel(backend: ModelType): string {
  return ({ codex: 'Codex', claude: 'Claude Code', antigravity: 'Antigravity', gemini: 'Gemini', grok: 'Grok', kimi: 'Kimi', opencode: 'OpenCode' } as Record<ModelType, string>)[backend]
}

async function promptModelId(backend: ModelType, current: string, isZh: boolean): Promise<string> {
  if (backend === 'opencode')
    return promptOpencodeModel(current, isZh)
  const known = MODEL_CHOICES[backend] ?? []
  const fallback = DEFAULT_BACKEND_MODELS[backend] ?? ''
  const choices = [
    ...known.map(c => ({
      name: `${c.value} ${ansis.gray(`— ${isZh ? c.zh : c.en}`)}${c.value === fallback ? ansis.green(isZh ? '（推荐）' : ' (recommended)') : ''}`,
      value: c.value,
    })),
    { name: isZh ? 'CLI 默认（不传模型参数）' : 'CLI default (pass no model flag)', value: CLI_DEFAULT },
    { name: isZh ? '自定义' : 'Custom', value: CUSTOM },
  ]
  const preset = current === '' ? CLI_DEFAULT : (known.some(c => c.value === current) ? current : CUSTOM)
  const { modelChoice: picked } = await inquirer.prompt([{
    type: 'select',
    name: 'modelChoice',
    message: isZh ? `${backendLabel(backend)} 模型` : `${backendLabel(backend)} model`,
    choices,
    default: preset,
  }])
  if (picked === CLI_DEFAULT)
    return ''
  if (picked !== CUSTOM)
    return picked
  const hint = backend === 'kimi'
    ? (isZh ? '（kimi config.toml 里的模型别名）' : ' (a model alias from kimi config.toml)')
    : ''
  const { customModelId: custom } = await inquirer.prompt([{
    type: 'input',
    name: 'customModelId',
    message: isZh ? `输入模型 ID${hint}` : `Model ID${hint}`,
    default: current,
    validate: (v: string) => isSafeModelValue(v.trim()) || (isZh ? '模型 ID 不能为空，且不能含空格或 shell 符号' : 'Enter a model ID without spaces or shell syntax'),
  }])
  return custom.trim()
}

async function promptEffortLevel(backend: ModelType, current: string, isZh: boolean, review: boolean): Promise<string> {
  const levels = BACKEND_EFFORTS[backend] ?? []
  const none = review
    ? (isZh ? '与常规调用相同' : 'Same as regular calls')
    : (isZh ? 'CLI 默认（不传 effort 参数）' : 'CLI default (pass no effort flag)')
  const name = review ? 'reviewEffortChoice' : 'effortChoice'
  const { [name]: picked } = await inquirer.prompt([{
    type: 'select',
    name,
    message: review
      ? (isZh ? `${backendLabel(backend)} 审查调用的推理强度（可调高）` : `${backendLabel(backend)} reasoning effort for review calls`)
      : (isZh ? `${backendLabel(backend)} 推理强度` : `${backendLabel(backend)} reasoning effort`),
    choices: [{ name: none, value: '' }, ...levels.map(l => ({ name: l, value: l }))],
    default: levels.includes(current) ? current : '',
  }])
  return picked
}

/** Ask model + effort (+ optional review effort) for one backend. */
export async function promptBackendModelOptions(backend: ModelType, current: BackendModelOptions, isZh = true): Promise<BackendModelOptions> {
  const model = await promptModelId(backend, current.model ?? '', isZh)
  if (!supportsEffort(backend))
    return { model }
  const effort = await promptEffortLevel(backend, current.effort ?? '', isZh, false)
  const reviewEffort = await promptEffortLevel(backend, current.reviewEffort ?? '', isZh, true)
  return { model, effort, reviewEffort }
}

/** Ask for each distinct backend (pure Claude Code needs no wrapper flags). */
export async function promptRoutingModelOptions(routing: RoutingModelFields, backends: ModelType[], isZh = true): Promise<void> {
  const distinct = [...new Set(backends)]
  if (distinct.length === 1 && distinct[0] === 'claude')
    return
  for (const backend of distinct) {
    const current = resolveBackendOptions(routing, backend)
    const chosen = await promptBackendModelOptions(backend, current, isZh)
    setBackendOptions(routing, backend, chosen)
  }
}
