# src (CCG TypeScript CLI)

> [根目录](../CLAUDE.md) > **src**

**Last Updated**: 2026-12-08 (v3.8.0)

---

## 模块职责

`src/` 是 CCG Workflow CLI 工具的全部 TypeScript 实现。负责：一键安装/更新 CCG 工作流到用户环境 (`~/.claude/`)，从 `templates/` 读取素材并经过模板变量替换后写入目标位置，管理 MCP 服务配置（Claude/Codex/Gemini 三端同步），提供中英双语交互界面，以及通过 Skill Registry 从 SKILL.md frontmatter 自动生成 slash commands。

打包产物由 `unbuild` 输出到 `dist/`，由 `bin/ccg.mjs` 加载，通过 `npx ccg-workflow` 或 `npx ccg-workflow menu` 调用。

---

## 入口与启动

| 文件 | 角色 |
|------|------|
| `src/cli.ts` | CLI 主入口，创建 `cac('ccg')` 实例，调用 `setupCommands()` 注册命令，然后 `cli.parse()` |
| `src/cli-setup.ts` | 命令注册层，读取 `~/.claude/.ccg/config.toml` 初始化语言，为每个命令绑定 action |
| `src/index.ts` | 库导出入口，聚合所有公开 API 供外部程序调用 |
| `dist/` | `unbuild` 产物，`cli.mjs` + `index.mjs` 各一份 |
| `bin/ccg.mjs` | npm bin 脚本，加载 `dist/cli.mjs` |

**启动链**：`npx ccg-workflow` → `bin/ccg.mjs` → `dist/cli.mjs` → `cli.ts:main()` → `setupCommands()` → `cli.parse()`

---

## 对外接口

### CLI 命令（`src/cli-setup.ts`）

| 命令 | 别名 | 说明 | 实现文件 |
|------|------|------|----------|
| `ccg` (默认) | `ccg menu` | 显示交互式菜单（cac 7 拒绝多余参数，所以 `menu` 必须注册成别名） | `commands/menu.ts:showMainMenu()` |
| `ccg init` | `ccg i` | 4 步交互安装向导 | `commands/init.ts:init()` |
| `ccg update` | — | 更新模板 / hooks / binary（交互式，无 TTY 拒绝；v3.8.0 起才注册） | `commands/update.ts` |
| `ccg backup [list\|restore\|prune]` | — | 配置快照：`--json` / `--yes`（无 TTY 恢复必须）/ `--keep N`（默认 20） | `commands/backup.ts` + `utils/backup.ts` |
| `ccg doctor` / `ccg status` | — | 健康检查（`--json`）/ 安装概况 | `commands/doctor.ts` + `utils/doctor-checks.ts` |
| `ccg skills <catalog\|list\|install\|update\|remove>` | — | 原生技能管理 | `commands/skills.ts` |
| `ccg codex-mode <install\|uninstall>` / `ccg uninstall` | — | 非交互安装 / 卸载 | `cli-setup.ts` |
| `ccg diagnose-mcp` | — | 诊断 MCP 配置问题 | `commands/diagnose-mcp.ts:diagnoseMcp()` |
| `ccg fix-mcp` | — | 修复 Windows MCP 配置 | `commands/diagnose-mcp.ts:fixMcp()` |
| `ccg config mcp` | — | 配置 MCP Token | `commands/config-mcp.ts:configMcp()` |
| `ccg dsh <action>` | — | 把 CCG 装进 DeepSeek Harness 配置档 | `utils/installer-dsh.ts` |

未知命令或参数：`runCli` 捕获 cac 7 的 `CACError`，打印一行错误加 `ccg --help` 提示，不输出堆栈。

**改配置前自动快照**（v3.8.0）：init 写入前、update、uninstall、codex-mode install/uninstall、dsh install/uninstall、菜单里写配置的操作都会先调 `snapshotSafe()`（失败只警告）。快照在 `~/.claude/.ccg/backups/`（0700 / 0600），卸载时保留。

**全局选项**：`--lang/-l`（覆盖语言）、`--force/-f`（强制覆盖）、`--skip-prompt/-s`（非交互模式）、`--frontend/-F`、`--backend/-B`、`--mode/-m`、`--install-dir/-d`

### 库导出 API（`src/index.ts`）

```typescript
// 类型
export * from './types'

// 命令
export { init } from './commands/init'
export { showMainMenu } from './commands/menu'
export { update } from './commands/update'

// 国际化
export { i18n, initI18n, changeLanguage } from './i18n'

// 配置管理
export { readCcgConfig, writeCcgConfig, createDefaultConfig, ... } from './utils/config'

// 安装器
export { getWorkflowConfigs, installWorkflows, installAceTool, ... } from './utils/installer'

// 迁移 + 版本
export { migrateToV1_4_0, needsMigration } from './utils/migration'
export { getCurrentVersion, checkForUpdates, compareVersions } from './utils/version'
```

---

## 源码结构

### commands/（8 文件）

| 文件 | 核心函数 | 职责 |
|------|----------|------|
| `init.ts` | `init(options)` | 4 步安装向导（API 提供方→模型路由→MCP 工具→性能模式），orchestrate installWorkflows |
| `menu.ts` | `showMainMenu()` | ASCII Art 主菜单，CJK 宽度感知对齐，6 功能选项循环 |
| `backup.ts` | `backupCommand()` / `backupMenu()` | `ccg backup` 和菜单 B：列表只显示路径、大小、sha，不显示内容（快照里有 API key）|
| `doctor.ts` | `doctor()` / `status()` | 健康检查（Node 按 engines、hook 数量按表计算、hook timeout >600s 警告、护栏 hook 可选）/ 安装概况 |
| `skills.ts` | — | `ccg skills` 原生技能管理（v3.7.0）|
| `update.ts` | `update()` | 检查 npm 版本，触发 `npx ccg-workflow@latest init --skip-prompt --skip-mcp` |
| `config-mcp.ts` | `configMcp()` | 独立 MCP Token 配置交互 |
| `diagnose-mcp.ts` | `diagnoseMcp()`, `fixMcp()` | 诊断 `~/.claude.json` MCP 配置，Windows 修复 |

**`init.ts` 安装流程**（`src/commands/init.ts:152`）：

```
Step 0: 语言选择（首次/已保存跳过）
Step 1/4: API 提供方（官方 / 第三方 / ModelGo / 88API / APIONE / APIMart / PackyCode 赞助商 / 跳过）
Step 2/4: 模型路由（前端默认 antigravity、后端默认 codex，7 个后端可选）+ 每个选中后端的模型 / effort / 审查 effort（纯 Claude Code 不问）
Step 3/4: MCP 工具多选（ace-tool ✓, context7 ✓, fast-context, grok-search, contextweaver, codegraph）
Step 4/4: 性能模式（standard|lite）+ Impeccable 可选安装
→ 安装摘要确认 → snapshotSafe('init') → installWorkflows()（plannedMcpServers = 稍后要装的 server，用于渲染 ccg:if-mcp 块）→ MCP 安装 → permissions.allow → context7 → MCP 三端同步
```

**提示类型**：inquirer 15 没有 `list`，所有单选一律 `select`，`default` 传 choice 的 value。

**`menu.ts` CJK 对齐**（`src/commands/menu.ts:29`）：`visWidth()` 函数对 CJK 字符计宽 2，emoji 和全角符号同理，`pad()` 基于此对齐菜单列。

---

### utils/installer.* 重构后架构（v1.7.83）

v1.7.83 将原 1878 行单文件拆分为 5 个聚焦模块，各自边界清晰：

| 文件 | 职责 | 核心导出 |
|------|------|----------|
| `installer.ts` | 主入口 + binary 管理，re-export 子模块所有公共 API | `installWorkflows()`, `uninstallWorkflows()`, `verifyBinary()`, `EXPECTED_BINARY_VERSION` |
| `installer-data.ts` | 命令注册表（唯一真相源），`cmd()` builder | `getAllCommandIds()`, `getWorkflowById()`, `WORKFLOW_CONFIGS` |
| `installer-template.ts` | 模板变量替换，PACKAGE_ROOT 解析，MCP provider 注册表 | `injectConfigVariables()`, `replaceHomePathsInTemplate()`, `PACKAGE_ROOT` |
| `installer-mcp.ts` | MCP 服务安装（ace-tool / fast-context / contextweaver / 通用） | `installAceTool()`, `installFastContext()`, `syncMcpToCodex()`, `syncMcpToGemini()` |
| `installer-prompt.ts` | fast-context 搜索引导 Prompt 管理 | `writeFastContextPrompt()`, `removeFastContextPrompt()` |
| `sponsors.ts` | 赞助商网关唯一真相源。一家一个对象：id / signupUrl / anthropicBaseUrl（无 `/v1`）/ Codex 表（带 `/v1`）/ 中英文案 | `SPONSORS`, `getSponsor()`, `sponsorInquirerChoices()`, `promptSponsorInit()` |
| `installer-codex-api.ts` | 把 `SPONSORS` 写成 `~/.codex/config.toml` 的 `[model_providers.*]`；注册与启用分离 | `configureSponsorForCodex()`, `configureAllSponsorsForCodex()`, `removeAllSponsorsFromCodex()` |
| `installer-dsh.ts` | 把 `dsh-ccg/` 装进 DeepSeek Harness 配置档：拷到 `~/.dsh/ccg/` + 写 `dependencies` 和 `dsh.profile.bundles` 两半 + 调用宿主包管理器 | `installDshPlugin()`, `uninstallDshPlugin()`, `findDshProfiles()` |
| `installer-gemini-api.ts` | Gemini CLI 第三方网关：`GOOGLE_GEMINI_BASE_URL`/`GEMINI_API_KEY` 受管块写 shell rc（Windows `setx`）。0.53.1 不读 .env，环境变量是唯一通路 | `configureGeminiCliApi()`, `removeGeminiCliApi()` |

**`installWorkflows()` 执行链**（`src/utils/installer.ts:659`）：

```
验证 templateDir 存在
→ ensureDir (commands/ccg, .ccg, .ccg/prompts)
→ installCommandFiles()      # templates/commands/*.md → ~/.claude/commands/ccg/
→ installAgentFiles()        # templates/commands/agents/*.md → ~/.claude/agents/ccg/
→ installPromptFiles()       # templates/prompts/<7 个后端>/ → ~/.claude/.ccg/prompts/
→ installSkillFiles()        # templates/skills/ → ~/.claude/skills/ccg/（递归拷贝 + 路径替换）
→ installSkillGeneratedCommands()  # Skill Registry → 生成额外 slash commands
→ installRuleFiles()         # templates/rules/*.md → ~/.claude/rules/
→ installBinaryFile()        # 下载 codeagent-wrapper（双源）
→ 后置校验: installedCommands.length > 0
```

#### Binary 管理（`src/utils/installer.ts:61`）

```typescript
const EXPECTED_BINARY_VERSION = '5.17.0'  // 必须与 codeagent-wrapper/main.go 中 version 常量保持一致

// 双源下载策略（优先国内 CDN）：
const BINARY_SOURCES = [
  { name: 'Cloudflare CDN', url: 'https://github.20031227.xyz/preset', timeoutMs: 30_000 },
  { name: 'GitHub Release',  url: 'https://github.com/.../releases/download/preset', timeoutMs: 120_000 },
]
```

- 下载前检查：`binary --version` 输出与 `EXPECTED_BINARY_VERSION` 对比，版本一致则跳过下载
- 优先用 `curl`（自动读取系统代理 `HTTPS_PROXY`），失败后降级 Node.js `fetch`
- 下载失败显示红框警告 + 手动修复指引，**不阻塞**安装流程（非致命错误）

⚠️ **版本同步铁律**：修改 Go 代码时必须同步更新 `EXPECTED_BINARY_VERSION` 和 `codeagent-wrapper/main.go` 中的 `version`，两值必须一致，否则 `update` 不会触发 binary 重新下载。

---

### utils/skill-registry.ts（v2.0.0 核心创新）

**设计理念**：新增技能 = 只写一个 SKILL.md，零代码改动，自动生成 slash command。

**工作流程**（`src/utils/skill-registry.ts`）：

```
1. parseFrontmatter(content)          # 解析 SKILL.md 中 ---...--- YAML 块
      ↓ name, description, user-invocable, allowed-tools, argument-hint, aliases
2. collectSkills(skillsDir)           # 递归扫描 templates/skills/，每 SKILL.md → SkillMeta
3. collectInvocableSkills()           # 过滤 userInvocable=true
4. generateCommandContent(skill)      # 生成 ~/.claude/commands/ccg/{name}.md
5. installSkillCommands()             # 跳过 installer-data.ts 已有的命令名，避免冲突
```

**SkillMeta 关键字段**（`src/utils/skill-registry.ts:21`）：

| 字段 | 类型 | 含义 |
|------|------|------|
| `name` | `string` | kebab-case slug，即 slash command 名 |
| `userInvocable` | `boolean` | 是否自动生成 slash command（默认 false）|
| `category` | `SkillCategory` | `tool` / `domain` / `orchestration` / `impeccable` / `root` |
| `runtimeType` | `SkillRuntimeType` | `scripted`（有 scripts/*.js）或 `knowledge`（纯 Markdown）|
| `relPath` | `string` | 相对 skills 根目录的路径，决定 category 推断 |

**生成规则**：
- `knowledge` 技能 → 生成 "读取 SKILL.md 按指导完成任务" 的命令内容
- `scripted` 技能 → 生成 `node run_skill.js {name} $ARGUMENTS` 的命令内容
- 每个生成的 command 文件**必须含 YAML frontmatter**，缺失会导致 CC 命令索引级联失败（v2.1.1 修复）
- `skipCategories` 参数支持跳过 `impeccable` 分类（用户可选不安装）

---

### utils/mcp.ts 三端同步

MCP 配置需要在三个工具链同步：

| 工具 | 配置文件 | 同步函数 |
|------|----------|----------|
| Claude Code | `~/.claude.json` | `writeClaudeCodeConfig()` / `mergeMcpServers()` |
| Codex | `~/.codex/config.toml` | `syncMcpToCodex()`（`installer-mcp.ts`）|
| Gemini | `~/.gemini/settings.json` | `syncMcpToGemini()`（`installer-mcp.ts`）|

**`installer-mcp.ts:configureMcpInClaude()` 管线**（`src/utils/installer-mcp.ts:21`）：
```
readClaudeCodeConfig() → backupClaudeCodeConfig() → mergeMcpServers() → fixWindowsMcpConfig() → writeClaudeCodeConfig()
```

**Windows 兼容层**（`src/utils/mcp.ts:87`）：`applyPlatformCommand()` 将 `npx`/`uvx` 命令包装为 `cmd /c npx/uvx`；`repairCorruptedMcpArgs()` 检测并修复 `cmd` 重复、`npx npx` 重复等损坏格式（幂等操作）。

---

### utils/version.ts binary 管理

| 函数 | 说明 |
|------|------|
| `getCurrentVersion()` | 读取 `../../package.json`（相对 dist/src 路径），fallback PACKAGE_ROOT 和 `npm_package_version` |
| `getLatestVersion(pkg)` | 执行 `npm view ccg-workflow version` 获取 npm 最新版 |
| `compareVersions(v1, v2)` | semver 比较，返回 1/-1/0 |
| `checkForUpdates()` | 组合上两者，返回 `{ hasUpdate, currentVersion, latestVersion }` |

---

### i18n/（`src/i18n/index.ts`）

基于 `i18next`，支持 `zh-CN`（默认）和 `en` 双语。

```typescript
export const i18n = i18next

export async function initI18n(lang: SupportedLang): Promise<void>  // 初始化/切换语言
export async function changeLanguage(lang: SupportedLang): Promise<void>
```

**运行时语言选择**：`cli-setup.ts` 在命令注册前先读 `config.toml` 中的 `general.language`，首次安装无配置时 `init.ts` 通过 `inquirer` 让用户选择，之后持久化到 `~/.claude/.ccg/config.toml`。

---

### types/（`src/types/index.ts`）

| 类型 | 用途 |
|------|------|
| `SupportedLang` | `'zh-CN' \| 'en'` |
| `ModelType` | `'codex' \| 'gemini' \| 'claude' \| 'antigravity' \| 'grok' \| 'kimi' \| 'opencode'` |
| `BackendModelOptions` | `{ model, effort?, reviewEffort? }`，存于 `routing.models.<backend>`（v3.8.0）|
| `CollaborationMode` | `'parallel' \| 'smart' \| 'sequential'` |
| `RoutingStrategy` | `'parallel' \| 'fallback' \| 'round-robin'` |
| `ModelRouting` | 前端/后端/review 的模型列表 + 策略 + `models`（各后端 model/effort）+ 旧 `geminiModel`/`grokModel`/`kimiModel`/`opencodeModel`。默认 `createDefaultRouting()`：前端 antigravity、后端 codex、review codex+antigravity |
| `CcgConfig` | 完整配置结构（general + routing + workflows + paths + mcp + performance）|
| `WorkflowConfig` | 单个工作流定义（id, name, commands[], category, order）|
| `InitOptions` | `init()` 函数参数（lang, skipPrompt, skipMcp, force, frontend, backend, ...）|
| `InstallResult` | 安装结果（installedCommands[], installedPrompts[], installedSkills, errors[]）|
| `AceToolConfig` | `{ baseUrl, token }` |
| `FastContextConfig` | `{ apiKey?, includeSnippets? }` |

---

### utils/installer-template.ts — 模板变量系统

`injectConfigVariables()` 在安装时将模板占位符替换为用户配置值（`src/utils/installer-template.ts:64`）：

| 占位符 | 替换为 | 说明 |
|--------|--------|------|
| `{{FRONTEND_PRIMARY}}` | 默认 `antigravity` | 前端主模型（7 个后端任选） |
| `{{BACKEND_PRIMARY}}` | 默认 `codex` | 后端主模型 |
| `{{FRONTEND_MODELS}}` | JSON 数组 | 前端模型列表 |
| `{{BACKEND_MODELS}}` | JSON 数组 | 后端模型列表 |
| `{{REVIEW_MODELS}}` | JSON 数组 | 审查模型列表 |
| `{{ROUTING_MODE}}` | `smart` 等 | 协作模式 |
| `{{MODEL_FLAGS}}` | 该行用到的后端的 `--model` / `--effort` / `--review-effort`（可带 `backend=` 前缀） | v3.8.0，逐行替换，见 `backend-models.ts`。默认配置只产出 `--gemini-model` / `--grok-model`，兼容 5.17 之前的 wrapper |
| `{{GEMINI_MODEL_FLAG}}` / `{{GROK_MODEL_FLAG}}` / `{{KIMI_MODEL_FLAG}}` / `{{OPENCODE_MODEL_FLAG}}` | `--<后端>-model xxx ` 或 `""` | 旧占位符，行级感知替换，仍然支持；新模板用 `{{MODEL_FLAGS}}` |
| `{{LITE_MODE_FLAG}}` | `--lite ` 或 `""` | 轻量模式标志 |
| `{{MCP_SEARCH_TOOL}}` / `{{MCP_SEARCH_PARAM}}` | `mcp__ace-tool__search_context` 等 | MCP provider 注册表驱动 |
| `"{{HOOK_CONFIG_JSON}}"` | hook 配置快照（JSON 字符串，含各后端 `wrapperFlags`） | 只用于 hook 脚本 |

**MCP 条件块**（v3.8.0）：`<!-- ccg:if-mcp id[|id] -->…[<!-- ccg:else -->…]<!-- ccg:end -->` 按 `mcpServers` 清单解析；伪 id `search` 跟随 mcpProvider；清单未知时保留全部内容（3.8 之前的行为）。清单来自 `detectInstalledMcpServers()`（`~/.claude.json` 用户级 + 本次计划安装的）。`ccg config mcp` 增删后 `refreshMcpDependentFiles()` 只重渲已安装的相关文件。

**PACKAGE_ROOT 解析**（`src/utils/installer-template.ts:17`）：从 `__dirname` 向上最多遍历 10 层，找到包含 `package.json` **且** `templates/` 目录的路径。深度从 5 扩展到 10 是为了兼容 Windows npm 缓存深层路径（`AppData\Local\npm-cache\_npx\<hash>\node_modules\...`）。

---

## 构建管线

```bash
# 类型检查（发版必过，tsc --noEmit）
pnpm typecheck

# 构建（unbuild → dist/cli.mjs + dist/index.mjs，inline 所有依赖）
pnpm build

# 测试（455 用例）
pnpm test

# 发布 —— 不要本地 npm publish；推 tag 由 GitHub Actions 经 OIDC 发布
git tag -a vx.y.z -m "..." && git push origin vx.y.z
```

发版完整规则与 OIDC 排查表见[根目录 CLAUDE.md 的「发版规则」](../CLAUDE.md#发版规则必须严格遵守)。

**build.config.ts**：
```typescript
defineBuildConfig({
  entries: ['src/cli', 'src/index'],  // 双入口：CLI + 库
  declaration: true,                   // 生成 .d.mts 类型文件
  clean: true,
  rollup: {
    emitCJS: false,          // 纯 ESM 输出（package.json "type": "module"）
    inlineDependencies: true, // 打包所有依赖为单文件，无需 node_modules 即可运行
  },
})
```

**为什么选 unbuild**：零配置，自动处理 ESM 输出；`inlineDependencies: true` 使 `bin/ccg.mjs` 在 `npx` 调用时无需额外安装依赖，减少 npx 首次运行等待时间，也避免 Windows 上 node_modules 路径过长问题。

**package.json `files` 白名单**：精确列出 `templates/commands/`、`templates/prompts/`、`templates/skills/` 各子目录（**不含** `domains/security/`，v3.6.7 起）、`dist/`、`bin/ccg.mjs`。npm 包从 16.3MB 压缩到 161KB（binary 单独通过 GitHub Release 下载，不打入 npm 包）。 `.npmignore` 挡不住已经写进 `files` 的目录。

---

## 依赖关系

| 包 | 版本 | 用途 |
|----|------|------|
| `cac` | `^7.1.1` | CLI 框架，`cli-setup.ts` 命令注册 |
| `inquirer` | `^15.0.0` | 交互式提示（select/checkbox/password/confirm；没有 `list`） |
| `ora` | `^10.0.0` | 终端 spinner，安装过程进度展示 |
| `ansis` | `^4.5.0` | 终端颜色，零依赖替代 chalk |
| `fs-extra` | `^11.4.1` | `ensureDir`, `pathExists`, `copy` 等便捷 fs 操作 |
| `smol-toml` | `^1.9.1` | 解析 `~/.codex/config.toml`（Codex MCP 同步） |
| `i18next` | `^27.2.11` | 国际化框架（26 起没有 support notice） |
| `pathe` | `^2.0.3` | 跨平台路径操作（统一用 `/` 分隔符，避免 Windows `\` 问题）|

Node.js `^22.22.2 || ^24.15.0 || >=26`；开发依赖 TypeScript `~6.0.3`、vitest `5.1.2`、@types/node `^26`；没有 eslint。

---

## 测试覆盖

`src/**/__tests__/` 下 32 个测试文件，455 用例（2 个按平台跳过；2026-12-08 `pnpm test` 实测）。下表只列部分：

| 测试文件 | 覆盖内容 |
|----------|----------|
| `version.test.ts` | `getCurrentVersion`, `compareVersions`, `checkForUpdates` |
| `config.test.ts` | `readCcgConfig`, `writeCcgConfig`, `createDefaultConfig` |
| `platform.test.ts` | `isWindows`, `getMcpCommand` 跨平台行为 |
| `installer.test.ts` | `installWorkflows` 主流程，template 变量完整性检查 |
| `installWorkflows.test.ts` | 安装结果验证，error 处理路径 |
| `injectConfigVariables.test.ts` | 所有模板占位符替换正确性 |
| `installer-codex-api.test.ts` | 赞助商注册表约束（无 `/v1` vs 带 `/v1`）+ Codex provider 注册/移除、原子 TOML 合并、两表并存、互不误伤 |
| `installer-gemini-api.test.ts` | Gemini CLI 网关 shell rc 受管块：写入/幂等替换/清除/fish 语法/shell 识别 |
| `skills-hygiene.test.ts` | 扫 `templates/skills/` 拦截密钥/公网 IP/绝对路径泄漏 |
| `plugin-manifest.test.ts` | `.claude-plugin` manifest 版本一致性、impeccable 收敛不回退、frontend-design 无死链、`files` 与 `npm pack` 都不含 `domains/security/` |
| `subagent-mcp.test.ts` | 被告知要用 MCP 的子代理必须真拿到 MCP：codex-exec 三处执行者调用带 `--with-mcp`、审核/修正调用不带、载荷仍点名 MCP、execute.md 的 MCP 仍在 Claude 侧 |
| `installer-dsh.test.ts` | DSH 配置档发现（跳过 node_modules / 无 bundles / 解析失败的 manifest）、两半都写、幂等、bundles 追加不插入、卸载只动自己那两条、链接失败降级为 warning、**默认 home 跟随 `DSH_HOME`**（v3.6.4）|
| `esm-only.test.ts` | 打包产物是 ESM，故 `src/**` 不得出现 CommonJS 全局：`require()` / `module.exports` / 未自行从 `import.meta.url` 推导的 `__dirname`。扫描前先剥注释与字符串，避免解释性文字被当成调用 |

---

## 关键设计决策

1. **installer 拆 5 模块**（v1.7.83）：单文件 1878 行超出可维护阈值。拆分边界按职责：数据（命令表）/ 模板（变量替换）/ MCP（网络操作）/ prompt（规则文件）/ 主入口（binary + 组合调用）。所有公共 API 统一从 `installer.ts` re-export，调用方无需感知拆分。

2. **Skill Registry frontmatter 驱动**（v2.0.0）：新增技能不需要改 TypeScript 代码，只需写 SKILL.md 并设 `user-invocable: true`。降低贡献门槛，保持命令生成逻辑集中在一处。

3. **binary 不打入 npm 包**（v1.7.77）：npm 包从 16.3MB 降至 161KB，CI 交叉编译后上传 GitHub Release，安装时按需下载。双源（Cloudflare CDN 优先）解决中国用户网络问题。

4. **permissions.allow 替代 Hook**（v1.7.89+）：早期用 PreToolUse Hook + jq 实现 codeagent-wrapper 自动授权，依赖 jq 可用性。改为 `permissions.allow: ["Bash(*codeagent-wrapper*)"]` 后跨平台统一，无外部依赖，且可幂等写入。

5. **`pathe` 替代 Node `path`**：统一路径分隔符为 `/`，避免 Windows `\` 导致的路径字符串比较/替换 bug，对模板路径注入尤为重要。

6. **DSH 插件必须拷贝而非引用**（v3.6.2）：harness 配置档把插件声明为普通依赖。若指向 `PACKAGE_ROOT`，在 `npx` 场景下**只能活到缓存被清**——之后配置档会解析不到一个「本来在那儿」的插件，且报错发生在 harness 启动时而非安装时，极难归因。所以 `installer-dsh.ts` 把插件拷到 `~/.dsh/ccg/dsh-ccg`（安装器自己拥有的路径，卸载连带删）。⚠ 另一个同类陷阱：一个 dsh 插件要 `dependencies` **和** `dsh.profile.bundles` 两半才加载，而 `pnpm add` 只写前者 —— 只写一半的结果是「装了但永不加载，且不报错」。

7. **⚠ `require()` 在这个包里是运行时炸弹，且 TypeScript 不会拦**（v3.6.4，#161）：`dist/cli.mjs` 是 ESM（`emitCJS: false`）且没有 `createRequire` shim，但 `@types/node` 无论模块制式都声明了 `require`，所以 `tsc` 全绿、unbuild 原样透传，`ReferenceError` 留到运行时。`doctor` 的 `execSafe()` 正是把它包在 `try/catch` 里 —— **被吞掉的 ReferenceError 和「程序没装」长得一模一样**，于是一个装好的 binary 被报成 Not found，全平台，重装无解。现由 `esm-only.test.ts` 静态拦截。同理，`__dirname`/`__filename` 只能自己从 `import.meta.url` 推导（本仓库三处都是对的）。

8. **`DSH_HOME` 必须被安装器读取**（v3.6.4）：harness 自己就是靠这个环境变量指向别的 home。安装器若只认 `~/.dsh`，对设了该变量的用户就会**报告成功却装错地方** —— 没有任何报错，只是插件永远不出现。`defaultDshHome()` 是唯一入口，四处默认值全走它。


## v3.7.0 Native Skills / Doctor

- `utils/skill-manager.ts` + `skill-manager-files.ts`: target-scoped immutable source snapshots, native entry facades, ownership manifest, serialized mutation and rollback. Claude native root is `~/.claude/skills`; Codex is `~/.agents/skills`; stores are separate hidden `.ccg-skills` directories.
- `commands/skills.ts`: catalog/list/install/update/remove and menu selection; normal Claude selection marks the existing config native and refreshes owned Hook data/rule blocks.
- `utils/skill-activation.ts`: patches only the installed new Hook's routing data line and managed rule block; customized bodies remain. Native frontmatter names use the ccg- namespace. Resource paths bind to the canonical source base; scripts retain complete shared dependencies and module boundaries.
- `commands/init.ts`: explicit --skills wins, otherwise the native manifest is authoritative unless compatibility mode was explicitly selected. Installation errors exit nonzero before MCP/API continuation.
- `commands/doctor.ts` + `utils/doctor-checks.ts`: schemaVersion 1 JSON report, actual mode, selected backend versions including review routes, Hook handlers and native skill integrity. These checks never establish paid vendor API E2E.
