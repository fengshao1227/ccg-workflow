// 支持的语言
export type SupportedLang = 'zh-CN' | 'en'

// 模型类型
export type ModelType = 'codex' | 'gemini' | 'claude' | 'antigravity' | 'grok' | 'kimi' | 'opencode'

// 协作模式
export type CollaborationMode = 'parallel' | 'smart' | 'sequential'

// 路由策略
export type RoutingStrategy = 'parallel' | 'fallback' | 'round-robin'

// 单个后端的模型与推理强度（v3.8.0）；model 为空串 = 不传参数，用 CLI 默认
export interface BackendModelOptions {
  model?: string
  effort?: string
  reviewEffort?: string // 审查调用（ROLE_FILE 为 reviewer）改用的推理强度
}

// 模型路由配置
export interface ModelRouting {
  frontend: {
    models: ModelType[]
    primary: ModelType
    strategy: RoutingStrategy
  }
  backend: {
    models: ModelType[]
    primary: ModelType
    strategy: RoutingStrategy
  }
  review: {
    models: ModelType[]
    strategy: 'parallel'
  }
  mode: CollaborationMode
  // 以下四个为旧字段，routing.models.<backend>.model 缺省时才读
  geminiModel?: string // Gemini 具体型号（默认 gemini-3.1-pro-preview）
  grokModel?: string // Grok 具体型号（默认 grok-4.7；旧值 grok-composer-2.5-fast 读取时迁移为 grok-4.7-build-fast）
  kimiModel?: string // Kimi 模型别名（空 = 用 kimi config.toml 的 default_model）
  opencodeModel?: string // Opencode 模型 provider/model（空 = 用 opencode 默认）
  models?: Partial<Record<string, BackendModelOptions>> // 按后端（codex/claude/antigravity/...）的模型与推理强度
}

// CCG 配置
export interface CcgConfig {
  general: {
    version: string
    language: SupportedLang
    createdAt: string
  }
  routing: ModelRouting
  workflows: {
    installed: string[]
  }
  paths: {
    commands: string
    prompts: string
    backup: string
  }
  mcp: {
    provider: string
    setup_url: string
  }
  performance?: {
    liteMode?: boolean // 轻量模式：禁用 Web UI，更快响应
    skipImpeccable?: boolean // 跳过 Impeccable 前端设计命令安装
    skillsProfile?: string[] // undefined = 兼容旧全量安装，[] = 不安装可选原生 Skills
    skillsMode?: 'legacy' | 'native' // 显式兼容模式不被旧的原生 manifest 覆盖
  }
}

// 工作流定义
export interface WorkflowConfig {
  id: string
  name: string
  nameEn: string
  category: string
  commands: string[]
  defaultSelected: boolean
  order: number
  description?: string
  descriptionEn?: string
}

// 初始化选项
export interface InitOptions {
  lang?: SupportedLang
  skipPrompt?: boolean
  skipMcp?: boolean // 更新时跳过 MCP 配置
  force?: boolean
  // 非交互模式参数
  frontend?: string
  backend?: string
  mode?: CollaborationMode
  workflows?: string
  installDir?: string
  skills?: string // all / none / 逗号分隔的原生 Skill 名称
}

// 安装结果
export interface InstallResult {
  success: boolean
  installedCommands: string[]
  installedPrompts: string[]
  installedSkills?: number
  installedSkillCommands?: number
  installedRules?: boolean
  errors: string[]
  configPath: string
  binPath?: string
  binInstalled?: boolean
  /** SHA256SUMS outcome for a freshly downloaded wrapper; absent when no download happened. */
  binChecksum?: BinaryChecksumStatus
}

export type BinaryChecksumStatus = 'verified' | 'unverified'

// ace-tool 配置
export interface AceToolConfig {
  baseUrl: string
  token: string
}

// fast-context (Windsurf Fast Context) 配置
export interface FastContextConfig {
  apiKey?: string // WINDSURF_API_KEY (本地装 Windsurf 登录后可自动提取)
  includeSnippets?: boolean // FC_INCLUDE_SNIPPETS — true 返回完整代码片段
}

// Re-export CLI types
export * from './cli'
