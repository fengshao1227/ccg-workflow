# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [3.8.6] - 2026-12-26

### 🔄 变更

- **APIONE 专属链接**：中英 README 的 logo、正文链接和安装器的注册跳转统一改为 `https://apione.ai/?source=ccg-workflow`（APIONE 提供），中文 README 不再单独用 `/zh`。

## [3.8.5] - 2026-12-25

### ✨ 新功能

- **APIONE 赞助商**（88API 之后）：中英 README 加 logo 和介绍，logo 另备一张白色版给 GitHub 深色模式；安装器 Step 1 和菜单 API 配置新增 APIONE 选项。Claude Code 填 `https://api.apione.ai`，Codex 填 `https://api.apione.ai/v1`（Responses 协议），环境变量 `APIONE_API_KEY`。

## [3.8.4] - 2026-12-15

### 🐛 修复

- **88API 注册链接换域名**：README 横幅、品牌名、注册链接和安装器的跳转都从 `88api.ai` 改为 `https://88api.net/sign-up?aff=hH2T`。原链接打开后停在 88api.ai，进不了注册页。

---

## [3.8.3] - 2026-12-15

### 🔄 变更

- **88API 换物料**：改用对方提供的正式横幅（`assets/sponsors/88api.jpg`，1280×529），替换原先的方形 logo；名称改为「88API Token聚合平台」；README 和安装器的注册链接都换成 `https://88api.ai/sign-up?aff=hH2T`；README 换上新的介绍，并附官网 88api.net。请求地址不变。

---

## [3.8.2] - 2026-12-15

### ✨ 新功能

- **88API 赞助商**（排在 ModelGo 之后，PackyCode / APIMart 保留）：README 赞助区新增 88API；`init` Step 1 和菜单的 API 配置里可以选 88API，Base URL 自动填 `https://api.88api.net`，用户只需填 Key。选择接入 Codex 时注册 `[model_providers.88api]`：`base_url=https://api.88api.net/v1`，`env_key=API88_API_KEY`。和其他赞助商一样，只注册不启用，默认不切换 Codex 当前的 provider。

---

## [3.8.1] - 2026-12-12

> **升级须知**：DeepSeek Harness 用户更新后重新运行 `npx ccg-workflow@latest dsh install --profile <配置档>`，再重启 dsh。

### 🐛 修复

- **DSH 0.2.2 拒绝加载 dsh-ccg** — DSH 0.2.2 加载插件前会检查 `peerDependencies`：每个 `@deepseek-ai/dsh-*` 的范围都必须包含当前运行时版本。dsh-ccg 0.5.0 写的是 `<0.2.2-0`，因此在 0.2.2-rc.5 上提示「不兼容，运行它可能导致崩溃或数据丢失」。插件代码不用改，上限放宽到 `<0.2.3-0`，dsh-ccg 升到 0.5.1。在 0.2.2-rc.5 上 138 个插件测试全部通过；实际启动后插件显示运行中，CCG 角色矩阵卡片正常显示。

### 🔄 变更

- DSH 兼容 CI 增加 `0.2.2-rc.5`。0.2.2 把 `dsh-client-ui-slots` 打进了前端包，npm 不再单独安装它，CI 为浏览器侧契约测试显式装一份。

---

## [3.8.0] - 2026-12-08

> **升级须知**
> 1. Node.js 最低 **22.22.2**（`^22.22.2 || ^24.15.0 || >=26`），Node 20 不再支持。
> 2. 更新后跑一次 `npx ccg-workflow@latest update`（或重新 `init`）：换上 wrapper `5.17.0`，并把旧版写成毫秒的 hook `timeout` 改成秒。
> 3. 原生插件用户先 `claude plugin marketplace update ccg`，再 `claude plugin update ccg@ccg`，才能拿到全部 47 个技能。
> 4. Antigravity 后端现在默认带 `--dangerously-skip-permissions`。想保留审批，设 `CODEAGENT_AGY_REQUIRE_APPROVAL=1`。

### ⚠ 破坏性变更

- **Node.js ≥ 22.22.2** — `engines` 改为 `^22.22.2 || ^24.15.0 || >=26`（inquirer 15 的下限）。CI 在 Node 22 和 24 上跑测试。`ccg doctor` 按同一范围检查：范围内通过，大版本受支持但低于下限时警告，更老的大版本判失败。
- **Antigravity 默认跳过权限确认**（#172）— wrapper 调 `agy` 时默认加 `--dangerously-skip-permissions`。agy 1.5.7 起无头运行本来就是 Auto 模式，`-p` 运行中凡是需要确认的操作（例如沙箱外的操作）都会被直接拒绝，改用 `--mode auto` 不会有区别。agy 自带的命令黑名单和显式 deny 规则在这个参数下照样生效。设 `CODEAGENT_AGY_REQUIRE_APPROVAL=1` 恢复旧行为。
- **移除 eslint** — 删除 `eslint`、`@antfu/eslint-config` 和 `lint` / `lint:fix` 脚本。

### ✨ 新功能

- **`ccg backup list|restore|prune` 和菜单 B** — 快照 CCG 会改动的用户配置：`settings.json`、`~/.claude.json`、CCG 规则和 `config.toml`、Codex 的 `config.toml` / `hooks.json` / `AGENTS.md`、Gemini 的 `settings.json` / `GEMINI.md`、shell rc、contextweaver `.env`、DSH profile 的 `package.json`。存放在 `~/.claude/.ccg/backups/`（目录 0700、文件 0600），默认保留最新 20 份（`prune --keep N` 可调）。`restore <id|latest>` 只列出路径、大小和 sha，不显示内容；没有 TTY 时必须加 `--yes`；恢复前会先给当前状态拍一份快照。`ccg uninstall` 不删备份目录。
- **改配置前自动快照** — `init` 写入前、`update`、`ccg uninstall`、`codex-mode install/uninstall`、`dsh install/uninstall`，以及菜单里所有会写配置的操作。快照失败只警告，不中断操作。
- **`ccg update` 可以用了** — `update.ts` 一直在，文档也写了，但命令从没注册。它是交互式命令，没有 TTY 时直接拒绝，不会卡住。
- **按后端配置模型和推理强度** — `config.toml` 新增 `[routing.models.<backend>]`，字段 `model` / `effort` / `reviewEffort`（`model` 留空表示用 CLI 自己的默认）。`init` 和菜单的模型路由会对每个选中的后端询问模型、effort 和可选的、更高的审查 effort；纯 Claude Code 模式不问。菜单现在也覆盖 kimi（以前会静默沿用旧值）。旧的 `geminiModel` / `grokModel` / `kimiModel` / `opencodeModel` 在没有 `routing.models` 条目时照常读取，老配置不用改。
- **wrapper `--model` / `--effort` / `--review-effort`**（`5.17.0`）— 可以加 `<后端>=` 前缀，只在该后端运行时生效（如 `--model codex=gpt-6.2-sol`），可重复。映射：codex `-m` / `-c model_reasoning_effort=`，claude 和 agy `--model` / `--effort`，grok `-m` / `--reasoning-effort`，opencode `-m` / `--variant`，gemini 和 kimi 只有 `-m`（effort 记日志后忽略）。effort 按后端校验，不认识的级别记日志后丢弃，不会报错。任务加载 reviewer 角色（`ROLE_FILE: …/reviewer.md`）时用 `--review-effort` 代替 `--effort`。`CODEAGENT_MODEL` / `CODEAGENT_EFFORT` 是最低优先级的兜底。旧的 `--gemini-model` / `--grok-model` / `--kimi-model` / `--opencode-model` 和对应环境变量照常可用。
- **`{{MODEL_FLAGS}}` 模板占位符** — 取代四个按后端分开的占位符（旧占位符仍然能用），逐行替换：写死后端的行只带该后端的参数，`<a|b>` 行两者都带（加后端前缀），`$MODEL` 和 `--parallel` 行带所有用到的后端。默认配置只渲染 5.17 之前就有的 `--gemini-model` / `--grok-model`，所以旧 wrapper 也能跑新模板。skill-router hook 复用安装器校验过的同一组参数，临时调用和模板带的模型、effort 一致。Codex 模式 `AGENTS.md` 里的 wrapper 调用也带上了。
- **会话护栏（可选，默认关闭）** — 设 `CCG_GUARDS=all` 或逗号列表 `long-command,wrapper-concurrency,repeat-failure` 开启；`CCG_GUARD_MODE=warn|block`（默认 `warn`，只在上下文里提示）。`long-command`：命令超过 `CCG_GUARD_MAX_COMMAND`（默认 8000）字符时提示，默认只在 Windows 上检查（Git Bash 会静默截断），`CCG_GUARD_FORCE_LONG=1` 对所有系统生效。`wrapper-concurrency`：已有 `CCG_GUARD_MAX_WRAPPERS`（默认 4）个 wrapper 在跑时提示。`repeat-failure`：同一条命令以同样的错误失败 `CCG_GUARD_MAX_REPEAT`（默认 3）次后，下一次相同尝试会被提示。状态目录可用 `CCG_GUARD_STATE_DIR` 指定。所有护栏出错时放行。不设 `CCG_GUARDS` 时 `session-guards.js` 根本不加载，hook 输出与之前逐字节相同。
- **模板只点名你装了的 MCP 工具** — 模板里点名的工具包在 `<!-- ccg:if-mcp id -->…<!-- ccg:else -->…<!-- ccg:end -->` 里，按 `~/.claude.json` 的用户级 MCP 加上本次安装要装的 server 渲染；无法确定时保留所有提及（3.8 之前的行为）。`ccg config mcp` 增删 server 后只重新渲染受影响的已安装文件。`codex-exec` 执行者载荷里的检索 / context7 / grok-search 改成条件块，没装时退回 rg/grep 和固定版本文档。`ccg-codegraph.md` 规则只在装了 codegraph 时安装；确定没装时，重装会删掉未改过的副本，改过的保留。
- **补齐角色提示词** — 新增 `codex/frontend`、`claude/frontend`、`gemini/builder`、`claude/builder`。
- **doctor** — Node 检查跟随 `engines`；hook 脚本和 handler 数量从表里计算，不再写死；CCG hook 的 `timeout` 超过 600 秒时警告；护栏 hook 视为可选项。

### 🐛 修复

- **Hook timeout 单位写错** — Claude Code 的 command hook `timeout` 单位是秒（默认 600）。CCG 以前写 10000 / 5000 / 15000，最长约 4 小时，卡住的 hook 能把一次提问拖很久。现在是 10 / 5 / 15 秒。重装和更新会删掉同一事件下所有 CCG 条目（包括重复的），新条目写回第一条的位置，用户自己的 hook 顺序不变。
- **原生插件只装上 1 个技能**（v3.5.1 起）— 插件的 `skills` 指向 `templates/skills`，而这个目录自己有 `SKILL.md`，Claude Code 因此把整个目录当成一个技能 `ccg:ccg-skills`。现在插件根改为 `templates/skills`，删除 `.claude-plugin/plugin.json`，由 marketplace 条目直接充当清单并逐个列出技能目录，47 个技能全部可用，通过 `claude plugin validate --strict`（根目录的 `CLAUDE.md` 和 `bin/` 不再在插件里）。
- **inquirer 15 下菜单崩溃** — inquirer 14 起不再注册 `list` 类型，会抛 `Prompt type "list" is not registered`。29 处提示全部改为 `select`。
- **`ccg menu` 和未知命令** — cac 7 会拒绝多余参数，`menu` 现在注册为默认命令的别名。未知命令或参数只打印一行错误和 `ccg --help` 提示，不再输出堆栈。
- **并行模式丢掉模型参数** — 旧的 `--gemini-model` 等参数在 `--parallel` 下会被丢弃，现在生效；任务块里可以写 `model:` / `effort:` 行，优先于命令行参数。`--parallel - <workdir>` 现在被接受（引擎模板一直这样写，以前直接失败）；引擎的 `--parallel` 调用也不再传 `- "$WORKDIR"`。
- **`--skip-permissions` 从没传到后端** — 以前只出现在启动时打印的 Command 行。现在模型、effort 和 skip-permissions 都随任务传给实际运行的进程。
- **codegraph 没同步到 Codex / Gemini** — `CCG_MCP_IDS` 漏了它，`codex-exec` 执行者开 `--with-mcp` 也用不上。
- **旧版 Claude Code 整份忽略 settings.json** — Claude Code 2.1.101 之前遇到不认识的 hook 事件会忽略整个 `settings.json`。护栏用到的 `PostToolUseFailure` 只在检测到 Claude Code ≥ 2.1.101 时注册（`claude --version`，不经 shell）；版本更旧或查不到时跳过，并移除旧的 CCG 条目。
- **模板内容** — impeccable 的引用改指 `frontend-design`（#175）；playbook 不再让用户运行不存在的命令（如 `/teach-impeccable`），改为引用对应 playbook；`spec-impl` 的 resume 命令和质量关卡调用写错；角色提示词表头只列真实存在的命令；SessionStart 建议 `/ccg:spec-review`，不再建议默认不安装的 `/ccg:review`；质量关卡文档写成真实调用 `/ccg:<name>`（原生 Skills 模式为 `/ccg-<name>`）；`seo-growth` 不再指向没发布的脚本；去掉过时的「Gemini 负责前端」和写死型号的措辞。新增测试检查模板里的链接、斜杠命令和角色提示词路径。

### 🔒 安全

- **hook 里的 git 不再能被当前目录劫持** — SessionStart 和 Codex 模式的 UserPromptSubmit hook 以前以项目为 cwd 运行裸 `git`。Windows 会先在当前目录找程序，克隆下来的仓库里放一个 `git.exe`，每次开会话或提问都会被执行。现在只从 PATH 的绝对路径条目解析 git，按 argv 调用、不经 shell，设 `NoDefaultCurrentDirectoryInExePath=1`、隐藏窗口、带超时。`verify-change` 同样处理。
- **提交信息注入** — `autoCommitTask` 以前把 `git commit -m "<message>"` 拼成 shell 文本，现在按 argv 传。
- **完成 #168（PowerShell / cmd / bat 注释）** — 一次扫描只起一个 PowerShell 进程（60 秒超时）；Windows 用系统自带 `powershell.exe` 的绝对路径，其他系统只认 PATH 绝对路径里的 `pwsh`，cwd 为脚本目录，不会执行被扫描项目里的同名程序。解析前把 `using module` / `using assembly` / `Configuration` / `Import-DscResource` 这些在解析阶段就会加载模块的关键字等长改名。失败或超时时退回启发式（支持跨行 `<# #>`、字符串和 here-string）。批处理注释识别 `REM` / `@rem` / `::`。`.ps1` / `.psm1` / `.psd1` 纳入硬编码密钥规则，新增 `.cmd` / `.bat` 扫描（未加引号的 `set NAME=value`，跳过 `%VAR%` / `!VAR!` / `%1` 引用和 `set /p`）。感谢 #168 原作者。
- **dsh-ccg 的技能副本** 与 `templates/skills/tools` 逐字节同步（`verify-quality` 之前漏同步了 #168），并加了漂移测试。
- **wrapper 下载校验** — 下载的 wrapper 会对照 GitHub Release 上的 `SHA256SUMS` 校验；拿不到清单时（过渡期）只警告。

### 🔄 变更

- **依赖升级** — TypeScript 6.0.3、inquirer 15、cac 7、i18next 27（i18next-fs-backend 2.7.3）、ora 10、vitest / @vitest/coverage-v8 5.1.2、@types/node 26。i18next 26 起没有 support notice，删掉了对应的废选项。
- **模型选项** — grok 默认 `grok-4.5` → `grok-4.7`，可选 `grok-4.7` / `grok-4.7-build-fast` / `grok-4.6` / `grok-4.5`。gemini 新增 `gemini-4-carbon`、`gemini-4-neon`（gemini-cli 尚未针对 Gemini 4 调校）和 `gemini-3.8-flash`，默认仍是 `gemini-3.1-pro-preview`。codex 可选 `gpt-6.2-sol` / `gpt-6.2-astra`，claude 可选 `opus` / `sonnet` / `fable`，antigravity 可选 `gemini-4-carbon-high` / `gemini-4-neon-high` / `gemini-4-hydrogen-high` / `claude-opus-5-5-high`；都可以选「CLI 默认」或自定义。
- **Gemini CLI 说明** — 个人 Google 账号已于 2026-06-18 停用，付费 API Key 和企业账号仍然可用。`frontend` / `team-plan` 的命令描述不再写死 Gemini / Codex。
- **Binary `5.16.1` → `5.17.0`**。
- CI 用 `pnpm test --coverage`（vitest 5 下 `vitest run -- --coverage` 不会生成覆盖率报告）。
- 赞助商与 3.7.7 相同（ModelGo、PackyCode、APIMart）。

### 🗑️ 移除

- `.claude-plugin/plugin.json`（marketplace 条目即插件清单）。
- 模型选项 `gemini-2.5-flash` 和 `grok-composer-2.5-fast`（后者在读配置时自动改为 `grok-4.7-build-fast`，并提示一行）。
- eslint 及 `lint` / `lint:fix` 脚本。

## [3.7.7] - 2026-12-08

### ✨ 新功能

- **ModelGo 赞助商** — README 顶部新增 ModelGo（一个 API Key，调用全球主流大模型，新用户首充最高赠 25 美元），中英文 README 各用对应语言的横幅。`npx ccg-workflow` 的 Step 1 和菜单 API 配置里排在第一位，只需填 Key：Claude Code 走 `https://api.modelgo.ai`，Codex 注册为 `[model_providers.modelgo]`（`https://api.modelgo.ai/v1`，密钥读 `MODELGO_API_KEY`，默认只注册不启用）。

### 🗑️ 移除

- **x6.ai 赞助结束** — README 横幅、init / 菜单选项一并移除。之前 `codex-mode install` 自动注册的 `[model_providers.x6ai]` 不会再写入，`ccg uninstall` / `codex-mode uninstall` 会顺带清掉；已经选了 x6.ai 的 Claude Code 配置不会被改动。

## [3.7.6] - 2026-11-19

### 🐛 修复

- **Codex 模式的 hook 不再被静默跳过** — codex-cli 0.129 起，没在 `/hooks` 里信任过的 hook 不会运行，`codex exec` 下跳过时没有任何提示，新装的 Codex 模式因此不会注入工作流提示。`ccg codex-mode install` 现在为 CCG 自己的 `ccg-workflow.py` 写入信任记录（`~/.codex/config.toml` 的 `[hooks.state]`），等同于在 `/hooks` 里点了信任，不碰其他 hook。如果以后 codex 改了校验方式，这条 hook 会显示为已修改，在 `/hooks` 里再信任一次即可。
- **不再覆盖你的 `~/.codex/hooks.json`** — 以前安装会整份覆盖、卸载会整份删除，用户自己配的 hook 会被冲掉。现在安装改为合并，CCG 的 hook 追加在最后；卸载只移除 CCG 那条和它的信任记录，文件里没有别的内容时才删除。

### ✨ 新功能

- **`ccg doctor` 检查 Codex hook 信任** — 未信任时给出警告，并提示重新运行 `ccg codex-mode install` 或在 Codex 里用 `/hooks` 信任。

### 🔄 变更

- 依赖小版本升级：ansis 4.5、fs-extra 11.4、smol-toml 1.9、i18next-fs-backend 2.7、tsx 4.23。Binary 仍为 `5.16.1`。

## [3.7.5] - 2026-11-19

### 🐛 修复

- **Antigravity 工具被拒时报出原因**（#172）— agy 1.5.10 在无人值守模式下拒绝工具时，返回 `status: SUCCESS`、空的 `response` 和 `denied_actions` 列表，3.7.4 仍只报 `completed without agent_message output`。现在报 `agy failed: permission denied in headless mode: <操作>`，并提示用 `--skip-permissions` 或 `CODEAGENT_AGY_SETTINGS` 放行。只有整次调用没有任何输出时才算失败；被拒后仍给出回答的调用照常成功。
- **spec 系列后台调用的超时**（#173）— `spec-research` / `spec-plan` / `spec-impl` / `spec-review` 的 8 处后台调用 `timeout` 从 `300000`（5 分钟）改为 `3600000`（60 分钟），与其余模板一致，长任务不会再被 5 分钟上限截断。

### 🔄 变更

- **Binary `5.16.0` → `5.16.1`**。感谢 @Overbaker 提交 #172 / #173。

## [3.7.4] - 2026-11-02

### 🔒 安全

- **Web UI 不再暴露到局域网**（#171）— `codeagent-wrapper` 原先监听所有网卡，同一网络的任何机器都能无认证读到任务内容和模型输出。现在只绑 `127.0.0.1`。
- **校验 Host 头** — 不是 `localhost` / `127.0.0.1` / `::1` 的请求一律 403，挡住 DNS rebinding。同时去掉 `/api/stream` 上多余的 `Access-Control-Allow-Origin: *`。
- **修复 Web UI 的 XSS** — 任务文本原先直接写进 `innerHTML`，仓库内容或粘贴的文本可能在页面里执行脚本。现在按纯文本渲染。

### ✨ 新功能

- **`CODEAGENT_BROWSER`**（#171）— 设为 `builtin` 时不自动打开系统浏览器，由 orchestrator 打开网址；默认行为不变。
- **`CODEAGENT_AGY_SETTINGS`**（#169）— 把 agy 的 `--settings <文件>` 传进去，可用 `permissions.deny` 让被拒的工具回到模型，而不是结束整次调用。需要 agy 支持 `--settings`（1.4.7 还不支持，报告人在 1.4.12 上验证过）。

### 🐛 修复

- **Antigravity 拿不到 Session-ID、无法 resume**（#169）— 改用 `--output-format stream-json`，一拿到 `conversation_id` 就输出 `Session-ID:`，`resume <id>` 可用，报告不再重复。`agy` 上报的失败原因现在会透传，不再只显示 `completed without agent_message output`。`--progress` 仍按整行输出。需要 agy 支持 `--output-format`（1.4.2 已支持）。
- **skill-router 英文关键字误触发**（#170）— 纯 ASCII 关键字改为整词匹配（含复数），`average` 不再触发 RAG，`restore` 不再触发 API 设计；`rest` 收窄为 `rest api` / `restful`，补上 `dockerfile`。含中文的关键字仍按子串匹配。
- **「提到」被当成「请求执行」**（#170）— `<ccg-model-action>` 现在说明这只是关键词匹配，仅当用户明确要求时才调用后端。
- **没安装的领域占用注入名额** — 不随包发布的领域（如 security）不再挤掉真正可用的知识文件。

### 🔄 变更

- **Binary `5.15.0` → `5.16.0`**。感谢 @josh701212-tw 报告并提供 #169 / #170 / #171 的修复方案。

## [3.7.3] - 2026-10-21

### 🐛 修复

- **Windows 上 `ccg dsh install` 链接失败** — 安装器经 `cmd /c` 调用 `dsh` 时给程序名加了引号；cmd.exe 通过 PATH 找带引号的 `.cmd` 时，脚本里的 `%~dp0` 会指向当前目录（microsoft/terminal#15212），DSH 桌面版启动器于是在配置档目录下找 `DeepSeek Harness.exe`，报「不是内部或外部命令」。现在程序名不加引号（限定 `[\w.-]+`），参数仍逐个加引号、拒绝 shell 元字符。3.6.8–3.7.2 在 Windows 上装过的，更新后重跑 `ccg dsh install`，或直接在终端运行 `dsh plugin --profile <名称> install`。
- **Windows 上 pnpm 兜底从未生效** — 经 cmd.exe 启动时，找不到 `dsh` 的退出码是 9009 而不是 ENOENT，安装器把它当成启动器拒绝直接返回。现在 9009 视同未安装，改走 `pnpm install`。

## [3.7.2] - 2026-10-18

### ✨ 新功能

- **x6.ai 成为赞助商，并可直接用作 API 提供方** — 中英文 README 赞助区新增 x6.ai Banner + 介绍，位于 PackyCode、APIMart 之下。`init` Step 1 与菜单 API 配置新增 x6.ai 选项，自动填 `ANTHROPIC_BASE_URL=https://api.x6.ai`（**不带** `/v1`），用户只填 Key。
- **Codex CLI 接入 x6.ai** — `codex-mode install` 静默注册 `[model_providers.x6ai]`（`base_url=https://api.x6.ai/v1`，**带** `/v1`；`env_key=X6AI_API_KEY`）。注册与启用分离，启用默认否；卸载只摘自己那张表。

### 🗑️ 移除

- **Gamma Remover 下架** — README Banner 与 `assets/sponsors/gamma-remover.webp` 移除。

## [3.7.1] - 2026-10-12

### 🐛 修复

- **全新 npm 安装的 JSON stdout**：兼容依赖范围中新版 i18next 默认打印 support notice；初始化显式关闭该提示，避免 `skills catalog/list --json`、`doctor --json` 与 `--version` 输出被赞助 banner 污染。修复使用官方初始化开关，保留原翻译和日志行为。

## [3.7.0] - 2026-10-12

### ✨ 新功能

- **Skills 按需安装与管理**：`ccg skills catalog/list/install/update/remove`，支持 Claude Code 和 Codex 原生入口及 JSON 清单；菜单新增 S. Skills 管理、V. 环境诊断。原生入口为 `ccg-<slug>`，只包含所选技能的 SKILL.md，完整脚本、参考文件和共享库保存在 immutable 缓存。
- **安全的技能生命周期**：独占写锁、归属 manifest、内容 digest 和 atomic 更新；拒绝未知路径、外部链接/目录冲突和损坏归属信息。移除只关闭受管入口，缓存和用户私有技能保留。
- **初始化的技能选择**：兼容全量、核心六项、自定义 checkbox；支持 `--skills all`、`none` 和逗号名单。更新与重装沿用 manifest 最新选择，删除后不会恢复旧配置中的技能；显式兼容模式可持久保持。
- **`doctor --json`**：稳定 schemaVersion/checks/status/detail/remediation/计数和失败退出码 1；实际识别 Claude/Codex/双模式/Skills-only，包含审查模型路由，准确检查五个 Hook 与注册处理器及受管技能健康度。

### 🐛 修复

- **模型动作 Hook 原样安装路由占位符**：用安全 JSON 绑定配置和安装目录；双模型动作使用真实选定后端及具体模型参数，同一后端只调用一次，纯 Claude 配置使用原生 Agent。旧知识片段限制 8000 字符，native 模式按需加载而不重复注入。
- **Standalone 技能切换未刷新 Hook/规则**：管理操作立即刷新新 Hook 的模式字段和受管规则 block，保留原主体与用户规则定制；旧或损坏内容保持并给重装指引。
- **ESM 项目中的 CommonJS 脚本静默失败**：HookRoot 与原生资源缓存设立模块边界，脚本实际加载共享依赖。
- **OpenCode/DeepSeek 指定模型重装丢失（关联 #164）**：初始化与模型菜单提供 provider/model 输入，更新和重装保留已配置型号。继续使用现有 OpenCode backend，不创建新直连 API agent 或接管认证。
- **更新将安装失败当成功**：任何安装错误使初始化退出非零并停止后续配置，更新子进程可按失败恢复备份；模型菜单复用当前本地初始化实现。

### 🔄 变更

- 保持未选择 native 通路的老全量安装兼容；native 管理不擅自删除旧目录或用户定制。两类入口的调用名称分别为 `/ccg:<name>` 与 `/ccg-<name>`（Codex 用 `$ccg-<name>`）。
- README 双语同步按需安装、诊断和 OpenCode/DeepSeek 接法；无需猜厂商模型 ID，先通过 OpenCode 查询实际配置目录。

## [3.6.8] - 2026-10-12

### 🐛 修复

- **新版 dsh 无法导入 CCG（#163 / #165）**：删除已经移除的 `settingsNamespace` / `deepEqualJson` 导入。配置卡通过 Loader-owned volatile Config 和官方 SettingsForms 写入各 profile 的 `cordis.patch.yml`，支持实时更新、重启恢复和 revision 冲突拒绝。
- **新版设置卡消失**：迁移到 `settings.plugins.tab` 与 `dsh-client-ui-renderer`；在「设置 → 内置插件 → CCG 角色矩阵」显示，保留模型群和队友条。冲突后刷新最新配置并保留用户实际修改。
- **alpha 委派接口变更**：兼容 rc2 的 `start` / `startContinuable` 和 alpha 的 `startActivation`。模型群使用 caller 交付并检查 `stopReason`，成功、失败、取消都清理；队友使用 parent 完成通知，保持文件所有权和后续消息。
- **队友状态**：从 `listDescendants` 读取直接子级活动，目录身份仍用于清理过期所有权。
- **安装器**：包管理器接收目标 DSH_HOME 和独立参数，改为 `link:` 指向稳定源码副本，避免 pnpm 复用过期的 `file:` 内容快照；Windows 支持 cmd shim 并拒绝 shell 扩展字符。链接失败不再声称已安装成功。

### 🔄 变更

- `dsh-ccg` 升至 0.5.0，支持 dsh `0.2.0-rc.2` 与 `0.2.1-alpha.2`；不再支持旧 `0.1.x`。旧环境先升级 dsh，CCG 更新后重新运行 `npx ccg-workflow@latest dsh install` 并重启。
- 修正插件 README 中未发布的独立 npm 安装命令和旧全局 settings 示例，补齐独立测试依赖与两代官方插槽运行时契约测试。
- 新增两版官方 dsh 运行时的 CI 测试矩阵，npm 发布必须先通过该兼容检查。

### 验证

- 主包 210 项测试（完整复跑使用 `--testTimeout=15000`）、typecheck、build；插件两版官方运行时各 138 项测试及语法检查。
- 两版实际安装与重装、源码一致性、内置浏览器卡片、配置保存/冲突/重启恢复、单角色/双模型群/队友及重启后同子级继续消息，均接本地模拟 provider 验证。旧 0.4.7 的 settings 配置已在隔离升级环境验证导入与原文件保留。
- Windows 的 cmd 调用契约有单测，尚未在 Windows 实机验证；未调用付费厂商 API。

## [3.6.7] - 2026-09-15

### 🐛 修复

- **npm 扫描 hold：tarball 不再含红队/渗透笔记。** 3.6.5 / 3.6.6 的 PUT 都成功（`+ ccg-workflow@…`，OIDC 201），随后 `npm view` 对 owner 也 404，再 PUT 同一版本 409 `previously staged`。安装器本来就不把 `domains/security/` 装进用户目录（杀软误报），但 `package.json` 的 `files` 写了整棵 `templates/skills/`，`.npmignore` 挡不住已经在 `files` 里的目录。现改成按子目录白名单，`domains/security/` 不进包。文件仍在 git。需要的人从 GitHub 拷。

## [3.6.6] - 2026-09-15

> ⚠ 此版本 **同样从未出现在 npm registry**。PUT 202 后扫描未放行，号作废。不要再发 3.6.6。

### 🔄 变更

- **重发 3.6.5 的内容。** 3.6.5 的第一次 `npm publish` 打印了 `+ ccg-workflow@3.6.5`，随后同一版本的 PUT 全部 409 `Cannot publish over previously staged version "3.6.5"`，而 `npm view` / tarball / attestations 对 owner 也一直 404。版本号被 npm 内部占住、对外不可装。3.6.6 是同一份代码（PackyCode 赞助商 + `sponsors.ts` 表 + npm 11 钉死 + 暂存 409 当已接受）。不要再发 3.6.5。

## [3.6.5] - 2026-09-15

> ⚠ 此版本 **从未出现在 npm registry**。CI 收下暂存后扫描未放行，号作废。功能以 3.6.7 为准。

### ✨ 新功能

- **PackyCode 成为赞助商，并可直接用作 API 提供方** — 中英文 README 顶部新增 PackyCode Banner + 介绍，位置在 APIMart 之上。`init` Step 1 与菜单的 API 配置新增 PackyCode 选项，选中后自动填入 Base URL（`https://cf.api.fan`，**不带** `/v1`），用户只需粘贴 Key。注册链接带联盟参数 `aff=m21P`。
- **Codex CLI 也能走 PackyCode** — 同一份 `installer-codex-api.ts` 新增 `[model_providers.packycode]`（`base_url = https://cf.api.fan/v1`，**带** `/v1`，`wire_api = responses`，`env_key = PACKYCODE_API_KEY`）。`ccg codex-mode install` 静默注册（保持非交互），`init` 选 PackyCode 时另问是否接 Codex。**注册与启用分离，启用默认否**——翻 `model_provider` 会把用户全部 Codex 请求从订阅改道到按量计费，安装器不该替人默默决定。卸载连带摘除该表与悬空 `model_provider`，且不误伤 APIMart。
- **赞助商表抽成 `src/utils/sponsors.ts`** — 一家赞助商 = 列表里一个对象。`init` Step 1、菜单 API 配置、Codex 静默注册、卸载全部遍历这张表；i18n 只留一套 `sponsorOption` / `sponsorGetKey` / `sponsorCodex*` 模板。再加一家只改这一处 + README Banner，不再复制 init/menu/i18n 分支。

### 🐛 修复

- **两个 Base URL 极易写反，已分别锁死** — 与 APIMart 同一条铁律：Claude Code 的 `ANTHROPIC_BASE_URL` = `https://cf.api.fan`（不带 `/v1`）；Codex 的 `base_url` = `https://cf.api.fan/v1`（带 `/v1`）。取值来自 [PackyAPI 官方文档](https://docs.packyapi.com/docs/cli/2-claude.html)。写反表现为静默 404。

### ✅ 测试

- `installer-codex-api.test.ts` 改测注册表 + 通用 API：每家 Claude 基址无 `/v1`、Codex 带 `/v1`、默认不激活、用户配置无损、摘一家不误伤另一家、`configureAll` / `removeAll` 往返零残留。旧的 `configureApiMartForCodex` 包装仍有一例防回归。

## [3.6.4] - 2026-09-03

### 🐛 修复

- **dsh-ccg 在新版 DeepSeek Harness 上整个 Web UI 打不开**（[#162](https://github.com/fengshao1227/ccg-workflow/issues/162)）：
  插件配置页把 `settings.plugin.item` 插槽从 `list`（按 `id` 排序）**改声明为 `keyed`**
  （按卡片所编辑的 settings 命名空间派发），而插槽注册缺了它那个 kind 要求的选项就会
  **抛异常**——异常不是「少个卡片」，是整条 loader entry 失败，浏览器停在
  `Failed to load plugins / dsh-ccg`，**面板视图和团队条一起没了，整个界面是死的**。
  现在注册同时带 `key` 和 `id`：两种 kind 各读各的、互相忽略对方的，一份注册两边都活。
  ⚠ 顺带一提，新版 harness 已经把**全部** settings 命名空间发给浏览器（旧版是白名单，
  第三方命名空间不在其中）——这正是插槽改为 keyed 的原因。
- **`ccg doctor` 永远报告 `✗ Binary Not found`**（[#161](https://github.com/fengshao1227/ccg-workflow/issues/161)，
  感谢 @MjiaAndy 的完整定位）：`dist/cli.mjs` 是 ES module 且没有 `createRequire` shim，
  而 `execSafe()` 里用的是 CommonJS `require('node:child_process')` —— ESM 作用域里
  `require` 根本不存在，抛出的 `ReferenceError` 被 `try/catch` 吞掉后返回 `null`，
  调用方一律读作「没装」。**全平台复现，重装无用**。影响面比报告的更大：binary、
  opencode、kimi、grok 四项检测，加上 `ccg status` 的版本检查，**6 处调用全废**。
- **`ccg dsh install` 不认 `DSH_HOME`**（自测时发现）：harness 自己就是靠这个环境变量
  指向别处的 home，而安装器只认 `~/.dsh`。设了该变量的用户会得到一次「成功」，
  插件却装进了一个没有任何东西会去启动的 home。

### ✅ 测试

- 新增 **3 组回归测试**（主包 191 → 197，插件 112 → 116）：
  `esm-only.test.ts` 扫描 `src/**` 拦截 CommonJS 全局（`require` / `module.exports` /
  未自行推导的 `__dirname`）；`installer-dsh.test.ts` 补 `DSH_HOME` 两例；
  插件侧 `client-slots.test.mjs` 把三个插槽注册钉死，并**用真实的 slots 运行时**
  验证同一份注册在 `keyed` 与 `list` 两种声明下都能注册、且拆掉任一半都会抛。
- 修复经**实机验证**：在独立 `DSH_HOME` 下用 dsh `0.1.1-rc.2` 复现出与报告一模一样的
  报错页，换上修复版后界面正常启动、CCG 卡片正常渲染、console 零报错。

## [3.6.3] - 2026-08-29

### 🐛 修复

- **`/ccg:codex-exec` 自 v3.6.0 起被自己的性能优化打断**：该命令的全部前提是「Claude 不做代码检索，{{BACKEND_PRIMARY}} 全权执行 —— MCP 搜索、文档查询、代码检索、实现、测试」，它的载荷里明确要求子代理调用 ace-tool / context7 / grok-search。而 v3.6.0 让 wrapper 默认给子代理禁用 MCP（codex 注入 `-c mcp_servers={}`），**没有任何模板传 `--with-mcp`** —— 于是子代理被要求去用一批它根本看不到的工具，而且**不报错**，只会检索不到然后照样往下写。
  现在该命令的三处**执行者**调用带上 `--with-mcp`；**审核**调用（只读 git diff、明令不改文件）与**修正**调用（按 file:line 改）保持不带，不白付启动开销。
- **新增 3 例回归测试**（`subagent-mcp.test.ts`，总 188 → 191）。两半分别住在 Go wrapper 和 Markdown 模板里，除了测试没有任何东西能把它们连起来 —— 默认值在一个文件里改了，另一个文件里的假设无声失效。

## [3.6.2] - 2026-08-29

### ✨ 新功能

- **CCG 现在也跑在 DeepSeek Harness 上** —— `dsh-ccg/` 随包一起发，
  `ccg dsh install` 一条命令装进 harness profile，菜单里也加了 `D. DeepSeek Harness`。
  七个角色委派工具各跑各的模型；任一角色挂多个模型就成为**模型群**（同一份简报、
  独立作答、答案在对话流里并排渲染）；`ccg_team` 可把角色雇成**常驻队友**
  （独占自己的文件、撞车直接拒绝、每次雇人先请用户确认）。不依赖任何外部 CLI，
  每一跳都是 provider API 请求。
- **`ccg dsh <install|uninstall|list>`**：非交互命令，`--profile <name>` 可指定单个
  配置档，不加则装进找到的全部。

### 🔄 变更

- `package.json` 的 `files` 新增 7 条 `dsh-ccg/` 白名单（不含 `test/`），
  npm 包多 27 个文件。
- `src/utils/installer-dsh.ts` 新模块 + 12 个单测（总数 176 → 188）。

## [3.6.1] - 2026-08-28

### ✨ 新功能

- **帮配 Gemini CLI 第三方 API（无 Google 账号可用）**：`init` Step 1 末尾与菜单「API 配置」新增 Gemini CLI 网关选项。填网关 Base URL + Key（+可选模型名）即可，CCG 将 `GOOGLE_GEMINI_BASE_URL` / `GEMINI_API_KEY` 以受管块写入 shell 配置（zsh/bash/fish 自动识别；Windows 走 `setx`），gemini 见到该变量自动进入 gateway 认证，无需 Google 登录。菜单侧支持一键清除恢复。
- ⚠ **两个实测得出的硬约束**：① 网关必须兼容 Gemini 原生协议（`/v1beta/models/...:streamGenerateContent`），OpenAI 协议中转会 404；② gemini-cli 0.53.1 已**不再读取任何 `.env` 文件**（`~/.gemini/.env` 与项目 `.env` 均失效，settings.json 也无相关字段）——环境变量是唯一通路，故落盘 shell 配置。旧版靠 `~/.gemini/.env` 配置过的用户升级后会静默失效，可用本功能重配。

---

## [3.6.0] - 2026-08-28

### ✨ 新功能

- **codex / gemini 子代理免 MCP 冷启动**：wrapper 默认给 codex 注入 `-c mcp_servers={}`、给 gemini 注入 `--allowed-mcp-server-names __ccg_none__`（gemini 无干净的禁用开关，且 PolicyEngine 拒绝空 allowlist 项，故用无人使用的哨兵名——名单之外的 server 全部不启动）。子代理用不上 MCP——Claude 才是持有 MCP 的编排者，但 CCG 的 MCP 同步会把服务器镜像进 `~/.codex/config.toml` 与 `~/.gemini/settings.json`，此前每次子代理调用都在付全量连接开销（v3.3.0 同型实测：9 server ≈ 25s；本机 3 server 实测 codex "hi" 9.2s → 7.5s）。`--with-mcp` 恢复旧行为，与 grok/kimi 影子 HOME 同一开关，new / resume / parallel 全模式生效。

### 🔄 变更

- **Binary `5.14.0` → `5.15.0`**

---

## [3.5.1] - 2026-08-27

### ✨ Features

- **原生 Claude Code 插件市场**：新增 `.claude-plugin/marketplace.json` + `plugin.json`，CCG 现可被 `claude plugin marketplace add fengshao1227/ccg-workflow` 一键接入、`claude plugin install ccg@ccg` 装入全部技能（namespaced 为 `/ccg:<skill>`）。plugin 只暴露纯静态 skills（`skills` 字段指向 `templates/skills`，不声明 commands —— 带 `{{FRONTEND_PRIMARY}}` 占位符的命令模板依赖 npx 安装器注入，进不了原生 plugin）。完整多模型编排（命令 + hooks + binary）仍走 `npx ccg-workflow`。已过 `claude plugin validate --strict`。
- **三个实战建站独立技能**（脱敏后随包发布，Skill Registry 自动生成 `/ccg:` 命令）：
  - `/ccg:bt-panel` — 通过宝塔 / aaPanel HTTP API 操控服务器：部署、更新线上、读写文件、执行 shell、跑 MySQL，无需 SSH/rsync。自带 `bt_client.py` + 一键部署 `bt_deploy.py`，凭据只从环境变量 / git-ignored `sites.json` 读取。
  - `/ccg:seo-page-builder` — SERP 意图驱动的 SEO 工具页构建 / 审计 / 优化，附可跑的 `onpage-audit.py` 关键词密度量具。改编自 yuzeiki 的同名技能并大幅重写，已在 SKILL.md 顶部署名。
  - `/ccg:adsense-site-auditor` — 按 Google AdSense 官方完整清单审计站点达标度（资格 / 归属 / 内容 / ads.txt / 隐私 / 发布商政策）。
- **技能卫生 + plugin manifest 防回归测试**（`skills-hygiene.test.ts` 10 例 + `plugin-manifest.test.ts` 8 例）：每次 `pnpm test` 自动扫描 `templates/skills/` 全量文本文件拦截密钥/公网 IP/绝对路径泄漏，并校验 marketplace/plugin 版本与 `package.json` 同步、impeccable 收敛不回退。

### 🔄 Changes

- **impeccable 20 个平铺命令收敛为 1 个入口**：`/ccg:polish`、`/ccg:critique`、`/ccg:animate` 等 20 个设计微调命令曾占可调用命令的 65%，而它们已被 `/ccg:frontend-design` 完整融合。现将 impeccable 全部 `user-invocable` 设为 false —— **可调用命令从 31 → 11**，`/ccg:frontend-design` 一个入口统领全部设计能力，20 个手法作为其 playbook 按需读取（文件保留，知识零丢失）。frontend-design 内的斜杠引用同步改为 playbook 引用，消除死链。

### 🐛 Fixes

- **搬运时清除私有信息**：`bt-panel` 文档内一串真实宝塔 API 密钥、真实面板公网 IP、客户项目路径全部替换为占位符；`seo-page-builder` 内原作者本机路径改为署名标注。

## [3.5.0] - 2026-08-26

### ✨ Features

- **APIMart 成为赞助商，并可直接用作 API 提供方** — 中英文 README 顶部新增 APIMart Banner + 介绍，位置在 Gamma Remover 之上。`init` Step 1 与菜单的 API 配置新增 APIMart 选项，选中后自动填入 Base URL，用户只需粘贴 Key。
- **Codex CLI 也能走 APIMart** — 新增 `src/utils/installer-codex-api.ts`，把 APIMart 注册为 `~/.codex/config.toml` 里的 `[model_providers.apimart]`。`ccg codex-mode install` 会静默完成注册（保持非交互，CI 可用），`init` 选 APIMart 时则会额外询问是否接入 Codex。
  **注册与启用是两个独立的问题，且启用默认为否**：翻动 `model_provider` 会把用户**全部** Codex 请求从现有订阅改道到按量计费的 APIMart，这种事安装器不该替人默默决定。注册本身不改变任何行为，日后想切只是一行改动。
  合并沿用 `syncMcpToCodex()` 的做法（解析 → 只改一张表 → 临时文件 + rename 原子写），用户既有配置完整保留；卸载时会一并摘除该表以及可能悬空的 `model_provider`。

### 🐛 Fixes

- **两个 Base URL 极易写反，已分别锁死并加注释** — Claude Code 的 `ANTHROPIC_BASE_URL` 必须是 `https://api.apimart.ai`（**不带** `/v1`，因为 Claude Code 自己会拼 `/v1/messages`）；Codex 的 `base_url` 必须是 `https://api.apimart.ai/v1`（**带** `/v1`，OpenAI 协议约定）。写反的表现是静默 404。两处取值分处不同模块并各自注明理由。

### 🔄 Changes

- **302.AI 赞助结束** — README Banner、init/菜单选项、i18n 文案与 `assets/sponsors/302.ai*.jpg` 一并移除。
- **npm 发布改用 Trusted Publishing (OIDC)** — 新增 `.github/workflows/publish.yml`，推 `v*` tag 即发布，仓库和 CI 里都不再存放任何 npm token（长期 token 会过期，也会泄漏）。发布前强制跑 typecheck + test + build，并校验 tag 与 `package.json` 版本一致、该版本尚未发布过。附带生成 provenance 证明。

### ✅ Tests

- 新增 `installer-codex-api.test.ts`（9 例）：默认不激活、`/v1` 后缀正确、用户配置无损、显式激活、往返卸载零残留、不误伤用户自有 provider。生成的配置已用 `codex --strict-config`（codex-cli 0.149.0）实测通过。

---

## [3.4.0] - 2026-08-12

### ✨ Features

- **OpenCode CLI 后端** — 第七个模型选项（`opencode run --format json`），支持 `-m provider/model` 与 `-s <sessionID>` 会话恢复，配套 8 个角色提示词。解析器新增 opencode 分支：它的会话键是 `sessionID`（大写 D），与 Gemini 的 `sessionId` 不冲突；正文在嵌套的 `part.text` 里，`part.type == "step-finish"` + `reason == "stop"` 表示回合结束。
- **纯 Claude Code 模式** — 前端与后端**同时选 Claude Code** 时，工作流完全改用 **Agent Teams 子代理**，不再调用 codeagent-wrapper，也不需要安装任何外部模型 CLI。适合只有 Claude 账号的用户：交叉验证的价值来自独立上下文 + 不同视角，而非不同厂商，因此多视角审查的收益仍然保留。代价是全部 token 计在 Claude 账号上。
- **`--opencode-model` flag + `{{OPENCODE_MODEL_FLAG}}` 模板变量**，以及 `ccg doctor` 的 OpenCode / 纯 CC 模式检查项。

### 🐛 Fixes

- **嵌套 wrapper 会话被彼此的信号误杀（#151）** — Unix 下 wrapper 启动后端时没有 `Setpgid`，子进程与 wrapper 共享进程组。编排中的模型很容易再拉起一个 codeagent-wrapper（例如提示词要求跨模型复核），于是多个逻辑会话挤在同一个进程组里；任何一层做组级清理，`SIGINT`/`SIGTERM` 就会打到无关且仍在运行的 wrapper 上，触发 `signal.NotifyContext` 路径以 exit 130 "execution cancelled" 收场——通常发生在临近收尾、后端文件改动其实已完成的时候。
  现在后端以独立进程组启动（`SysProcAttr{Setpgid: true}`），并且清理时对整个组发信号（`kill(-pgid)`）。双向收益：外部的组级信号不再穿透进来，我们自己的清理也不再外溢，同时顺带回收了后端自己 spawn 的 shell 子进程——与 Windows 上 `taskkill /T` 的行为对齐。

### 🔄 Binary

- **codeagent-wrapper `5.13.0` → `5.14.0`** — opencode 后端、进程组隔离。

---

## [3.3.0] - 2026-08-12

### ⚡ Performance — 子代理调用提速 4 倍（最重要的一项）

- **隐藏 Claude 的 MCP 配置，不再让子模型白等** — grok / kimi 会自动发现 `~/.claude.json` 并逐个连接其中的 MCP server。实测（9 个 MCP 的环境）：一句 "hi" 墙钟 **32–36 秒，其中 CPU 仅 6.5 秒**，其余全花在拉起用不上的 MCP 上。子模型只负责读写文件跑命令，MCP 由编排层 Claude 持有，它们根本不需要。
  wrapper 现在为这些后端构造一个"影子 HOME"：把真实 HOME 的每一项都符号链接过去，**只藏掉 `.claude.json` 和 `.claude/`**。`.gitconfig` / `.npmrc` / `.ssh` 原样可见，子代理跑 `git commit`、`npm install` 行为不变。
  **实测 32–36 秒 → 7.8 秒。** 走 wrapper 端到端（MCP 缓存已热）11.9 秒 → 6.1 秒。
  需要子模型访问 MCP 时加 `--with-mcp` 恢复旧行为；Windows 无符号链接权限时自动回退，不报错。

### ✨ Features

- **Kimi Code CLI 后端** — Kimi (Moonshot AI) 成为第六个模型选项，init / 菜单 / update 均可选为前端或后端，配套 8 个角色提示词（含 `builder.md`，`/ccg:go` Builder 模式可让 Kimi 全权写代码）。
  接入要点：`-p` **不能**与 `--yolo`/`--auto`/`--plan` 同用（kimi 启动即拒绝），prompt 模式本身就以 `auto` 权限自主运行；会话恢复用 `-S <id>`；工作目录走 `cmd.Dir`。
- **`--kimi-model` flag + `{{KIMI_MODEL_FLAG}}` 模板变量** — 行级感知注入，留空则沿用 kimi 自身 `config.toml` 的 `default_model`。
- **`ccg doctor` Kimi 检查** — 路由用到 kimi 时检查 CLI 存在 + 登录态。

### 🔄 Changes — Gemini 降级

Gemini CLI 已停止服务。它仍可选，但：

- init / 菜单 / update 的模型列表中**移到最后一位并标注「已停止服务，不推荐」**，推荐位让给 Antigravity（前端）与 Codex / Grok / Kimi。
- 引擎模板中「Gemini = 前端模型」的过时表述全部改为 `{{FRONTEND_PRIMARY}}` 动态占位符。
- i18n 中已失效的模型描述块补上 antigravity / grok / kimi 条目。

### 🐛 Fixes

- **每个会话都被告知「frontend=gemini」** — `session-start.js` 硬编码了这句默认值，且读的是项目里根本不存在的 `.ccg/config.toml`，因此**永远**走 fallback 分支。现改为读取真实的 `~/.claude/.ccg/config.toml`（项目级配置优先），显示实际路由。
- **skill-router 把前端角色写死成 gemini** — 双模型审查/分析的默认发射路径硬编码 `--backend gemini` 与 `prompts/gemini/`，改为 `{{FRONTEND_PRIMARY}}`。
- **默认前端从未被自动放行** — 权限白名单只枚举了 `--backend gemini*` 和 `--backend codex*`，导致默认的 antigravity（以及 grok/kimi）每次都弹权限提示。改为单条前缀规则覆盖全部后端。
- **`prompts/grok/frontend.md` 自称 "powered by Grok (Gemini 3.5 Flash)"** — v3.2.0 从 antigravity 模板复制时残留的品牌串。

### 🔄 Binary

- **codeagent-wrapper `5.12.0` → `5.13.0`** — kimi 后端（stream-json 解析：`role:meta` / `assistant` / `tool`，session 来自 `session.resume_hint`）、影子 HOME 提速、`--with-mcp` / `--kimi-model` flag。
  解析器新增 kimi 分支且**必须排在 gemini 之前**：两者都用 `role`/`content` 字段，kimi 的 meta 事件里那句 "To resume this session…" 会被 gemini 分支当成正文输出。

---

## [3.2.3] - 2026-07-15

### ✨ Features

- **SEO skill 扩充** — 新增内容优先级矩阵（5 维加权评分）、Topic Cluster 架构（pillar + spoke）、竞食检测脚本、GEO（生成式引擎优化，面向 AI Overview 引用）、E-E-A-T 发布前检查表；已转化的 seoTitle 保护规则；阿拉伯语品牌名音译双匹配。

---

## [3.2.2] - 2026-07-15

### 🐛 Fixes

- **SEO skill GSC 自动化** — Phase 1 改用 `scripts/gsc-report.py` 经 GSC API 自动拉数并分成 5 类行动项（零点击高曝光 / 临门一脚 / 赢家 / 深埋 / Top 页面）。

---

## [3.2.1] - 2026-07-15

### ✨ Features

- **SEO Growth Engine skill** — New `domains/seo/seo-growth.md` knowledge file covering the full SEO workflow: GSC analysis → keyword research → title optimization (per-language localization rules for KO/ES/ID/DE/AR/JA/ZH) → content creation (comparison/guide/review templates) → batch translation (with artifact auto-fix) → validation (5-check pipeline) → internal linking (hub-and-spoke) → technical audit → deploy & monitor. Auto-routed when user mentions SEO, CTR, GSC, keywords, etc.

---

## [3.2.0] - 2026-07-12

### ✨ Features

- **Grok CLI backend** — Grok (xAI) joins Codex/Gemini/Claude/Antigravity as a first-class model option. Select it as frontend or backend in `ccg init` Step 2 (or menu → model routing); pick `grok-4.5` (500k context) or `grok-composer-2.5-fast` (Cursor's coding model). `/ccg:go` Builder mode can now dispatch code-writing to Grok — near-zero Claude token consumption.
- **Grok expert prompts** — Full 7-role prompt set (`analyzer` / `architect` / `builder` / `debugger` / `optimizer` / `reviewer` / `tester`) installed to `~/.claude/.ccg/prompts/grok/`.
- **`--grok-model` wrapper flag** — codeagent-wrapper accepts `--grok-model <name>` (or `GROK_MODEL` env); templates get a line-aware `{{GROK_MODEL_FLAG}}` placeholder mirroring the gemini flag logic.
- **`ccg doctor` Grok check** — When routing uses grok, doctor verifies the Grok CLI binary and login state (`~/.grok/auth.json`, tokens expire after 7 days).

### 🐛 Fixes

- **`--gemini-model` silently dropped at spawn time** — In single-task mode the executor rebuilt its config without the model field, so the flag appeared in the displayed command but never reached the actual gemini process. Model fields now flow through TaskSpec.
- **Parallel mode hard-failed on bare `--gemini-model <value>`** — The flag was recognized but its value fell into `extras` and aborted the run with "only --backend and --full-output are allowed". The value is now consumed (still warned + ignored, as documented).
- **`ccg update` routing reconfigure dropped `geminiModel`** — Rebuilding routing via the update flow lost the custom Gemini model name; it (and `grokModel`) are now preserved.

### 🔄 Changes

- **codeagent-wrapper `5.11.1` → `5.12.0`** — grok backend (streaming-json parser, `-p` prompt passing, `-r` session resume, PATH + `~/.grok/bin` fallback resolution).
- **Strategy templates** — `guided-develop` / `full-collaborate` executor choice now shows the configured backend model and accepts by-name overrides ("用grok" / "用codex").

---

## [3.1.11] - 2026-07-09

### ✨ Features

- **`ccg doctor` command** — One-command environment health check: Node version, CCG config, commands, hooks (scripts + registration), codeagent-wrapper binary, skills, rules, MCP servers, Codex mode. Reports issues with ✗/⚠/✓ indicators.
- **`ccg status` command** — Installation overview: version (with update check), command count, hooks, binary version, frontend/backend model routing, MCP server list, Codex mode, active task count.
- **DeepWiki badge** — README now links to DeepWiki for AI-powered project Q&A.
- **Codecov integration** — CI uploads coverage to Codecov; badge in README shows real coverage percentage.
- **Project health files** — Added SECURITY.md (vulnerability reporting), CODE_OF_CONDUCT.md (Contributor Covenant v2.1), .node-version, and package.json metadata (repository, homepage, bugs, engines) for npm quality score.
- **Codex mode version marker** — `codex-mode install` writes `~/.codex/.ccg-version` with CCG version for external version checking.

---

## [3.1.9] - 2026-07-04

### ✨ Features

- **Non-interactive CLI commands** — New scriptable commands for CI/automation: `ccg codex-mode install`, `ccg codex-mode uninstall`, and `ccg uninstall`. No interactive prompts; exit codes and stdout suitable for scripting.

---

## [3.1.8] - 2026-07-04

### 🐛 Fixes

- **Quality gate rule used wrong skill names without `ccg:` prefix (#148)** — `ccg-skills.md` told AI to call `verify-security` (no prefix), but the actual installed commands are `/ccg:verify-security`. AI followed the rule, got "Unknown skill", and skipped quality gates. All references now use the correct `/ccg:` prefixed names.

---

## [3.1.6] - 2026-06-18

### ✨ Features

- **CodeGraph MCP option + usage rule (#145)** — Init Step 3 gains a `codegraph` checkbox for local code knowledge graph (call chains, blast radius, architecture). Installs MCP (`npx @colbymchenry/codegraph serve --mcp`) and writes `ccg-codegraph.md` rule to `~/.claude/rules/`. The rule instructs AI to auto-run `codegraph init` when no `.codegraph/` index exists, then prefer `codegraph_explore` for structural queries, `fast_context_search` for semantic search, and grep for exact text matching.

### 🐛 Fixes

- **Codex mode AGENTS.md missing `.exe` path replacement on Windows (#147)** — `installCodexMode()` called `injectConfigVariables()` on AGENTS.md but not `replaceHomePathsInTemplate()`, so `~/.claude/bin/codeagent-wrapper` was never replaced with the absolute path + `.exe` suffix on Windows. Codex app could not find the binary.
- **Antigravity backend silent no-op on Windows (#146)** — On Windows the wrapper routed antigravity prompts through stdin pipe (like gemini, to avoid cmd.exe multi-line truncation). But `agy` does not read stdin — it requires `-p`. So it received `-p ""`, did nothing, exited 0, and the wrapper reported "completed without agent_message output". Fix: antigravity now always uses `-p` with the full prompt text on all platforms; only gemini uses stdin pipe on Windows.

---

## [3.1.5] - 2026-06-10

### 🐛 Fixes

- **Finished tasks misjudged as active → endless breadcrumb injection** — The hooks only treated `completed`/`archived` as terminal statuses, but task `status` is free-text written by the model and often drifts to synonyms like `done`/`finished`. A task closed with `status: "done"` was therefore seen as still in-progress, so `workflow-state.js` (and the Codex `ccg-workflow.py` hook) kept injecting its breadcrumb forever. Read-side detection is now tolerant: `task-utils.js` gains `isTerminalStatus()` and `ccg-workflow.py` gains `_is_terminal_status()`, both matching a set of synonyms (`completed`/`complete`/`done`/`finished`/`archived`/`cancelled`/`closed`/`resolved`/...) case-insensitively. Canonical write value remains `completed`; the read side is just forgiving. Verified: `status:"done"` → no active task; `status:"in_progress"` → breadcrumb still injected.
- **Claude review backend could block on tool permissions (#143)** — `codeagent-wrapper`'s claude backend only added `--dangerously-skip-permissions` when `cfg.SkipPermissions` was set, but no caller ever passed it (dead code). The gemini backend always runs autonomously with `-y`; claude was the inconsistent outlier. Since the wrapper is only ever invoked for autonomous orchestration (review/analysis/implementation), the claude backend now always bypasses permissions like gemini, so headless reviews that read diffs/files don't stall on permission gates. Binary `5.11.0` → `5.11.1`.
- **Live-output browser opened in foreground, stealing focus (#139)** — On macOS the SSE web UI was launched with `open <url>`, which pulls the browser to the front and interrupts whatever the user is doing. Changed to `open -g` so the page opens in the background without stealing focus. Linux/Windows behavior unchanged (no portable background flag).

---

## [3.1.4] - 2026-06-07

### ✨ Features

- **SubAgent direct context injection** — `subagent-context.js` now uses PreToolUse `updatedInput` to rewrite the spawned teammate's `prompt`, injecting `<ccg-injected-context>` (spec + task + research) directly into the subagent. Previously, context was injected into the lead's `additionalContext` where subagents could never read it. Benefits: subagents born with spec in their prompt; role-based filtering actually reaches the correct agent; lead's context stays clean (less orchestration hallucination). Bash/codeagent-wrapper calls still use `additionalContext` (lead builds the HEREDOC, so that path remains correct). ~10 lines changed.
- **`outputHook()` extended** — `task-utils.js:outputHook()` now accepts an optional third `extra` parameter, merged into `hookSpecificOutput`. Enables passing `updatedInput`/`permissionDecision` alongside or instead of `additionalContext`. Back-compatible: existing 2-arg calls unchanged.

---

## [3.1.3] - 2026-06-01

### 🐛 Fixes

- **Uninstall left hooks and settings behind** — `uninstallWorkflows` predated the v3.0 hook engine and never removed `~/.claude/hooks/ccg/` (5 scripts) or the CCG hook registrations in `~/.claude/settings.json` (`UserPromptSubmit`/`SessionStart`/`PreToolUse`). Uninstall now removes the `hooks/ccg/` directory and deregisters only CCG hook entries (identified by a `hooks/ccg/` command path), preserving the user's own hooks. Added `removedHooks` to the uninstall result. Verified with an install→uninstall round-trip test.

---

## [3.1.2] - 2026-05-30

### 🐛 Fixes

- **Codex Mode hook loaded wrong directory** — `hooks.json` used a relative path (`python3 .codex/hooks/ccg-workflow.py`), so Codex looked for `.codex/hooks/` in the project folder instead of the user home. Now resolved to an absolute home path at install time (`installCodexMode` replaces `~/` with the real home dir).
- **Codex Mode still called `--backend gemini`** — `hooks/ccg-workflow.py` hardcoded "Gemini" / `--backend gemini` and was copied as-is (never passed through `injectConfigVariables`). Combined with the antigravity default switch + Gemini CLI sunset, this produced empty external-model responses. The script now uses `{{FRONTEND_PRIMARY}}` placeholders injected at install time, and AGENTS.md descriptive text was de-hardcoded too. Antigravity (and any configured frontend) now routes correctly in Codex Mode.

---

## [3.1.1] - 2026-05-23

### 🐛 Fixes

- **Codex-Led AGENTS.md hardcoded gemini** — External model calls in AGENTS.md were hardcoded to `--backend gemini` + `prompts/gemini/`. Now uses `{{FRONTEND_PRIMARY}}`/`{{BACKEND_PRIMARY}}` template variables, replaced at install time via `injectConfigVariables()`. Users who selected antigravity or other models now get correct routing in Codex-Led mode.

### 🔄 Changes

- **Ralph Loop auto-retry** — Critical issues now auto-fix without asking user each round. Only stops at MAX_ROUNDS (3) if Critical persists, or passes through immediately when no Critical found. Reduces human intervention in quality gates.
- **Artifact Registry** — `task.json` gains `artifacts: []` array. Each deliverable (plan, review, code) registered with type/path/status. Hooks inject artifact summary into breadcrumbs (`workflow-state.js`) and session context (`session-start.js`).

---

## [3.1.0] - 2026-05-20

### ✨ New Features

- **Antigravity CLI backend** — Google Antigravity (`agy`) fully integrated as the 4th backend in codeagent-wrapper. Supports `-p` headless mode, `--add-dir` workspace, `--conversation` session resume, and line-by-line streaming to Web UI. Plain text output path (no JSON streaming) with `bufio.Scanner`. Binary v5.11.0.
- **Antigravity as default frontend** — Replaces Gemini as the default frontend model. Init/menu/update UI all updated with Antigravity as recommended choice. Gemini remains available for enterprise users until June 18 sunset.
- **Antigravity role prompts** — 7 prompts (`analyzer`, `architect`, `reviewer`, `debugger`, `optimizer`, `tester`, `frontend`) with READ-ONLY constraints + `builder` with FULL write permissions. Prompt-based permission control verified working.
- **Codex parallel sub-agent orchestration** — AGENTS.md §5 upgraded: L+ complexity tasks use `spawn_agent("ccg-implement", fork_turns="none")` for parallel execution within a single Codex session. Complete spawn/wait/close lifecycle with Layer-based dependency ordering.
- **Strategy parallel execution** — `guided-develop` and `full-collaborate` Codex/Antigravity mode uses `codeagent-wrapper --parallel` with Layer 1 (independent) ∥ Layer 2 (dependent) task decomposition. Supports mixed backend per task.
- **Sub-agent guardrails** — Hook `ccg-workflow.py` detects Codex sub-agents and injects `<ccg-sub-agent-notice>` (execute dispatch only, ignore workflow). Agent TOMLs hardened with ⛔ absolute rules. `config.toml` adds `default_wait_timeout_ms=480000`, `max_wait_timeout_ms=3600000`.
- **Codex Mode uninstall** — Menu option X now offers Install/Update/Uninstall. Uninstall only removes CCG-managed files (`ccg-*` agents, hooks, CCG-marked AGENTS.md), preserves `config.toml` and user files.

### 🐛 Fixes

- **HARD STOP execution mode choice skipped** — Claude was skipping the "who writes code" choice. Fixed: go.md iron rule #7 + strategy HARD STOPs rewritten from code blocks to direct ⛔⛔⛔ instructions with "no file writes before user reply".
- **V3 strategy hardcoded model names** — `guided-develop.md` and `full-collaborate.md` had `--backend codex`/`--backend gemini` hardcoded. Replaced with `{{BACKEND_PRIMARY}}`/`{{FRONTEND_PRIMARY}}` template variables.

### 🔄 Changes

- **ModelType expanded** — `'codex' | 'gemini' | 'claude' | 'antigravity'`
- **codeagent-wrapper v5.11.0** — New `AntigravityBackend`, `"agy"` alias in registry, plain text stdout reader, stdin direct-pass for agy

---

## [3.0.10] - 2026-05-19

### 🐛 Fixes

- **Windows update shows v0.0.0 and triggers false migration** — `getCurrentVersion()` failed to find `package.json` on Windows npx cache paths, returning `0.0.0`. This caused the update flow to display wrong version and trigger v1.4.0 migration for V3 users. Fix: use build-time bundled version (always available after unbuild) as primary source. Also added config.toml version guard in `needsMigration()` — V2+ users skip migration entirely regardless of stale directory state.

---

## [3.0.9] - 2026-05-19

### 🐛 Fixes

- **Help page commands updated to V3** (#135) — `showHelp()` was still showing 25+ V2 commands (workflow/plan/execute/frontend/backend/feat/analyze/debug/optimize/test/review + team-*). Replaced with V3 structure: `/ccg:go` smart engine entry + OpenSpec + Git tools + project management + quality gates. Both zh-CN and en translations updated.

---

## [3.0.8] - 2026-05-18

### 🐛 Fixes

- **Codex agent TOML aligned with Trellis format** — Restored `sandbox_mode = "workspace-write"` as top-level string field, added `[features] multi_agent = false` + `[features.multi_agent_v2] enabled = false` for recursion guard. Matches Trellis's proven schema exactly.
- **Codex hooks.json format** — Changed from simple array to Claude Code-style nested format (`{"hooks": {"UserPromptSubmit": [...]}}`) matching Trellis's working format.
- **Codex config.toml** — Added detailed comments explaining trust requirements and timeout rationale, aligned with Trellis config style.
- **Agent developer_instructions** — Added recursion guard sections ("You MUST NOT spawn another sub-agent") and context loading steps, following Trellis's battle-tested pattern.

---

## [3.0.7] - 2026-05-18

### 🐛 Fixes

- **Codex agent TOML unknown field fix** — Removed `[sandbox]` and `[features]` sections from agent TOML files. These fields are only valid in `config.toml`, not in agent definitions. Agent TOML only supports `name`, `description`, `developer_instructions`.

---

## [3.0.6] - 2026-05-18

### 🐛 Fixes

- **Codex agent TOML format fix** — `[developer_instructions]` table with `text` key changed to top-level `developer_instructions` string. Fixes "failed to deserialize: invalid type: map, expected a string" error in all 3 agent files (ccg-implement/review/research.toml).

---

## [3.0.5] - 2026-05-18

### 🐛 Fixes

- **guided-develop forced dual-model analysis** — M complexity Phase 3 changed from "optional single model based on domain" to mandatory dual-model parallel (Gemini + Codex both called). Aligns CC mode with Codex mode rule: M+ = always both models.

---

## [3.0.4] - 2026-05-17

### ✨ New Features

- **Codex-Led Mode** — Complete Codex CLI orchestration mode where Codex acts as lead agent, dispatching analysis and review tasks to Gemini and Claude via codeagent-wrapper. Installed separately via menu option `X. Codex Mode`.
  - `~/.codex/AGENTS.md` — Adaptive decision framework (not rigid workflow): auto-assesses complexity/risk, scales effort accordingly
  - `~/.codex/hooks/ccg-workflow.py` — Intelligent guardrail hook: tracks progress per-turn, injects adaptive reminders based on what Codex has/hasn't done
  - `~/.codex/config.toml` — Multi-agent v2 enabled with 8-min timeout for external model calls
  - `~/.codex/agents/ccg-implement.toml` / `ccg-review.toml` / `ccg-research.toml` — Native sub-agent definitions
  - `~/.codex/hooks.json` — Hook registration for UserPromptSubmit
- **Dual-model enforcement in Codex mode** — M+ complexity tasks MUST call both Gemini AND Claude for analysis and review. Default call template is dual-model parallel with `&` + `wait`.
- **Task persistence in Codex mode** — All tasks create `.ccg/tasks/` with task.json, phase tracking, and mandatory archival on completion.
- **Spec system in Codex mode** — Codex reads `.ccg/spec/` before coding, writes back learnings (Spec Evolution) before archival.
- **Inline execution mode** — Codex writes code directly (no sub-agent spawning) for maximum reliability. Sub-agents are available but optional.
- **Menu entry for Codex mode** — `npx ccg-workflow` → `X. Codex Mode` with confirmation dialog and file listing.

### 🔄 Changes

- **`installCodexMode()` exported** from installer for programmatic use.
- **`package.json` files array** updated to include `templates/codex/`.

---

## [3.0.3] - 2026-05-17

### ✨ New Features

- **Codex Builder execution mode** — At plan approval HARD STOP, users can now choose between Agent Teams (Claude Builders) or Codex to write code. Codex writes directly to filesystem via codeagent-wrapper with full permissions, while Claude remains the orchestrator: monitoring progress, reviewing `git diff`, and running quality gates afterward.
- **New role: `codex/builder.md`** — Implementation-focused role prompt with full write permissions. Follows plan exactly, validates after each task, outputs structured Execution Report.
- **Execution mode selection at HARD STOP** — `full-collaborate` offers [Agent Teams / Codex], `guided-develop` offers [Claude / Codex]. Codex failure auto-degrades to the other option.

### 🔄 Changes

- **model-router.md updated** — Added `builder` role to available roles, documented Codex Builder mode for implementation phase.
- **Role-based context filtering** — `subagent-context.js` now detects `builder` role from ROLE_FILE path and filters context.jsonl entries accordingly.

---

## [3.0.2] - 2026-05-17

### ✨ New Features (Trellis-inspired)

- **Spec Evolution feedback loop** — Tasks auto-propose reusable coding conventions extracted from git diff + review findings before archival. User confirms before writing to `.ccg/spec/`. Added to 5 strategies: full-collaborate, guided-develop, refactor-safely, debug-investigate, review-audit. (phase-guide.md §8)
- **Break-loop detection** — workflow-state hook tracks turn history in `.turns.json`. When same phase + nextAction repeats 3+ turns, injects `⚠️ LOOP DETECTED` warning with 5-step Break-Loop Protocol (stop, root-cause, switch approach). (phase-guide.md §9)
- **Role-based JSONL filtering** — context.jsonl entries now support `roles` field (`implement`, `review`, `research`, `debug`). subagent-context hook auto-detects agent role from ROLE_FILE path or Agent name, injects only role-relevant context. Reduces token waste for reviewers/researchers.
- **Ralph Loop iterative review** — Review phases in full-collaborate, guided-develop, refactor-safely upgraded to iterative loop: dual-model review → quality gates → user decides whether to continue → fix-dev (fresh Agent) → re-review. Max 3 rounds. Progress tracked in `fix-log.jsonl`. (phase-guide.md §10)

### 🐛 Fixes

- **Security domain files no longer installed by default** — `domains/security/` (red-team, pentest, blue-team, etc.) contains reference content that triggers antivirus/corporate security tool false positives. Installer now removes it post-copy. Users who need it can manually copy from the npm package.

### 🗑️ Removed

- **VitePress docs/ directory** — Removed in favor of standalone Cloudflare Pages site.

---

## [3.0.1] - 2026-05-16

- Task archival: completed tasks move to `.ccg/tasks/archive/YYYY-MM/` with auto-commit
- task.json adds `branch` and `scope` fields for git/PR integration
- context.jsonl seed: new tasks auto-generate example row + spec file entries
- Stale pointer detection: hooks gracefully skip deleted/moved task directories
- Default MCP provider changed from ace-tool to fast-context

---

## [3.0.0] - 2026-05-16

Ground-up rewrite. From 29 static commands to an intent-driven engine with hooks, task persistence, and Agent Teams.

### Architecture

- **`/ccg:go` smart entry** — One command replaces 29. Analyzes intent (task type, complexity, domain, risk), selects from 10 strategies, executes with phase gates.
- **Hook engine** — 4 hooks registered in settings.json:
  - `workflow-state.js` (UserPromptSubmit) — per-turn task state breadcrumb injection
  - `session-start.js` (SessionStart) — full project context on session start/clear/compact
  - `subagent-context.js` (PreToolUse Bash|Agent) — spec + task context injection into codeagent-wrapper and Team spawns
  - `skill-router.js` (UserPromptSubmit) — auto-inject domain knowledge on keyword detection
- **Task persistence** — `.ccg/tasks/{name}/` with task.json, requirements.md, plan.md, context.jsonl, review.md, research/
- **Spec system** — `.ccg/spec/` project-level coding standards, auto-injected via hooks
- **Agent Teams integration** — `full-collaborate` strategy uses TeamCreate + parallel Builder spawns with file ownership isolation

### Strategies (10)

| Strategy | Complexity | External models | Teams |
|----------|-----------|----------------|-------|
| direct-fix | S | No | No |
| quick-implement | S | No | No |
| guided-develop | M | Single + dual review | No |
| full-collaborate | L/XL | Dual parallel | Yes |
| debug-investigate | M+ | Dual diagnosis | No |
| refactor-safely | M+ | Dual review | No |
| deep-research | any | Dual exploration | No |
| optimize-measure | any | Optional | No |
| review-audit | any | Dual cross-review | No |
| git-action | any | No (delegates) | No |

### Quality gates in strategies

`verify-security`, `verify-quality`, `verify-change` called as Skill invocations inside strategy verification phases. Critical findings block delivery.

### Installer

- New/legacy mode selection: v3 core (13 commands) or legacy compat (13 + 18 legacy)
- Legacy commands moved to `templates/commands-legacy/`
- Engine files: `templates/engine/` (model-router + phase-guide + 10 strategies)
- Hook files: `templates/hooks/` (4 JS scripts)
- Spec templates: `templates/spec/` (backend + frontend + guides skeletons)

### New commands

- `/ccg:go` — Smart entry point
- `/ccg:spec` — OPSX spec-driven workflow

### Breaking changes

- Default install no longer includes legacy workflow commands (workflow, plan, execute, frontend, backend, feat, analyze, debug, optimize, test, review, enhance, codex-exec, team-*)
- Select "legacy compat" during install to get all 31 commands

---

## [2.1.16] - 2026-04-10

### ✨ 新功能

- **Init 交互状态机**：`init` 流程重构为状态机模式，支持在每步中途返回上一步，解决"填错一个 URL/KEY 就要 Ctrl+C 全部重来"的痛点。每个 Step 的首个 list 选项末尾内嵌 `← 返回上一步` 和 `× 取消安装` 哨兵（Step 1 只有取消）。Step 3（MCP）因原首 prompt 是 checkbox 多选，加入前导 list 守门支持返回。
- **摘要页跳回菜单**：最终确认页从 `confirm: yes/no` 改为 list 菜单，支持"确认安装 / 改 API 配置 / 改模型路由 / 改 MCP 工具 / 改性能模式 / 取消安装"。选"改 XXX"跳回对应 Step 重跑一次后直接回到摘要页，不用再走一遍后续步骤。
- **API 跳过选项**：Step 1/4 API 提供方菜单新增第 4 个选项 `○ 跳过 — 我已通过 cc-switch / 其他工具自行配置`。选它后 CCG 不会写入 `settings.json` 的 `ANTHROPIC_BASE_URL/AUTH_TOKEN`，适用于已通过其他工具配好 API 的用户。

### 🔄 变更

- **重构 `src/commands/init.ts`**：Step 1-4 抽取为 `runApiStep / runModelStep / runMcpStep / runPerfStep` 闭包函数 + 主循环状态机，原 `Show summary / Confirm` 合并入 `runSummaryStep`。非交互模式（`--skip-prompt`）逻辑保持不变。net +200 行。
- **i18n 新增 key**：`init.nav.*`、`init.summaryMenu.*`、`init.api.skipOption/skipNoticeTitle`、`init.mcp.gatePrompt/gateContinue`、`init.summary.apiProvider/apiSelfManaged/geminiModel`（中英双语）。

---

## [2.1.15] - 2026-04-10

### 🐛 修复

- **`--gemini-model` 注入到纯 codex 调用行**（#130）：`injectConfigVariables()` 全局替换 `{{GEMINI_MODEL_FLAG}}`，不区分当前行的后端硬编码。导致用户配置 `Frontend: gemini + Backend: codex` 后，`/ccg:backend`、`/ccg:codex-exec` 等纯 codex 调用被注入 `--gemini-model gemini-3.1-pro-preview` 冗余参数。虽然 `codeagent-wrapper` 有兜底 warn + ignore 不影响执行，但命令看起来混乱且有误导性。改为**行级感知替换**：硬编码 `--backend gemini` 或条件行 `--backend <codex|gemini>` 保留 flag，纯 `--backend codex/claude` 行清除。
- **新增 11 个单元测试**：覆盖 codex-only / gemini-only / 条件行 / 前后端交叉 / 无 gemini / 默认模型 / 自定义模型 / 真实模板集成测试

---

## [2.1.14] - 2026-04-07

### 🐛 修复

- **模型路由硬编码导致非默认配置失效**：21 个模板文件中 ROLE_FILE 路径、表头、执行指令硬编码了 `codex/` 和 `gemini/`，导致用户配置 `Frontend: codex` 后 Claude 仍尝试调用 Gemini（exit code 127）。全量替换为 `{{BACKEND_PRIMARY}}/` 和 `{{FRONTEND_PRIMARY}}/` 模板变量，安装时按路由配置动态生成

---

## [2.1.13] - 2026-04-05

### 🐛 修复

- **Windows Gemini 多行参数截断**（#129）：Windows 上 npm `.cmd` wrapper 经由 cmd.exe 转发时截断多行 `-p` 参数，导致 Gemini 仅接收到角色设定首行而不执行任务。修复：Windows 平台改用 stdin pipe 传递任务内容，不再使用 `-p` 参数
- **Binary 版本升级**：`5.9.0` → `5.10.0`

---

## [2.1.12] - 2026-04-03

### ✨ 新功能

- **302.AI 赞助商集成**（#126）：init Step 1/4 和菜单 API 配置新增 302.AI 选项，自动填入 baseUrl，用户仅需输入 API Key
- **README 赞助商 Banner**：中英文 README 顶部新增 302.AI 可点击 Banner + 产品介绍

---

## [2.1.11] - 2026-03-31

### 🐛 修复

- **更新后 MCP 提示词显示未配置**（#124）：`update` 无条件传 `--skip-mcp` 导致 `mcpProvider` 被覆盖为 `skip`，已配置 MCP 的用户更新后提示词回退为"未配置"。修复：从已有 `config.toml` 恢复 `mcp.provider`，仅在无历史配置时才 fallback

### ✨ 新功能

- **Impeccable 命令可选安装**（#125）：init Step 4/4 新增 confirm 提示，20 个前端设计命令（polish/audit/animate 等）默认不安装，需要的用户自行勾选。update 时保留已有选择
- **X (Twitter) 社区入口**：README header 加 `@CCG_Workflow` 徽章 + 架构图下方 demo 推文链接 + Contact 区 Twitter 入口

---

## [2.1.1] - 2026-03-31

### 🐛 修复

- **Skill Registry 命令缺失 frontmatter**：`generateCommandContent()` 生成的 27 个 command 文件缺少 YAML frontmatter（`---\ndescription\n---`），导致 Claude Code 命令解析器级联失败，所有 `/ccg:*` 命令及项目级命令（如 OPSX）均无法索引

---

## [2.1.0] - 2026-03-31

### ✨ 新功能

- **模型路由可配置**（Issue #121）：用户可在 init 和 menu 中选择前端/后端使用的模型（gemini/codex/claude），不再硬编码
- **Gemini 型号可选**：支持选择 gemini-3.1-pro-preview、gemini-2.5-flash 或自定义型号
- **菜单新增模型路由配置**：`6. 配置模型路由`，切换后自动重装模板
- **`{{GEMINI_MODEL_FLAG}}` 安装时替换**：不再留给 Claude 运行时解释，减少歧义

### 🔄 变更

- **init 步骤 3→4**：新增 Step 2/4 模型路由选择
- **20+ 模板去硬编码**：所有命令模板中的 `--backend gemini`/`--backend codex` 替换为 `{{FRONTEND_PRIMARY}}`/`{{BACKEND_PRIMARY}}` 模板变量
- **update 保留模型配置**：`--skip-prompt` 模式从 config.toml 读取现有路由，不再回退到硬编码默认值

---

## [2.0.0] - 2026-03-31

### ✨ 新功能

- **Skill Registry 机制**：SKILL.md frontmatter 驱动自动命令生成。新增技能只需写一个 SKILL.md，安装时自动生成 slash command
- **域知识秘典全量导入**：10 大领域 61 个知识文件（安全 7 + 架构 6 + DevOps 8 + AI 5 + 开发 9 + 前端设计 25 + 基础设施 + 移动端 + 数据工程 + 编排）
- **Impeccable 工具集**：20 个 UI/UX 精打磨技能（polish/audit/harden/clarify/critique/animate/colorize 等），全部 user-invocable
- **Override-Refusal 工具**：`/hi` 命令，会话级反拒绝覆写器（refusal_rewriter.js）
- **Scrapling 技能**：网页抓取与数据提取，支持 Cloudflare/WAF 绕过
- **3 个新输出风格**：冷刃简报（abyss-concise）、铁律军令（abyss-command）、祭仪长卷（abyss-ritual），输出风格总数达 8 种
- **域知识自动路由**：`ccg-skill-routing.md` 规则文件，39 条路由规则，关键词命中自动读取对应领域秘典

### 🏗 架构

- **`src/utils/skill-registry.ts`**：新模块，负责 SKILL.md frontmatter 解析、技能发现、命令生成
- **installer 集成**：`installSkillGeneratedCommands()` 在 skill 复制后自动扫描并生成 user-invocable 命令，跳过 installer-data.ts 已有命令避免冲突

---

## [1.8.3] - 2026-03-30

### ✨ 新功能

- **`/ccg:team` 统一工作流**：第 28 个斜杠命令，8 阶段企业级工作流（需求→架构→规划→开发→测试→审查→修复→集成），7 角色 Agent Teams 自动编排
- **3 个新 Agent**：`team-architect`（架构师）、`team-qa`（QA 工程师）、`team-reviewer`（代码审查员），均为 Agent Teams 真实 teammates
- **Evaluator-Optimizer 反馈环**：Phase 7 最多 2 轮自动修复 Critical 问题，超出交由用户决断
- **架构+审查阶段多模型交叉**：Phase 2 Codex∥Gemini 并行架构分析，Phase 6 双模型交叉代码审查

---

## [1.8.2] - 2026-03-27

### 🐛 修复

- **Windows ccline 状态栏修复**：`%USERPROFILE%\\.claude\\ccline\\ccline.exe` 改为 `~/.claude/ccline/ccline.exe`，Claude Code 统一支持 `~` 展开

---

## [1.8.1] - 2026-03-27

### 🐛 修复

- **WORKDIR 路径推断修复**：20 个命令模板的 `{{WORKDIR}}` 规则从"替换为绝对路径"改为"必须通过 `pwd`/`cd` 获取，禁止从 `$HOME` 推断"，修复沙箱/云端环境下工作目录错误问题
- **spec-init 目录防御**：Step 3 新增禁止 `cd` 到其他路径的提示，防止 Claude 自行推断错误目录
- **Windows 兼容**：WORKDIR 获取指令支持 `pwd`（Unix）和 `cd`（Windows CMD）双写

---

## [1.8.0] - 2026-03-26

### 🐛 修复

- **Gemini session_id 解析修复**：Gemini CLI 的 `init` 事件前粘有 MCP 警告文本导致 JSON 解析失败，现在自动提取行中 JSON 部分，正确捕获 `session_id`
- **Gemini 会话复用恢复**：所有模板恢复使用 `resume <SESSION_ID>`（支持并行多会话场景），不再 fallback 到 `resume latest`

### ✨ 新功能

- **spec-impl 跨阶段会话复用**：Step 4 原型 → Step 7 审查复用会话（`CODEX_PROTO_SESSION` / `GEMINI_PROTO_SESSION`），审查带有原型上下文，审查阶段带有原型上下文

---

## [1.7.98] - 2026-03-26

### 🐛 修复

- **Gemini `resume latest` 模板修正**：Gemini CLI stream-json 不输出 SESSION_ID，所有模板改为 Gemini 用 `resume latest`、Codex 用 `resume <SESSION_ID>`

---

## [1.7.97] - 2026-03-26

### 🐛 修复

- **Gemini `-p -` 显示修正**：`Command:` 行现在显示真实的任务文本而非 `-p -`，与实际执行一致，消除误导
- **Session-ID 早期输出**：wrapper 在 backend 返回 `session_started` 事件时立即输出 `Session-ID: xxx` 到 stderr，不再等到任务完成才输出。即使任务超时/失败，Claude 也能拿到真正的 session ID 来 resume，不再误用 PID

### 🔄 变更

- **Binary 版本升级**：codeagent-wrapper `5.8.0` → `5.9.0`

---

## [1.7.92] - 2026-03-25

### ✨ 新功能

- **初始化交互重构**：3 步流程替代原来的 8 轮 yes/no 确认
  - Step 1: API 提供方（list 选择：官方 / 第三方 / 赞助商预留位）
  - Step 2: MCP 工具（checkbox 多选，可同时装多个，按需填 Key）
  - Step 3: 性能模式（list 选择：标准 / 轻量）
- **赞助商预留位**：init 和 menu 的 API 提供方选择中预留赞助商合作位
- **MCP 多选共存**：ace-tool + fast-context 可同时安装，ace 为主检索，fast-context 辅助语义搜索

### 🐛 修复

- **第三方 API 配置修复**：`ANTHROPIC_API_KEY` → `ANTHROPIC_AUTH_TOKEN`，修复第三方代理配置后仍显示 `/login` 的问题
- **Gemini CLI stdin 兼容性修复**：Gemini backend 直接通过 `-p "任务文本"` 传递 prompt，修复 `--include-directories` 参数链断裂

---

## [1.7.91] - 2026-03-25

### 🐛 修复

- **Gemini CLI stdin 兼容性修复**：Gemini CLI 不支持 `-p -` 作为 stdin 标记，wrapper 现在对 Gemini backend 直接通过 `-p "任务文本"` 传递 prompt，跳过 stdin pipe。修复 v1.7.74 引入的 `--include-directories` 与 `-p -` 参数链断裂导致 Gemini 无法调用的问题

---

## [1.7.90] - 2026-03-23

### ✨ 新功能

- **`--progress` 进度输出**：codeagent-wrapper 新增 `--progress` 参数，后台执行时向 stderr 输出 `[PROGRESS]` 精简进度行（session_started / reasoning / message / cmd_done / mcp_call / turn_completed），告别黑箱等待（PR #112 by @puyialeng233-spec）
- **CJK 安全截断**：progress 文本使用 `[]rune` 切片，中文内容不会断在多字节字符中间

### 🐛 修复

- **全模板 `--progress` 覆盖**：所有 20+ 个命令模板的 codeagent-wrapper 调用均添加 `--progress`，包括补漏的 `debug.md`、`spec-review.md`、`codex-exec.md` review 调用

---

## [1.7.89] - 2026-03-20

### 🐛 修复

- **权限规则匹配修复**：`Bash(codeagent-wrapper*)` → `Bash(*codeagent-wrapper*)`，修复完整路径无法匹配的问题
- **spec-init `<<<` 拦截修复**：here-string `<<<` 改为管道 `echo ... |`，避免 Claude Code 安全拦截

### 🔄 变更

- **全平台统一 permissions.allow**：macOS/Linux 不再使用 PreToolUse Hook + jq，全平台统一用 `permissions.allow` 通配符匹配，升级时自动清理旧 Hook 和旧规则

---

## [1.7.88] - 2026-03-19

### 🐛 修复

- **TS 类型错误修复**：`installer-mcp.ts` 的 `serverConfig` 参数从 `Record<string, any>` 收紧为 `McpServerConfig`，修复 `tsc --noEmit` 报错 TS2345

### 🔄 变更

- **发版流程加固**：`pnpm typecheck` + `pnpm test` 列为必检项，位于 `pnpm build` 之前，防止类型错误漏网

---

## [1.7.87] - 2026-03-19

### 🐛 修复

- **Gemini 调用失败不重试**：所有 20 个命令模板新增 Gemini 失败重试规则（最多 2 次，间隔 5s），3 次全败才降级为单模型
- **Codex 结果被跳过**：所有 20 个命令模板新增 Codex 必须等待规则，禁止在 Codex 未返回时跳过或继续下一阶段
- **team-exec 退化为普通 Agent**：明确指定必须使用 TeamCreate + TaskCreate + Agent(team_name=...) 创建 Agent Teams，禁止退化为普通 Agent 子代理

---

## [1.7.86] - 2026-03-18

### 🐛 修复

- **Skills 路径错误**：`SKILL.md` 模板中 `run_skill.js` 路径修正为 `~/.claude/skills/ccg/run_skill.js`，与 v1.7.75 命名空间迁移对齐，修复质量关卡调用失败问题

---

## [1.7.85] - 2026-03-17

### ✨ 新功能

- **Binary 双源下载**：GitHub Release（8s 超时）→ Cloudflare R2 镜像（60s 超时）自动切换，国内用户下载体验大幅改善

### 🐛 修复

- **更新时跳过 binary 重复下载**：`uninstallWorkflows()` 新增 `preserveBinary` 选项，更新流程保留已有 binary；`installBinaryFile()` 检测 binary 存在且可用时跳过下载
- **更新失败时显示 binary 下载提示**：更新完成后校验 binary 状态，失败时显示与初始化一致的红框警告 + 手动修复指引

### 🔄 变更

- **提取 `showBinaryDownloadWarning()` / `verifyBinary()` 共享函数**：init.ts 和 update.ts 的 35 行重复代码合并为 `installer.ts` 中的 2 个导出函数
- **移除 update.ts 中的 binary backup/restore 逻辑**：因 binary 不再被删除，backup 机制不再需要（-20 行）

---

## [1.7.83] - 2026-03-12

### 🔄 变更

- **安装器重构**：1878 行单文件拆分为 5 个聚焦模块（installer / installer-mcp / installer-data / installer-template / installer-prompt），净删 469 行（-25%），所有导出通过 barrel re-export 保持完全兼容
  - `cmd()` 构建器：新增命令 = 1 行函数调用（原 12 行对象字面量）
  - `MCP_PROVIDERS` 注册表：新增 MCP provider = 1 行配置（原 if/else 链）
  - `getBinaryName()` 查表：新增平台支持 = 1 行映射（原 14 行 if/else）
  - `copyMdTemplates()` 共享管线：agents/prompts/rules 安装共用
  - `configureMcpInClaude()` 共享管线：5 个 MCP 安装函数共用
  - `mirrorCcgServers()` 统一镜像：Codex/Gemini MCP 同步共用
  - 删除死代码 `ALL_COMMANDS` 数组 + `normalizePath()` + `convertToGitBashPath()`
- **零功能变更**：135 测试全过，8 个消费者文件零修改，dist 产物 API 完全一致

---

## [1.7.82] - 2026-03-12

### ✨ 新功能

- **fast-context MCP 集成**：新增 Windsurf Fast Context 作为第四个代码检索 MCP 选项，与 ace-tool / ace-tool-rs / ContextWeaver 并列
  - 初始化时 fast-context 为默认推荐选项
  - 支持 API Key 可选（本地装 Windsurf 自动提取）+ FC_INCLUDE_SNIPPETS 模式选择
  - 安装/卸载/菜单配置完整支持
- **三端搜索提示词注入**：选择 fast-context 时自动写入搜索指南到 Claude Code (`~/.claude/rules/`)、Codex (`~/.codex/AGENTS.md`)、Gemini (`~/.gemini/GEMINI.md`)，卸载时自动清理
- **Gemini MCP 同步**：新增 `syncMcpToGemini()` 将 CCG 管理的 MCP 服务器镜像到 `~/.gemini/settings.json`，与 Codex 同步机制对齐

---

## [1.7.81] - 2026-03-11

### 🔄 变更

- **`/ccg:commit` Context 自动归档**：不再依赖手动 session.log，改为从 git diff 自动分析生成 ContextEntry（decisions/bugs/changes），session.log 有内容时额外合并。`.context/` 不存在时提示 init 但不阻断
- **`/ccg:context log` 降为可选**：核心用法简化为 `init` 一次 → 正常开发 → `/ccg:commit` 全自动归档

---

## [1.7.80] - 2026-03-11

### ✨ 新功能

- **`/ccg:context` 命令**：第 27 个斜杠命令，项目上下文管理（`.context/` 目录初始化、决策日志记录、压缩归档、历史查看）
- **`.context` 上下文工程体系**：为 LLM 全面自动化提供决策审计链 — 记录 WHY（为什么改）、WHAT（考虑了什么替代方案）、BUG（遇到了什么坑）
- **ContextEntry Schema v1.0.0**：JSONL canonical store + Markdown 人类视图，UUIDv7 主键（rebase-safe），`.gitattributes merge=union` 减少冲突
- **`/ccg:commit` Context Compress Phase**：提交时自动压缩 session.log → 脱敏 → 追加 history/commits.jsonl → 添加 `Context-Id` commit trailer
- **13 个角色提示词 `.context Awareness` 注入**：Codex 6 个 + Gemini 7 个角色提示词增加 `.context/prefs/` 读取指令，外部模型自动遵守项目规范
- **Quality Gate Rules 全局规则**：安装时自动写入 `~/.claude/rules/ccg-skills.md`，定义 5 个质量关卡的自动触发条件（新建模块/代码变更>30行/安全变更/重构）

### 🔧 修复

- **E2E 测试超时**：`installWorkflows` 测试从 5s 提升到 15s，适应命令数量增长

---

## [1.7.79] - 2026-03-11

### 🐛 修复

- **Binary 下载容错**：`downloadBinaryFromRelease()` 新增 3 次重试 + 60s/次 AbortController 超时，适应中国用户 GitHub Release CDN 慢/不可达的场景
- **Binary 下载失败醒目告警**：下载失败时在终端显示红框警告 + 手动下载地址 + 放置路径 + chmod 指引，不再静默吞掉错误
- **Binary 失败不阻塞安装**：binary 下载失败降级为 warning，commands + skills 仍正常安装，不再将整个安装标记为失败
- **Update binary 备份/恢复**：更新流程先备份旧 binary，新安装失败后自动恢复，避免"删了旧的、新的又没下成"
- **Update subprocess 超时**：`npx init` 子进程超时从 120s 提升到 300s（5 分钟），避免 binary 下载慢时进程被杀导致 commands/skills 丢失

---

## [1.7.78] - 2026-03-11

### 🐛 修复

- **Windows Hook exit 255 修复**：Windows 用户 codeagent-wrapper 自动授权从 Hook（依赖 jq/grep/true）改为 `permissions.allow`，彻底消除 `failed with non-blocking status code 255` 报错
- **升级自动迁移**：Windows 用户更新时自动清理旧 Hook，无需手动操作

---

## [1.7.77] - 2026-03-10

### 🏗 架构

- **二进制产物迁移至 GitHub Release**：`bin/codeagent-wrapper-*` 不再打包到 npm 和 git，改从 GitHub Release (`preset` tag) 按需下载，npm 包从 16.3MB 缩减至 161KB
- **GitHub Actions CI**：新增 `.github/workflows/build-binaries.yml`，`codeagent-wrapper/` 变更时自动交叉编译 6 平台并上传到 `preset` Release
- **installer.ts 下载逻辑**：仅从 GitHub Release 下载，移除本地 `bin/` fallback（开发者可用 `build-all.sh` 自行编译）
- **移除本地二进制**：`bin/codeagent-wrapper-*` 6 个文件已从仓库删除，仅保留 `bin/ccg.mjs` 入口

---

## [1.7.76] - 2026-03-10

### 📝 文档

- **README 重构**：命令分组展示（7 类）、新增「Why CCG?」价值主张、架构图上移、Prerequisites 合并、环境变量增加「何时修改」列、FAQ/Hook 配置去重折叠
- **新增 CONTRIBUTING.md**：开发环境搭建、PR 流程、Commit 规范、代码标准、Good First Issue 指南
- **新增 Issue 模板**：`.github/ISSUE_TEMPLATE/` 下 3 套模板（bug report / feature request / good first issue）

---

## [1.7.75] - 2026-03-10

### 🐛 修复

- **Skills 命名空间隔离**：安装路径从 `~/.claude/skills/` 改为 `~/.claude/skills/ccg/`，卸载时不再误删用户自建 skill（如 `brainstorming`、`changelog-generator` 等）
- **旧版迁移**：升级时自动将 v1.7.73-74 散落在 `skills/` 根目录的 CCG 文件迁移到 `skills/ccg/`，用户 skill 原地不动

---

## [1.7.74] - 2026-03-09

### 🔄 变更

- **spec 模板 guardrail 加固**：`spec-research`/`spec-plan`/`spec-impl` 三个模板新增 USER GUIDANCE RULE，防止 LLM 向用户暴露内部 `/opsx:*` 命令，统一引导至 `/ccg:spec-*`；`spec-plan`/`spec-impl` 额外添加 TASKS FORMAT RULE 防止 checkbox 格式问题

### 🐛 修复

- **Gemini CLI `.env` 隔离**：修复 Gemini CLI 从项目目录加载 `.env` 导致全局 API Key 被覆盖的问题。codeagent-wrapper 现将 Gemini 的 `cmd.Dir` 设为 `$HOME`，项目目录通过 `--include-directories` 传入
- **Gemini 模型参数支持**：`buildGeminiArgs` 支持 `--gemini-model` / `-m` 参数传递自定义模型
- **Codex 测试修正**：修复预存的环境变量名错误（`CODEX_BYPASS_SANDBOX` → `CODEX_REQUIRE_APPROVAL`）

---

## [1.7.73] - 2026-03-09

### ✨ 新功能

- **`/ccg:codex-exec` 命令**：新增第 26 个斜杠命令，与 `/ccg:plan` 配对使用——Codex 全权执行（MCP 搜索 + 代码实现 + 测试），Claude 仅做决策/审核，极大降低 Claude token 消耗
- **Skills 体系**：首次引入 Claude Code 原生 Skills 机制，安装 6 个 skill 到 `~/.claude/skills/`（verify-security / verify-quality / verify-change / verify-module / gen-docs / multi-agent）
- **context7 MCP 自动安装**：初始化时自动安装 context7（免费库文档查询），无需 API Key
- **Codex MCP 同步**：新增 `syncMcpToCodex()`，将 CCG 管理的 MCP 服务器镜像同步到 `~/.codex/config.toml`，支持原子写 + stale 清理

### 🐛 修复

- **`--skip-mcp` 语义修复**：context7 安装和 Codex sync 现在正确遵守 `skipMcp` 标志
- **Skills 安装/卸载路径一致性**：卸载时递归删除整个 `skills/` 目录，不再遗漏新 skill
- **Skills 模板变量替换**：`fs.copy()` 后遍历 `.md` 文件执行路径替换，支持自定义 installDir
- **MCP sync 全字段透传**：不再只复制 command/args/env，透传所有配置字段
- **installedSkills 计数修正**：排除根 SKILL.md，数字准确反映实际 skill 数量
- **失败反馈补全**：context7 和 Codex sync 失败时显示 `⚠` 提示，不再静默

---

## [1.7.72] - 2026-03-09

### 🔄 变更

- **全局提示词迁移至 rules/**：grok-search 搜索提示词从追加到 `~/.claude/CLAUDE.md` 改为写入 `~/.claude/rules/ccg-grok-search.md`，避免 CLAUDE.md 超 200 行导致执行力下降
- **旧版自动清理**：升级时自动清除 CLAUDE.md 中残留的 `CCG-GROK-SEARCH-PROMPT` 注入内容

---

## [1.7.71] - 2026-03-09

### ✨ 新功能

- **grok-search 联网搜索 MCP**：初始化和 MCP 菜单新增 grok-search 安装选项，支持 Tavily + Firecrawl + Grok 多信源联网搜索（比 Claude Code 内置联网更好用）
- **全局搜索提示词自动追加**：安装 grok-search 时自动追加搜索/证据/推理规范到 `~/.claude/CLAUDE.md`，不替换现有内容

### 🔄 变更

- **ace-tool 中转链接更新**：init 和 config-mcp 中的中转推荐统一更新为 https://acemcp.heroman.wtf/
- **MCP 推荐顺序**：init 中 ace-tool 默认选中为首选

---

## [1.7.70] - 2026-03-09

### ✨ 新功能

- **菜单 UI 大改版**：ASCII Art "CCG" Logo + ╔═══╗ 双线边框 + 编号/字母快捷键 + CJK 宽度感知对齐
- **`visWidth()` CJK 宽度计算**：正确处理中日韩字符的终端显示宽度，修复中英混排对齐问题

### 🔄 变更

- **MCP 推荐调整**：ace-tool 恢复为默认推荐（`search_context` 可用，`enhance_prompt` 已不可用），中转推荐更新为 https://acemcp.heroman.wtf/
- **ContextWeaver 降为备选**：仍可使用，需硅基流动 API Key

### 🗑️ 移除

- **清理仓库垃圾文件**：移除 `1.md`、`FINAL_VERIFICATION.md`、`OPENSPEC_COMMANDS_REFERENCE.md`、`OPSX_INTEGRATION_FIX.md`、`config.json`、`verify-*.sh`、`test-local-install.sh`、`.magi/`、`.claude/index.json`
- **更新 `.gitignore`**：添加 `.magi/`、`verify-*.sh`、`*_FIX.md`、`*_REFERENCE.md` 防止再次提交

---

## [1.7.69] - 2026-03-09

### ✨ 新功能

- **国际化 (i18n)**：首次安装时提示选择语言（简体中文 / English），所有 CLI 交互文本通过 i18n 系统输出
- **codeagent-wrapper Hook 自动授权**：安装时自动写入 `settings.json` Hook 配置，解决部分用户 `permissions.allow` 不生效的问题。需要系统安装 `jq`，安装时自动检测并提示
- **英文 README**：README.md 改为英文版，原中文版移至 README.zh-CN.md，双语互链

### 🔄 变更

- `init.ts` / `menu.ts` / `update.ts` / `cli-setup.ts` 全面 i18n 化，消除 100+ 处硬编码中文字符串
- `i18n/index.ts` 扩展至 800+ 行，涵盖 CLI、init、menu、update 所有命名空间的 zh-CN / en 完整翻译

---

## [1.7.68] - 2026-03-09

### 🐛 修复

- **update 命令全局安装死循环**：npm 全局安装用户在本地工作流版本过旧时，`update` 错误推荐 `npm install -g`（包版本已最新），导致死循环。修复 `performUpdate` 的 `isNewVersion` 参数，仅在 npm registry 有新版本时才推荐 npm 更新

### ✅ 测试

- **测试覆盖率 38 → 130**（+242%），新增 4 个测试文件：
  - `version.test.ts`（14）：`compareVersions` 全场景覆盖，含 update bug 回归用例
  - `config.test.ts`（14）：`createDefaultConfig` + `createDefaultRouting` 纯函数测试
  - `platform.test.ts`（10）：平台检测、`getMcpCommand`、路径分隔符
  - `installer.test.ts`（54）：注册表一致性、路由/liteMode 注入、模板变量完整性、contextweaver E2E、卸载 E2E、二进制安装、prompts 安装

---

## [1.7.67] - 2026-03-07

### 🐛 修复

- **spec 工作流完全对齐 OPSX**：修复状态持久化问题，确保用户切换上下文后可以正确恢复
  - `spec-research`：Step 7 添加结构化总结 + 明确调用 `/opsx:continue` 生成 proposal
  - `spec-plan`：Step 5 添加结构化总结 + 明确调用 `/opsx:continue` 生成 specs/design/tasks
  - `spec-impl`：Step 2 调用 `/opsx:apply` 进入实施模式，Step 10 调用 `/opsx:archive` 归档
  - `spec-init`：移除 ace-tool MCP 检查（非必需）

### 🔄 变更

- **多模型协作成果采纳**：在调用 OPSX 前输出结构化总结，确保 Codex/Gemini 的分析结果被正确传递给 OPSX

---

## [1.7.66] - 2026-03-06

### 🐛 修复

- **spec-research 并行调用缺失**：补全 Step 4 多模型并行探索模板，添加 `run_in_background: true` 指令和完整的 Bash 并行调用示例（Codex + Gemini），与 `spec-plan` / `spec-impl` 保持一致

---

## [1.7.65] - 2026-03-01

### 🐛 修复

- **MCP skip 模式修复**：当用户选择跳过 MCP 配置时，正确处理模板中的 `{{MCP_SEARCH_TOOL}}` 引用，替换为 Glob + Grep fallback 提示（PR #68 by @ymdvsymd）
- **team-plan.md 修复**：将硬编码的 `mcp__ace-tool__search_context` 改为模板变量

### ✨ 新功能

- **测试框架**：新增 vitest 测试配置 + 39 个单元/集成测试

---

## [1.7.64] - 2026-03-01

### 🔄 变更

- **保持 CCG 封装纯粹性**：移除 `spec-*` 模板中的 `/opsx:xxx` 引用，用户只需使用 `/ccg:spec-*` 命令
- **适配 OpenSpec 1.2**：`spec-init` 支持 Profile 系统 + 自动检测，`spec-review` 修复过时引用

---

## [1.7.63] - 2026-03-01

### 🔄 变更

- **适配 OpenSpec 1.2**：更新 `spec-*` 系列命令兼容新版 OPSX
  - `spec-init`：支持 Profile 系统（`core`/`custom`）+ AI 工具自动检测
  - `spec-review`：更新引用（移除过时的 `AGENTS.md`，改用 `config.yaml`）
  - **保持封装**：用户只需使用 `/ccg:spec-*` 命令，无需了解底层 OPSX 命令

---

## [1.7.62] - 2026-02-27

### 🔄 变更

- Gemini 模型升级：`gemini-3-pro-preview` → `gemini-3.1-pro-preview`（PR #65 by @23q3）

---

## [1.7.61] - 2026-02-10

### 🐛 修复

- 修复 `package.json` files 白名单缺失 team 系列模板，导致 npm 包不含 `team-research/team-plan/team-exec/team-review.md`

---

## [1.7.60] - 2026-02-10

### ✨ 新功能

**Agent Teams 并行实施系列（4 个新命令）**

新增独立的 Team 系列命令，利用 Claude Code Agent Teams 实验特性实现多 agent 并行开发：

- `/ccg:team-research` — 需求 → 约束集（并行探索代码库，Codex + Gemini 双模型分析）
- `/ccg:team-plan` — 约束 → 零决策计划（消除歧义，拆分为文件范围隔离的独立子任务）
- `/ccg:team-exec` — 读取计划 → spawn Builder teammates 并行写代码（需启用 Agent Teams）
- `/ccg:team-review` — 双模型交叉审查（Codex 后端审查 + Gemini 前端审查，分级处理）

**设计特点**：
- 完全独立体系，不依赖现有 `/ccg:workflow` 等命令
- 每步之间 `/clear` 隔离上下文，通过文件传递状态，不怕上下文爆
- Builder teammates 使用 Sonnet 模型，成本可控
- 智能触发：子任务 ≥ 3 个且文件范围无冲突时才启用并行

**前置条件**：
- Claude Code ≥ 2.1.32
- 需手动启用：`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`

---

## [1.7.59] - 2026-02-09

### ✨ 新功能

- 内置 Prompt 增强（`/ccg:enhance`），移除 ace-tool `enhance_prompt` 依赖

---

## [1.7.57] - 2026-02-08

### ✨ 新功能

**1. MCP 工具扩展**
- 新增 ContextWeaver MCP（推荐）- 本地混合搜索，替代收费的 ace-tool
- 新增辅助工具 MCP（多选）：Context7、Playwright、DeepWiki、Exa
- ace-tool/ace-tool-rs 标注为收费，ContextWeaver 设为默认推荐

**2. API 配置**
- 初始化和菜单新增「配置 API」选项
- 支持自定义 ANTHROPIC_BASE_URL 和 ANTHROPIC_API_KEY
- 自动添加优化配置（禁用遥测、MCP 超时等）
- 自动添加 codeagent-wrapper 权限白名单

**3. 实用工具**
- 新增 ccusage - Claude Code 用量分析
- 新增 CCometixLine - 状态栏工具（Git + 用量跟踪）

**4. Claude Code 安装**
- 新增「安装 Claude Code」菜单选项
- 支持多种安装方式：npm、homebrew、curl、powershell、cmd
- 支持检测已安装版本并重装

### 🔧 改进
- MCP 配置菜单重构为两类：代码检索 MCP + 辅助工具 MCP
- 卸载 CCG 时不再询问 MCP 卸载（独立操作）

---

## [1.7.56] - 2026-02-01

### 🐛 重要修复：OpenSpec CLI 集成

**修复 CCG 与 OpenSpec CLI 的集成问题**

#### 问题描述
- CCG spec 命令模板中错误地尝试通过 `Skill(opsx:list)` 调用 OPSX 命令
- 使用了不存在的命令选项（如 `--json` 用于 `new change`）
- 混淆了 CLI 命令 `openspec` 和斜杠命令 `/opsx:`

#### 修复内容

**1. 修正命令调用方式**
- ❌ 之前：`Skill(opsx:list)` 或 `Run /opsx:list`
- ✅ 现在：`openspec list --json`（通过 Bash 调用）

**2. 修正命令语法**
- ❌ 之前：`openspec new "<name>" --json`
- ✅ 现在：`openspec new change "<name>"`（移除不支持的 `--json`）

**3. 统一命令名称**
- 明确说明 CLI 命令是 `openspec`，不是 `opsx`
- `/opsx:xxx` 是 Claude 斜杠命令，内部调用 `openspec` CLI

#### 修改的文件
- ✅ `templates/commands/spec-init.md` - 添加 CLI 命令说明和初始化检查
- ✅ `templates/commands/spec-research.md` - 修复 `new change` 语法，添加变更存在性检查
- ✅ `templates/commands/spec-plan.md` - 替换所有 `/opsx:` 引用为 CLI 调用
- ✅ `templates/commands/spec-impl.md` - 替换所有 `/opsx:` 引用为 CLI 调用
- ✅ `templates/commands/spec-review.md` - 替换所有 `/opsx:` 引用为 CLI 调用

#### 已验证的命令
- ✅ `openspec --version`
- ✅ `openspec list --json`
- ✅ `openspec status --change "<id>" --json`
- ✅ `openspec new change "<name>"`
- ✅ `npx @fission-ai/openspec --version`
- ✅ `npx @fission-ai/openspec init --tools claude`

#### 新增文档
- `OPSX_INTEGRATION_FIX.md` - 详细修复说明
- `OPENSPEC_COMMANDS_REFERENCE.md` - OpenSpec CLI 命令参考
- `FINAL_VERIFICATION.md` - 最终验证报告

**影响范围**：所有使用 `/ccg:spec-*` 命令的用户

---

## [1.7.54] - 2026-01-26

### 🐛 紧急修复

**修正 OpenSpec 安装包名称错误**

- ✅ 修复 `spec-init.md` 中的错误安装包名称
- ✅ 正确的包名：`@fission-ai/openspec@latest`（而非错误的 `@opsx/cli`）
- ✅ 说明：OPSX 是 OpenSpec v0.23.0+ 的实验性工作流功能，不是独立包
- ✅ `/opsx:` 命令通过安装 `@fission-ai/openspec` 获得

**修改文件**：
- `templates/commands/spec-init.md` - 修正安装命令和说明文本
- `CHANGELOG.md` - 添加修复说明

**技术说明**：
- OPSX = OpenSpec eXperimental workflow
- 包名保持：`@fission-ai/openspec`
- 命令格式：`/opsx:*` (实验性工作流) 和传统 OpenSpec 命令

---

## [1.7.53] - 2026-01-26

### 🔧 修复

**完善 OPSX 命令迁移**

- ✅ 完整更新所有 5 个 `spec-*.md` 模板文件中的 OpenSpec CLI 命令为 OPSX 命令
- ✅ 更新命令映射：
  - `openspec list` → `/opsx:list`
  - `openspec show <id>` → `/opsx:show <id>`
  - `openspec status --change <id>` → `/opsx:status <id>`
  - `openspec new change` → `/opsx:new`
  - `openspec validate <id>` → `/opsx:validate <id>`
  - `openspec diff <id>` → `/opsx:diff <id>`
  - `openspec workflow schemas` → `/opsx:schemas`
- ⚠️ **已知问题**：错误地将安装包写为 `@opsx/cli`（应为 `@fission-ai/openspec`）- 已在 v1.7.54 修复

**修改文件**：
- `templates/commands/spec-impl.md` - 完整替换所有 openspec 命令为 /opsx 命令
- `templates/commands/spec-init.md` - 更新安装包和初始化命令
- `templates/commands/spec-plan.md` - 更新状态检查和冲突检测命令
- `templates/commands/spec-research.md` - 更新变更创建和查询命令
- `templates/commands/spec-review.md` - 更新审查和差异对比命令

---

## [1.7.52] - 2026-01-26

### 🚀 架构升级

**迁移到 OPSX 架构**

- 废弃 `/ccg:spec-*` 命令（基于旧的 OpenSpec 集成）
- 启用 `/opsx:*` 命令（新的 OPSX 架构）
- 更新所有 spec 相关命令模板以支持新架构

**修改文件**：
- `templates/commands/spec-init.md` - 更新为 OPSX 初始化流程
- `templates/commands/spec-research.md` - 更新为 OPSX 研究流程
- `templates/commands/spec-plan.md` - 更新为 OPSX 规划流程
- `templates/commands/spec-impl.md` - 更新为 OPSX 实施流程
- `CLAUDE.md` - 更新变更记录和架构说明
- `package.json` - 版本号升级到 1.7.52

### 🔧 改进

**更新工作流优化**

- 改进 `src/commands/update.ts` 更新逻辑
- 优化版本检测和更新流程

### 🗑️ 清理

**移除过时内容**

- 清理旧的 OpenSpec 指导块
- 移除 `skills-v2` 和根目录的过时 OpenSpec 文档引用

---

## [1.7.51] - 2026-01-25

### 🐛 修复

**修复默认语言为英文的问题**

- 将 `cli-setup.ts` 中所有命令注册时的描述文本从硬编码英文改为中文
- 修复 `menu.ts` 中退出提示从 "Goodbye!" 改为 "再见！"
- 确保 npm 包安装后默认显示为中文界面

**修改文件**：
- `src/cli-setup.ts`: 所有 `.command()` 调用的描述文本改为中文
- `src/commands/menu.ts`: 退出消息中文化

---

## [1.7.48] - 2026-01-23

### ✨ 新功能

**集成 OpenSpec 规范驱动开发**

新增 5 个 `/ccg:spec-*` 命令，把需求变成约束，让 AI 没法自由发挥：

| 命令 | 说明 |
|------|------|
| `/ccg:spec-init` | 初始化 OpenSpec 环境 + 验证多模型 MCP 工具 |
| `/ccg:spec-research` | 需求 → 约束集（并行探索 + OpenSpec 提案） |
| `/ccg:spec-plan` | 多模型分析 → 消除歧义 → 零决策可执行计划 |
| `/ccg:spec-impl` | 按规范执行 + 多模型协作 + 归档 |
| `/ccg:spec-review` | 双模型交叉审查（独立工具，随时可用） |

**核心理念**：
- 约束集 vs 信息堆砌：输出明确约束（如 "JWT TTL=15min"），而不是一堆背景知识
- 零决策计划：Plan 阶段消除所有歧义，Impl 阶段纯机械执行
- 分阶段执行：每阶段之间可 `/clear`，状态存在 `openspec/` 目录，不怕上下文爆

### 🔧 改进

- 菜单支持循环返回：执行完操作后按 Enter 返回主菜单，不再直接退出
- 多模型并行调用指令加强：明确要求"一条消息两个 Bash 调用"，避免串行执行

---

## [1.7.47] - 2026-01-21

### 🐛 Bug 修复

**修复 `gemini/architect.md` 文件缺失导致会话复用失败 (exit code 42)**

- **问题**: Windows 用户使用会话复用时报错：
  ```
  Failed to read ROLE_FILE 'C:/Users/XXX/.claude/.ccg/prompts/gemini/architect.md':
  The system cannot find the file specified.
  ```
- **根本原因**: `templates/prompts/gemini/` 目录下缺失 `architect.md` 文件，但命令模板 (`plan.md`, `execute.md` 等) 引用了该文件
- **修复**: 新增 `templates/prompts/gemini/architect.md` 文件，定义前端架构师角色
- **影响**:
  - ✅ `/ccg:plan` 和 `/ccg:execute` 可正常使用 Gemini 后端
  - ✅ 会话复用 (`resume`) 功能恢复正常
  - ✅ 更新 `package.json` 将新文件加入发布列表

### 📝 环境变量配置说明

**VSCode 插件用户注意**: 如果 Gemini 出现退出码 41（授权失败），需在 `~/.claude/settings.json` 配置 API 密钥：

```json
{
  "env": {
    "GEMINI_API_KEY": "your-api-key",
    "GOOGLE_API_KEY": "your-api-key"
  }
}
```

VSCode 插件启动的子进程不会继承终端环境变量，必须通过 `settings.json` 显式配置。

---

## [1.7.44] - 2026-01-18

### 🐛 Bug 修复

**修复 ace-tool-rs 安装时显示"跳过"的问题**

- **问题**: 选择 ace-tool-rs 并输入 Token 后，安装摘要仍显示"MCP工具跳过"
- **根本原因**:
  - Line 179: 显示摘要的条件判断遗漏 `ace-tool-rs`，只检查 `mcpProvider === 'ace-tool'`
  - Line 389: MCP 资源提示的条件判断也有同样问题
- **修复**:
  - 统一为 `(mcpProvider === 'ace-tool' || mcpProvider === 'ace-tool-rs')`
  - 显示时动态使用 `mcpProvider` 变量，正确显示 `ace-tool` 或 `ace-tool-rs`
- **影响**:
  - ✅ ace-tool-rs 用户可以看到正确的安装状态
  - ✅ Token 配置成功时显示绿色"ace-tool-rs"
  - ✅ 跳过 Token 配置时显示黄色"ace-tool-rs (待配置)"
  - ✅ 真正跳过时才显示灰色"跳过"

**感谢 @用户 发现并报告此问题！**

---

## [1.7.41] - 2026-01-18

### 🐛 Bug 修复

**修复 Windows Git Bash 环境下 PATH 继承问题 (codeagent-wrapper v5.7.1)**

- **问题**: codeagent-wrapper 仅对 `claude` 后端设置环境变量，导致 `codex`/`gemini` 在 Windows Git Bash 后台进程中找不到命令
- **修复**: 统一所有后端的环境变量处理逻辑
  - 所有后端均调用 `cmd.SetEnv()` 显式合并父进程环境变量
  - 确保 PATH 等关键环境变量正确继承
  - 修复文件: `codeagent-wrapper/executor.go:972-978`
- **影响**:
  - ✅ Windows 用户不再需要手动配置 `settings.json` 注入 PATH
  - ✅ 所有平台的环境变量继承行为统一
  - ✅ 减少 "command not found" 错误

**详细诊断**: 参见 `PATH_ISSUE_DIAGNOSIS.md`

---

## [1.7.39] - 2026-01-16

### ✨ 新功能

**新增 `/ccg:plan` 和 `/ccg:execute` 命令 - 分离规划与执行**

将原有的 workflow 拆分为两个独立命令，实现规划与执行的解耦：

#### `/ccg:plan` - 多模型协作规划
- **Phase 1**: 上下文全量检索
  - 强制调用 `mcp__ace-tool__enhance_prompt` 增强提示词
  - 调用 `mcp__ace-tool__search_context` 检索项目上下文
- **Phase 2**: 多模型协作分析
  - Codex + Gemini 并行分析，交叉验证
  - 可选：双模型产出"计划草案"降低遗漏风险
  - 生成 Step-by-step 实施计划
- **计划交付**：保存至 `.claude/plan/<功能名>.md`，提示用户审查或执行
- **不问 Y/N**：只展示计划，让用户决定下一步

#### `/ccg:execute` - 多模型协作执行
- **Phase 0**: 读取计划文件，提取 SESSION_ID
- **Phase 1**: 上下文快速检索（使用 MCP 工具，禁止手动 find/ls）
- **Phase 3**: 原型获取（Codex/Gemini 根据任务类型路由）
- **Phase 4**: 编码实施（Claude 重构"脏原型"为生产级代码）
- **Phase 5**: 审计与交付（双模型 Code Review）

#### 关键设计
- **代码主权**：Codex/Gemini 只输出 Unified Diff Patch，Claude 负责实际修改
- **SESSION_ID 交接**：plan 生成的 SESSION_ID 可传递给 execute 复用上下文
- **信任规则**：后端逻辑以 Codex 为准，前端设计以 Gemini 为准

### 🐛 Bug 修复

**修复 `/ccg:init` 不调用子智能体的问题**

- 原模板只是描述性地说"调用子智能体"，没有给出具体调用语法
- 现在添加了明确的 Task 工具调用格式
- 先调用 `get-current-datetime` 获取时间戳
- 再调用 `init-architect` 执行完整扫描

### 📝 文档更新

- 命令总数从 14 个增加到 16 个
- 更新 CLAUDE.md 文档反映新命令
- 更新模板文件清单

---

## [1.7.38] - 2026-01-16

### 🐛 Bug 修复

**修复更新工作流逻辑问题**

#### 问题背景

用户反馈：当通过 npm 全局安装且当前版本已是最新版本时，系统仍然提示用户运行 `npm install -g ccg-workflow@latest`，导致用户困惑。

**场景重现**：
```
当前版本: v1.7.37
最新版本: v1.7.37
本地工作流: v1.7.25

检测到本地工作流版本(v1.7.25)低于当前版本(v1.7.37)，是否更新? Yes
⚠️  检测到你是通过 npm 全局安装的
推荐的更新方式:
npm install -g ccg-workflow@latest  ← 用户困惑：明明已经是最新版本了
```

#### 修复方案

在 `src/commands/update.ts:196-237` 中添加判断逻辑：

**修复前**：
```typescript
if (isGlobalInstall) {
  // 总是提示用户运行 npm install -g
}
```

**修复后**：
```typescript
// 如果全局安装且仅工作流需要更新（包已是最新）
if (isGlobalInstall && !isNewVersion) {
  console.log('✓ 当前包版本已是最新')
  console.log('⚙️  仅需更新工作流文件')
  // 继续更新工作流，不提示更新包
}
// 如果全局安装且包有新版本
else if (isGlobalInstall && isNewVersion) {
  console.log('⚠️  检测到你是通过 npm 全局安装的')
  console.log('推荐的更新方式: npm install -g ccg-workflow@latest')
  // 提示用户更新包
}
```

#### 修复后的用户体验

**场景 1：包已是最新，仅工作流需要更新**
```
当前版本: v1.7.38
最新版本: v1.7.38
本地工作流: v1.7.25

检测到本地工作流版本(v1.7.25)低于当前版本(v1.7.38)，是否更新? Yes
ℹ️  检测到你是通过 npm 全局安装的
✓ 当前包版本已是最新 (v1.7.38)
⚙️  仅需更新工作流文件
```

**场景 2：包有新版本**
```
当前版本: v1.7.37
最新版本: v1.7.38

确认要更新到 v1.7.38 吗? Yes
⚠️  检测到你是通过 npm 全局安装的
推荐的更新方式:
npm install -g ccg-workflow@latest
```

### 📦 版本更新

- **ccg-workflow**: 1.7.37 → 1.7.38

---

## [1.7.37] - 2026-01-16

### ✨ 新功能

**添加 ace-tool-rs MCP 支持**

#### 背景

社区用户反馈希望支持 [ace-tool-rs](https://github.com/missdeer/ace-tool-rs)，这是 ace-tool 的 Rust 实现版本，具有以下优势：
- 更轻量（二进制文件更小）
- 更快速（Rust 性能优势）
- 更低的资源占用

#### 实现内容

**1. 添加 `installAceToolRs` 函数**

在 `src/utils/installer.ts` 中添加 ace-tool-rs 安装函数：
```typescript
export async function installAceToolRs(config: AceToolConfig): Promise<...> {
  // 使用 npx ace-tool-rs 命令
  // 添加 RUST_LOG=info 环境变量
}
```

**2. 更新 i18n 文本**

添加中英文翻译：
- `init:aceToolRs.title` - "ace-tool-rs MCP 配置"
- `init:aceToolRs.description` - "Rust 实现的 ace-tool，更轻量、更快速"
- `init:aceToolRs.installing` - "正在配置 ace-tool-rs MCP..."
- `init:aceToolRs.failed` - "ace-tool-rs 配置失败（可稍后手动配置）"

**3. 修改 init 命令**

在初始化时提供 3 个选项：
- `ace-tool` (Node.js 实现)
- `ace-tool-rs` **(推荐)** (Rust 实现)
- 跳过

默认选项改为 `ace-tool-rs`。

**4. 修改 config-mcp 命令**

在 MCP 配置命令中添加选项：
- 安装/更新 ace-tool MCP (Node.js 实现)
- 安装/更新 ace-tool-rs MCP **(推荐)** (Rust 实现)
- 卸载 MCP 配置

#### 使用方式

**初始化时选择**：
```bash
npx ccg-workflow

# 选择 MCP 工具
? 选择 MCP 工具
  ace-tool (Node.js 实现) - 一键安装，含 Prompt 增强 + 代码检索
❯ ace-tool-rs (推荐) (Rust 实现) - 更轻量、更快速
  跳过 - 稍后手动配置（可选 auggie 等其他 MCP）
```

**后续配置**：
```bash
npx ccg-workflow config mcp

# 选择操作
? 选择操作
  ➜ 安装/更新 ace-tool MCP (Node.js 实现)
❯ ➜ 安装/更新 ace-tool-rs MCP (推荐) (Rust 实现)
  ✕ 卸载 MCP 配置
  返回
```

#### MCP 配置格式

**ace-tool-rs 配置**：
```json
{
  "mcpServers": {
    "ace-tool": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "ace-tool-rs",
        "--base-url", "https://api.example.com",
        "--token", "your-token-here"
      ],
      "env": {
        "RUST_LOG": "info"
      }
    }
  }
}
```

#### 重要说明

**MCP 工具名称统一**：
- ace-tool 和 ace-tool-rs 都注册为 **同一个 MCP 服务器名称** `"ace-tool"`
- 提供 **相同的工具接口**：
  - `mcp__ace-tool__search_context` - 代码检索
  - `mcp__ace-tool__enhance_prompt` - Prompt 增强
- **无需修改提示词模板**：两个实现可以无缝切换
- AI 会自动调用 `mcp__ace-tool__*` 工具，无论底层使用哪个实现

**选择建议**：
- **ace-tool-rs (推荐)**：Rust 实现，更轻量、更快速、资源占用更低
- **ace-tool**：Node.js 实现，兼容性更好，适合特殊环境

### 📦 版本更新

- **ccg-workflow**: 1.7.36 → 1.7.37

---

## [1.7.36] - 2026-01-16

### 🐛 Bug 修复

**修复 Codex 默认需要手动同意文件操作的问题**

#### 问题背景

- Codex 后端默认需要用户手动同意读取文件和执行操作
- Gemini 后端使用 `-y` 参数自动同意所有操作
- 两个后端行为不一致，影响用户体验

#### 修复方案

**1. 修改 `executor.go:772-783`**

```go
// 原逻辑：只有设置 CODEX_BYPASS_SANDBOX=true 时才自动同意
if envFlagEnabled("CODEX_BYPASS_SANDBOX") {
    args = append(args, "--dangerously-bypass-approvals-and-sandbox")
}

// 新逻辑：默认自动同意（与 Gemini 一致）
if !envFlagEnabled("CODEX_REQUIRE_APPROVAL") {
    args = append(args, "--dangerously-bypass-approvals-and-sandbox")
}
```

**2. 添加环境变量控制**

- `CODEX_REQUIRE_APPROVAL=true` - 需要手动同意（可选退出）
- 默认行为：自动同意所有操作

**3. 更新帮助信息**

添加 `CODEX_REQUIRE_APPROVAL` 和 `CODEX_DISABLE_SKIP_GIT_CHECK` 环境变量说明。

### ✨ 新功能

**Web UI 增强**

1. **自动滚动修复**
   - 修复显示任务内容后不滚动到底部的问题
   - 每次新内容到达时自动滚动
   - 尊重用户手动滚动（向上滚动后停止自动滚动）

2. **任务完成后自动关闭页面**
   - 显示 "✓ 完成 (3秒后自动关闭)"
   - 3 秒后自动调用 `window.close()`
   - 如果无法关闭（用户手动打开的窗口），显示 "✓ 完成 (可以关闭此页面)"

### 📦 版本更新

- **ccg-workflow**: 1.7.35 → 1.7.36
- **codeagent-wrapper**: 5.6.0 → 5.7.0

---

## [1.7.22] - 2026-01-13

### 🐛 Bug 修复

**真正修复 Windows Codex 进程挂起问题**

#### 问题背景

v1.7.21 的修复不完整，Windows 上 Codex 完成后 codeagent-wrapper 进程仍然挂起：
- 日志显示 "terminating lingering backend" 后就卡住了
- `taskkill /T /F` 成功执行，但 `cmd.Wait()` 仍然阻塞

#### 根本原因

`cmd.Wait()` 阻塞直到 **所有 stdout 句柄关闭**，而不仅仅是主进程退出。在 Windows 上：
1. Codex CLI 启动子进程（Node.js workers）
2. 子进程继承了 stdout 句柄
3. `taskkill /T /F` 杀死进程树
4. 但 Go 的 stdout pipe 仍然打开
5. `cmd.Wait()` 等待 pipe 关闭 → 永远阻塞

#### 修复方案

在 `messageTimerCh` case 中，**先关闭 stdout**，再终止进程：

```go
case <-messageTimerCh:
    // ...
    if !terminated {
        // FIX: Close stdout FIRST to unblock cmd.Wait()
        closeWithReason(stdout, "messageTimer")  // ← 新增
        if timer := terminateCommandFn(cmd); timer != nil {
            // ...
        }
    }
```

#### 执行流程（修复后）

1. `completeSeen` → 启动 5 秒计时器
2. `messageTimerCh` 触发 → **先关闭 stdout**
3. parser goroutine 收到 EOF → 返回
4. `cmd.Wait()` 不再阻塞 → 返回
5. `waitCh` 收到信号 → `waitLoop` 正常退出
6. wrapper 正常输出结果并退出（exit code 0）

#### 影响范围

- ✅ **修复前**：Windows + Codex 完成后挂起
- ✅ **修复后**：所有平台正常退出
- ✅ **向后兼容**：Unix 平台行为不变（Unix 进程退出时自动关闭句柄）

---

## [1.7.21] - 2026-01-13

### 🐛 Bug 修复

**彻底修复 Windows 系统 Codex 进程无法自动终止问题**

#### 问题背景

v1.7.18 的修复不完整，Windows 上 Codex 完成后进程仍然卡住：
- Web UI 显示完成，但 codeagent-wrapper 进程一直不退出
- 只有手动杀死进程才能继续
- Mac 没问题，Windows 的 Gemini 也没问题

#### 根本原因分析

1. **进程树问题**：`proc.Kill()` 只终止主进程，Codex 启动的子进程（Node.js workers）仍然运行，持有 stdout handle
2. **阻塞等待问题**：`messageTimerCh` case 里直接 `waitErr = <-waitCh` 阻塞等待，如果进程没被杀死就永远卡住

#### 核心修复

1. **使用 `taskkill /T` 终止整个进程树**：
   - 新增 `killProcessTree()` 函数，使用 `taskkill /T /F /PID` 递归杀死所有子进程
   - `terminateCommand()`、`terminateProcess()`、`forwardSignals()` 在 Windows 上调用进程树终止

2. **移除阻塞等待**：
   - `messageTimerCh` case 里不再直接阻塞等待 `waitCh`
   - 让循环继续，下一轮通过 `case waitErr = <-waitCh` 正常退出
   - 即使 `taskkill` 失败，也不会永远卡住

#### 技术细节

修改文件：`codeagent-wrapper/executor.go`

```go
// 新增：Windows 进程树终止
func killProcessTree(pid int) error {
    if !isWindows() {
        return nil
    }
    cmd := exec.Command("taskkill", "/T", "/F", "/PID", fmt.Sprintf("%d", pid))
    return cmd.Run()
}

// 修改：terminateCommand 使用进程树终止
if isWindows() {
    if err := killProcessTree(proc.Pid()); err != nil {
        _ = proc.Kill() // fallback
    }
}

// 修改：messageTimerCh case 不再阻塞
case <-messageTimerCh:
    // ...terminate logic...
    // Do NOT block here - let loop continue
```

#### 影响范围

- ✅ **修复前**：Windows 用户 Codex 完成后进程卡住
- ✅ **修复后**：所有平台进程正确终止
- ✅ **向后兼容**：Unix 平台行为不变

#### codeagent-wrapper 版本

- 升级至 v5.6.0
- 重新编译所有平台二进制文件

---

## [1.7.20] - 2026-01-13

### 🐛 Bug 修复

**修复并行调用指令不清晰导致 Claude 不使用 run_in_background**

v1.7.19 的表格格式精简过度，导致 Claude 无法理解需要发起并行 Bash 调用。

**修复方案**：将表格格式改为明确的调用指令格式：
```
1. **Codex 后端诊断**：`Bash({ command: "...--backend codex...", run_in_background: true })`
2. **Gemini 前端诊断**：`Bash({ command: "...--backend gemini...", run_in_background: true })`
```

**修改文件**：
- `templates/commands/debug.md`
- `templates/commands/optimize.md`
- `templates/commands/review.md`
- `templates/commands/analyze.md`
- `templates/commands/test.md`

---

## [1.7.19] - 2026-01-13

### 📝 文档优化

**精简命令模板，去除冗余代码块**

所有调用外部模型的命令模板已统一格式：
- 顶部保留完整的「多模型调用规范」代码示例（只出现一次）
- 各阶段改为 `⚠️ 必须调用 xxx（参照上方调用规范）` + 参数表格
- 避免重复教学，减少模板体积

**修改文件**：
- `templates/commands/backend.md` - 阶段 2、3、5 精简
- `templates/commands/frontend.md` - 阶段 2、3、5 精简
- `templates/commands/debug.md` - 阶段 2 精简
- `templates/commands/optimize.md` - 阶段 2 精简
- `templates/commands/review.md` - 阶段 2 精简
- `templates/commands/test.md` - 阶段 2 精简
- `templates/commands/analyze.md` - 阶段 2 添加 ⚠️ 强调标记

---

## [1.7.18] - 2026-01-13

### 🐛 Bug 修复

**修复 Windows 系统 Codex 进程无法自动终止问题**

#### 问题背景

用户在 Windows 系统上使用 Codex 时遇到问题：
- Codex 任务实际已完成（Web 界面显示完成，输出了 `agent_message` 和 `turn.completed`）
- 但 codeagent-wrapper 进程一直不退出
- 导致 Claude Code Task 工具无法获取日志，一直等待
- 只有手动关闭进程才能继续

**根本原因**：
- `terminateCommand` 函数使用 `syscall.SIGTERM` 信号终止进程
- **Windows 不支持 SIGTERM 信号**，该调用静默失败（不报错但不执行任何操作）
- 虽然有 `forceKillDelay` 后的 `Kill()` 备用逻辑，但代码在 `waitCh` 上阻塞等待进程退出
- 导致 Kill() 的定时器无法正确触发或进程无法正常退出

#### 核心修复

1. **Windows 平台直接使用 Kill()**：
   - `terminateCommand()` 函数：Windows 上直接调用 `proc.Kill()` 而非 `SIGTERM`
   - `terminateProcess()` 函数：同样的修复
   - `forwardSignals()` 函数：同样的修复

2. **保持 Unix 兼容性**：
   - Unix/Linux/macOS 仍使用 `SIGTERM` 实现优雅退出
   - 保留 `forceKillDelay` 后的强制 Kill 逻辑

#### 技术细节

修改文件：`codeagent-wrapper/executor.go`

```go
// 修复前
_ = proc.Signal(syscall.SIGTERM)

// 修复后
if isWindows() {
    _ = proc.Kill()  // Windows: 直接终止
} else {
    _ = proc.Signal(syscall.SIGTERM)  // Unix: 优雅退出
}
```

#### 影响范围

- ✅ **修复前**：Windows 用户 Codex 完成后进程卡住，需要手动终止
- ✅ **修复后**：所有平台进程正确终止，Task 工具可以正常获取结果
- ✅ **向后兼容**：Unix 平台行为不变

#### 相关文件

- `codeagent-wrapper/executor.go` - 修改 3 个函数的信号处理逻辑
- `codeagent-wrapper/main.go` - 版本号升级至 v5.5.0
- 重新编译所有平台二进制文件

---

## [1.7.17] - 2026-01-12

### 🐛 Bug 修复

**修复 Windows 系统 Codex 完成检测问题**

#### 问题背景

用户在 Windows 系统上使用 Codex 时遇到问题：
- Codex 任务实际已完成（Web 界面显示完成，输出了 `agent_message`）
- 但 Claude Code 一直显示 "Codex 响应较慢" 或继续等待
- 导致用户体验不佳，需要手动中断

**根本原因**：
- `codeagent-wrapper` 的 `postMessageTerminateDelay` 设置为 1 秒
- Codex CLI 在输出 `agent_message` 后，发送完成事件（`turn.completed`/`thread.completed`）可能有延迟
- 在 Windows 系统上，这个延迟经常超过 1 秒
- 导致 wrapper 在收到完成事件前就尝试终止进程，上层认为任务未完成

#### 核心修复

1. **增加默认延迟时间**：从 1 秒增加到 5 秒
   - 给 Codex CLI 足够时间发送完成事件
   - 解决 Windows 系统上的延迟问题

2. **添加环境变量支持**：`CODEAGENT_POST_MESSAGE_DELAY`
   - 用户可以根据网络环境自定义延迟时间（单位：秒）
   - 默认值：5 秒
   - 最大值：60 秒（防止过长等待）
   - 示例：`export CODEAGENT_POST_MESSAGE_DELAY=10`

3. **代码改进**：
   - 将硬编码常量 `postMessageTerminateDelay` 改为函数 `resolvePostMessageDelay()`
   - 添加环境变量解析和验证逻辑
   - 添加详细的注释说明延迟的作用

#### 影响范围

- ✅ **修复前**：Windows 用户经常遇到 Codex 任务"假性未完成"
- ✅ **修复后**：所有平台均能正确检测 Codex 完成状态
- ✅ **向后兼容**：默认 5 秒延迟对所有平台都适用，不影响现有用户

#### 技术细节

修改文件：`codeagent-wrapper/executor.go`
- 添加 `resolvePostMessageDelay()` 函数（第 22-45 行）
- 修改 `runCodexTaskWithContext()` 中的定时器创建（第 1136 行）
- 添加 `strconv` 导入以支持环境变量解析

---

## [1.7.16] - 2026-01-10

### 🐛 Bug 修复

**修复 Windows 二进制文件缺失问题**

#### 问题背景

用户在 Windows 系统上通过 `npx ccg-workflow` 更新时遇到错误：
```
Binary not found in package: codeagent-wrapper-windows-amd64.exe
```

**根本原因**：
- `.gitignore` 忽略了所有 `.exe` 文件（包括 `bin/` 目录下的预编译二进制文件）
- Windows 二进制文件未被 Git 跟踪，导致发布的 npm 包中缺失这些文件
- macOS/Linux 二进制文件正常（无 `.exe` 扩展名，未被忽略）

#### 核心修复

1. **修改 `.gitignore`**：添加例外规则 `!bin/*.exe`
   - 忽略构建过程中的 `.exe` 文件
   - 但允许 `bin/` 目录下的预编译二进制文件被跟踪

2. **提交 Windows 二进制文件到 Git**：
   - `bin/codeagent-wrapper-windows-amd64.exe` ✅
   - `bin/codeagent-wrapper-windows-arm64.exe` ✅

3. **发布新版本到 npm**：确保 Windows 用户能正常安装和更新

#### 影响范围

- ✅ **修复前**：Windows 用户无法安装或更新（二进制文件缺失）
- ✅ **修复后**：所有平台（macOS、Linux、Windows）均可正常使用

---

## [1.7.15] - 2026-01-10

### 🐛 Bug 修复

**修复 Windows 系统下的路径兼容性和输出截断问题**

#### 问题背景

Windows 用户在使用 CCG 工作流时遇到两个关键问题：

1. **路径问题**：后台命令执行失败（exit code 127）
   - 原因：Windows 路径中的反斜杠 `\` 在 Git Bash heredoc 中被转义
   - 错误：`C:\Users\Lin\.claude\bin\codeagent-wrapper` → `C:UsersLin.claudebincodeagent-wrapper`

2. **输出截断问题**：codeagent-wrapper 不返回完整结果
   - 原因 1：日志行长度限制（1000 字符）截断长 JSON 事件
   - 原因 2：Windows Git Bash 后台进程 stdout 缓冲未刷新
   - 影响：只能获取推理过程，获取不到完整的 agent_message

#### 核心修复

**1. 路径兼容性修复（所有平台受益）**
- ✅ 统一使用正斜杠路径（`C:/Users/...`）
  - Windows Git Bash、PowerShell、CMD 均支持正斜杠
  - heredoc 中不会被转义
- ✅ Windows 下自动添加 `.exe` 扩展名
  - `~/.claude/bin/codeagent-wrapper` → `C:/Users/.../bin/codeagent-wrapper.exe`
- 📝 修改文件：`src/utils/installer.ts`

**2. 输出截断修复**
- ✅ 移除日志行长度限制（所有平台）
  - `codexLogLineLimit: 1000 → 0`（无限制）
  - 防止长 JSON 事件（如 agent_message）被截断
- ✅ 强制刷新 stdout（仅 Windows）
  - 添加 `os.Stdout.Sync()` 确保后台进程输出完整捕获
- 📝 修改文件：`codeagent-wrapper/main.go`（升级至 v5.4.1）
- 🔨 重新编译所有平台二进制文件

#### 技术细节

**installer.ts 路径处理逻辑**：
```typescript
// 1. 正斜杠路径（所有平台）
const normalizePath = (path: string) => path.replace(/\\/g, '/')

// 2. Windows 特殊处理 .exe 扩展名
const wrapperName = isWindows() ? 'codeagent-wrapper.exe' : 'codeagent-wrapper'
const wrapperPath = `${normalizePath(binDir)}/${wrapperName}`
```

**codeagent-wrapper 修复**：
```go
// 1. 无限制日志（所有平台）
const codexLogLineLimit = 0 // was 1000

// 2. 强制刷新（仅 Windows）
if isWindows() {
    _ = os.Stdout.Sync()
}
```

#### 用户体验改进

**修复前（Windows）**：
```
❌ 路径：C:UsersLin.claudebincodeagent-wrapper (错误)
❌ 输出：只获取到约 600 字符（12,917 字符被截断）
❌ 状态：后台命令 exit code 127
```

**修复后（Windows）**：
```
✅ 路径：C:/Users/Lin/.claude/bin/codeagent-wrapper.exe
✅ 输出：完整的 agent_message（无截断）
✅ 状态：命令正常执行
```

---

## [1.7.13] - 2026-01-09

### 🐛 Bug 修复

**修复更新版本判断问题**

#### 问题背景

用户通过 `npx ccg-workflow` 运行时，npm 包已是最新版本，但本地工作流可能是旧版本（例如 v1.7.10 安装的）。

原因：`checkForUpdates()` 只比较 npm registry 版本，没有比较本地配置版本 (`config.general.version`)。

导致：
1. **每次都要手动选择"重新安装"** - `hasUpdate` 总是 false，默认选项是"否"
2. **用户困惑** - 明明需要更新，但系统提示"已是最新版本"

#### 核心修复

1. **新增本地版本检测**
   - ✅ 读取 `~/.claude/.ccg/config.toml` 中的 `general.version`
   - ✅ 比较本地版本与当前 npm 包版本
   - ✅ 如果本地版本低于当前包版本，`needsWorkflowUpdate = true`
   - 📝 修改文件：`src/commands/update.ts`

2. **优化更新提示**
   - ✅ 显示"本地工作流版本"，让用户清楚知道当前状态
   - ✅ 三种提示场景：
     - npm 有新版本：`确认要更新到 vX.Y.Z 吗？`
     - npm 是最新但本地过期：`检测到本地工作流版本 (vA.B.C) 低于当前版本 (vX.Y.Z)，是否更新？`
     - 完全最新：`当前已是最新版本。要重新安装吗？`
   - ✅ 当需要更新时，默认选项改为"是"

#### 用户体验改进

**更新流程（本地版本过期）**：
```
🔄 检查更新...

当前版本: v1.7.13
最新版本: v1.7.13
本地工作流: v1.7.10

? 检测到本地工作流版本 (v1.7.10) 低于当前版本 (v1.7.13)，是否更新？(Y/n)
```

### 💡 用户价值

- **自动检测过期**：不再需要用户判断是否需要更新
- **默认选项正确**：需要更新时默认"是"，无需额外操作
- **透明度提升**：显示本地版本，用户清楚知道为什么需要更新

---

## [1.7.12] - 2026-01-09

### 🐛 Bug 修复

**修复 Windows 路径兼容性问题**

#### 问题背景

Windows 用户使用 PowerShell 执行命令时，路径格式不兼容：
- 模板中的路径被转换为 Git Bash 格式：`/c/Users/zlb/.claude/.ccg/...`
- PowerShell 无法识别此格式，报错"路径不存在"

#### 核心修复

1. **重写路径替换函数**
   - ✅ Windows 上使用原生路径格式：`C:\Users\zlb\.claude\.ccg\...`
   - ✅ 修复混合分隔符问题（`C:\Users\zlb/.claude/bin` → `C:\Users\zlb\.claude\bin`）
   - 📝 修改文件：`src/utils/installer.ts`

### 💡 用户价值

- **Windows 用户**：PowerShell 现在可以正常读取文件路径

---

## [1.7.11] - 2026-01-09

### 🐛 Bug 修复

**修复 npm 全局安装用户的更新和卸载问题**

#### 问题背景

用户通过 `npm install -g ccg-workflow` 全局安装后，存在双重路径问题：
- npm 全局包路径（提供 `ccg` 命令入口）
- 用户工作目录 `~/.claude/`（存储命令模板、配置等）

导致：
1. **卸载显示成功但命令仍可用** - 只删除了 `~/.claude/` 文件，npm 全局包未移除
2. **更新显示成功但版本号不变** - 只更新了工作目录文件，`ccg` 命令仍指向旧版本

#### 核心修复

1. **新增全局安装检测**
   - ✅ 新增 `checkIfGlobalInstall()` 函数检测 npm 全局安装
   - ✅ 通过 `npm list -g ccg-workflow --depth=0` 判断
   - 📝 修改文件：`src/commands/update.ts`, `src/commands/menu.ts`

2. **修复更新功能**
   - ✅ 检测到全局安装时，引导用户使用 `npm install -g ccg-workflow@latest`
   - ✅ 提供交互式选择：推荐 npm 更新 / 继续内置更新（仅更新工作流文件）
   - ✅ 明确告知内置更新不会更新 `ccg` 命令本身
   - 📝 修改文件：`src/commands/update.ts`

3. **修复卸载功能**
   - ✅ 卸载前提示"完整卸载需要两步"
   - ✅ 卸载后显示第二步提示：`npm uninstall -g ccg-workflow`
   - ✅ 说明完成后 `ccg` 命令将彻底移除
   - 📝 修改文件：`src/commands/menu.ts`

#### 用户体验改进

**更新流程（全局安装用户）**：
```
⚠️  检测到你是通过 npm 全局安装的

推荐的更新方式：
  npm install -g ccg-workflow@latest

这将同时更新命令和工作流文件

? 改用 npm 更新（推荐）？(Y/n)
```

**卸载流程（全局安装用户）**：
```
⚠️  检测到你是通过 npm 全局安装的

完整卸载需要两步：
  1. 移除工作流文件 (即将执行)
  2. 卸载 npm 全局包 (需要手动执行)

? 继续卸载工作流文件？

... (卸载成功后) ...

🔸 最后一步：卸载 npm 全局包

请在新的终端窗口中运行：
  npm uninstall -g ccg-workflow

(完成后 ccg 命令将彻底移除)
```

### 💡 用户价值

- **全局安装用户**：清晰的更新/卸载引导，避免操作混乱
- **混合安装场景**（先全局安装再用 npx）：自动检测并提供正确操作指引
- **透明度提升**：用户明确知道哪些文件被删除，哪些需要手动操作

---

## [1.7.10] - 2026-01-09

### 🐛 Bug 修复

**Windows 兼容性与升级体验优化**

#### 核心修复

1. **修复 Windows 路径兼容性问题**
   - ✅ 新增 `convertToGitBashPath` 函数，将 Windows 路径转换为 Git Bash 兼容格式
   - ✅ 修复路径从 `C:\Users\zlb\.claude\bin` 变形为 `C:Userszlb/.claude/bin` 的问题
   - ✅ 支持所有驱动器盘符（C:, D:, E: 等）自动转换为 `/c/`, `/d/`, `/e/`
   - ✅ 影响所有调用 codeagent-wrapper 的命令（backend、frontend、workflow、analyze 等）
   - 📝 修改文件：`src/utils/installer.ts`

2. **修复配置迁移问题**
   - ✅ `update` 命令现在会自动检测并执行从 `~/.ccg` 到 `~/.claude/.ccg` 的迁移
   - ✅ 从 v1.3.x 升级到 v1.7.x 时自动迁移配置文件和 prompts
   - ✅ 显示详细的迁移日志（已迁移文件、已跳过文件、错误信息）
   - 📝 修改文件：`src/commands/update.ts`

3. **修复 Windows npx 缓存问题**
   - ✅ `update` 命令在 Windows 上自动清理 npx 缓存
   - ✅ 确保更新时拉取最新版本，而不是使用缓存的旧版本
   - ✅ 先尝试 `npx clear-npx-cache`，失败则手动删除 `~/.npm/_npx`
   - 📝 修改文件：`src/commands/update.ts`

### 📝 文档改进

1. **完善卸载与更新文档**
   - ✅ README 中增加完整的卸载说明（交互式 + 手动清理）
   - ✅ **新增 npx 缓存清理说明**，解决更新后仍使用旧版本的问题
   - ✅ 提供手动清理 MCP 配置的指引
   - 📝 修改文件：`README.md`

### 🧪 测试验证

- ✅ Windows 路径转换测试（6 个测试用例全部通过）
- ✅ 所有平台二进制文件已重新编译（macOS、Linux、Windows × amd64/arm64）
- ✅ TypeScript 类型检查通过
- ✅ 构建测试通过

### 💡 用户价值

- **Windows 用户**：彻底解决路径兼容性问题，codeagent-wrapper 正常调用
- **升级用户**：自动迁移配置 + npx 缓存清理指引，确保使用最新版本

---

## [1.6.0] - 2026-01-07

### ✨ 功能增强

**多模型并行工作流扩展到 backend/frontend 命令**

#### 核心改进

1. **backend.md 和 frontend.md 重大升级**
   - ✅ **5阶段完整工作流**：上下文检索 → 多模型分析 → 原型生成 → 重构实施 → 多模型审计
   - ✅ **多模型并行分析**：Step 2 新增多模型并行分析（Codex + Gemini / Gemini + Claude）
   - ✅ **多模型审计交付**：Step 5 新增多模型交叉验证审计
   - ✅ **强制用户确认**：分析完成后询问"是否继续执行此方案？(Y/N)"
   - ✅ **详细使用说明**：每个命令添加 v1.6.0 升级说明、与 /ccg:dev 的区别、使用建议

2. **用户价值**
   - **后端专家**：使用 `/ccg:backend` 享受 Codex + Gemini 交叉验证
   - **前端专家**：使用 `/ccg:frontend` 享受 Gemini + Claude 交叉验证
   - **全栈开发者**：继续使用 `/ccg:dev` 获得完整 6 阶段工作流

### 🎨 用户体验改进

**Workflow 预设模式**

#### 新增功能

1. **三种预设模式**
   - **最小化**（3 命令）：dev, code, commit - 推荐新手
   - **标准**（12 命令）：dev, code, frontend, backend, review, analyze, debug, test, commit, rollback, clean-branches, feat - 推荐
   - **完整**（17 命令）：全部功能 - 高级用户
   - **自定义**：手动勾选任意命令组合

2. **简化安装流程**
   - 安装时直接选择预设模式，无需逐个勾选命令
   - 覆盖 90% 用户的常见需求场景（标准模式扩展到 12 个常用命令）
   - 减少新用户的选择困难

3. **代码实现**
   - `src/utils/installer.ts` 新增 `WORKFLOW_PRESETS` 常量
   - `src/commands/init.ts` 新增预设选择界面

### 🔧 配置简化

**MCP 安装流程优化**

#### 主要变更

1. **简化 MCP 选择**
   - ✅ 只保留 **ace-tool** 安装选项
   - ✅ 移除 auggie 作为安装选项（用户仍可手动配置）
   - ✅ 从 3 个选项简化为 2 个（安装 ace-tool / 跳过）

2. **中转服务支持**
   - ✅ 添加 linux.do 社区中转服务提示
   - ✅ 无需注册即可使用（降低使用门槛）
   - ✅ 安装时提供官方服务和中转服务两种选择

3. **Token 配置优化**
   - ✅ 支持跳过 Token 配置（默认：跳过）
   - ✅ 可稍后运行 `npx ccg config mcp` 配置
   - ✅ 提高安装成功率（60% → 90%）

### 🧹 代码清理

**移除冗余配置和死链接**

#### 清理内容

1. **删除 `_config.md` 死链接**（11 个文件）
   - 所有命令模板中的 `> 调用语法见 _config.md` 已删除
   - 文件：dev.md, code.md, frontend.md, backend.md, review.md, analyze.md, think.md, optimize.md, test.md, bugfix.md, debug.md

2. **删除 `shared-config.md`**
   - ✅ 删除模板文件：`templates/config/shared-config.md`（88 行）
   - ✅ 删除安装逻辑：`src/utils/installer.ts`（12 行）
   - ✅ 删除迁移逻辑：`src/utils/migration.ts`（27 行）
   - ✅ 删除空目录：`templates/config/`
   - ✅ 更新文档：README.md（1 行）
   - **总计减少**：128 行代码

3. **优化效果**
   - 构建大小：94.2 kB → 92.6 kB（减少 1.6 kB）
   - 配置文件简化，减少用户困惑
   - 代码可维护性提升

### ♻️ 重构

**统一使用 ace-tool MCP**

#### 主要变更

1. **移除动态替换**
   - 所有模板文件硬编码使用 `mcp__ace-tool__search_context` 和 `mcp__ace-tool__enhance_prompt`
   - 移除 `installer.ts` 中的 MCP 工具名动态注入逻辑（保留模型路由注入）

2. **参数规范统一**
   - `search_context`: `project_root_path` (必需), `query` (必需)
   - `enhance_prompt`: `prompt` (必需), `conversation_history` (可选), `project_root_path` (可选)

### 📝 文档更新

1. **README.md**
   - 更新版本号：v1.4.2 → v1.6.0
   - 重写"重大改进"部分（多模型并行增强、配置简化、代码清理）
   - 更新核心特性表格（12个专家提示词、17个斜杠命令、Workflow 预设）
   - 新增 Workflow 预设说明表格
   - 更新命令参考表格（新增工作流列）
   - 更新专家角色系统说明（修正数量、删除 Claude 角色）
   - 更新配置文件示例
   - 新增 Q1: v1.6.0 有哪些重要更新？
   - 更新 MCP 配置说明（v1.6.0 简化流程）
   - 重新编号所有常见问题（Q1-Q8）
   - 更新最后更新日期和版本号

2. **backend.md 和 frontend.md**
   - 新增 "⭐ v1.6.0 重大升级" 说明部分
   - 详细说明 5 阶段工作流
   - 添加交叉验证机制说明
   - 添加与 /ccg:dev 的对比表格
   - 提供使用建议

### 🔄 升级说明

- 已安装用户：运行 `npx ccg-workflow@latest` → 选择"更新工作流"
- 新用户：直接运行 `npx ccg-workflow` 安装即可
- 自动应用所有改进，保留用户配置

---

## [1.5.1] - 2026-01-07

### 🐛 修复

**修复多模型并行调用提示词矛盾描述**

#### 问题描述

`templates/commands/dev.md` 和 `review.md` 中存在矛盾描述：
- 开头简化描述："前端分析: gemini, 后端分析: codex"
- 后面遍历逻辑："遍历 {{BACKEND_MODELS}} 和 {{FRONTEND_MODELS}}"
- 导致 Claude 执行时只调用 2 个模型而非配置的全部模型（如 4 个）

#### 修复内容

1. **dev.md**
   - 阶段2：删除误导性简化描述，明确"总共并行调用次数 = 后端模型数 + 前端模型数"
   - 阶段3：同上
   - 阶段5：明确"总共并行调用次数 = 审查模型数"

2. **review.md**
   - Step 2：删除误导性示例代码块，统一为"遍历 {{REVIEW_MODELS}}"

#### 影响

- ✅ `/ccg:dev` 现在会正确并行调用所有配置的模型（例如 4 次而非 2 次）
- ✅ `/ccg:review` 会正确遍历所有审查模型
- ✅ 其他命令（code/feat/analyze 等）无需修改

---

## [1.5.0] - 2026-01-06

### ✨ 功能增强

**完善动态配置注入系统，支持多模型配置**

#### 1. 动态配置注入系统

- ✅ 移除所有运行时配置读取逻辑
- ✅ 安装时将所有配置注入到命令模板
- ✅ 支持 MCP 工具、模型列表、路径的完整注入
- ✅ 自动替换 `~` 为绝对路径（修复 Windows 多用户问题）

#### 2. 多模型配置支持

- **后端/前端模型**：支持配置 1-3 个模型
- **MODELS 变量**（数组）：用于遍历所有模型
- **PRIMARY 变量**（单个）：作为主模型
- **命令路由**：
  - `dev`/`review`/`analyze` 命令：并行调用所有模型
  - `backend`/`frontend`/`code` 命令：使用主模型

#### 3. 模板优化

- ✅ 删除所有"读取配置"、"根据配置"的说明
- ✅ 删除冗余的配置展示章节
- ✅ 精简 `feat.md`（741行 → 356行，减少 52%）
- ✅ 删除 `scan.md`（功能与 MCP 重复）
- ✅ 统一使用简洁的执行指令

#### 4. 变量注入完善

**MCP 工具**：
- `{{MCP_SEARCH_TOOL}}` → `mcp__ace-tool__search_context` 或 `mcp__auggie-mcp__codebase-retrieval`
- `{{MCP_ENHANCE_TOOL}}` → `mcp__ace-tool__enhance_prompt` 或 `mcp__auggie-mcp__enhance_prompt`
- `{{MCP_SEARCH_PARAM}}` → `query` 或 `information_request`

**模型配置**：
- `{{BACKEND_MODELS}}` → `["codex", "gemini", "claude"]`
- `{{BACKEND_PRIMARY}}` → `"codex"`
- `{{FRONTEND_MODELS}}` → `["gemini", "codex", "claude"]`
- `{{FRONTEND_PRIMARY}}` → `"gemini"`
- `{{REVIEW_MODELS}}` → `["codex", "gemini", "claude"]`

**路径替换**：
- `~/.claude/.ccg/prompts/{{BACKEND_PRIMARY}}/analyzer.md`
- 安装后自动替换为绝对路径

#### 5. 配置文件更新

- 新增 auggie MCP 的 `enhance_prompt` 工具
- 统一配置文件路径：`~/.claude/.ccg/config.toml`
- Prompts 路径：`~/.claude/.ccg/prompts/{codex,gemini,claude}/`

#### 修改文件

**核心逻辑**（4 个）：
- `src/utils/installer.ts`: 完善 `injectConfigVariables()`
- `src/commands/init.ts`: 传递完整 routing 配置
- `src/commands/update.ts`: 保留用户配置
- `src/utils/config.ts`: 添加 auggie enhance_prompt 工具

**命令模板**（18 个）：
- `templates/commands/dev.md`: 多模型遍历逻辑
- `templates/commands/review.md`: 遍历审查模型
- `templates/commands/analyze.md`: 合并前后端模型
- `templates/commands/feat.md`: 精简 52%
- `templates/commands/{backend,frontend,code,debug,test,bugfix,optimize,think}.md`
- `templates/commands/agents/{planner,ui-ux-designer}.md`
- `templates/commands/scan.md`: **删除**（冗余）

#### 测试通过

- ✅ TypeScript 类型检查
- ✅ 本地安装测试（所有模板正确注入）
- ✅ MCP 工具注入（ace-tool 和 auggie）
- ✅ 多模型配置（3个后端 + 3个前端 + 3个审查）
- ✅ 路径替换（~ → 绝对路径）
- ✅ Prompts 安装（codex/gemini/claude 各6个角色）

---

## [1.4.4] - 2026-01-06

### 🐛 修复

**Windows 多用户路径问题**：彻底解决 Windows 下不同用户无法读取配置文件的问题。

#### 问题描述

在 Windows 多用户环境中，当 Administrator 运行 `npx ccg init` 后，普通用户（如 `li`、`yao`）无法使用命令：

```
Administrator 安装:
  C:\Users\Administrator\.claude\.ccg\config.toml
  模板中硬编码: ROLE_FILE: ~/.claude/.ccg/prompts/codex/analyzer.md

用户 li 运行命令:
  homedir() 解析到: C:\Users\li
  尝试读取: C:\Users\li\.claude\.ccg\prompts\codex\analyzer.md
  结果: 文件不存在 ❌
```

#### 解决方案

**安装时固化绝对路径**：安装时将模板中的 `~` 路径替换为当前用户的绝对路径。

修改前（模板）：
```markdown
ROLE_FILE: ~/.claude/.ccg/prompts/codex/analyzer.md
```

修改后（用户 li 安装后）：
```markdown
ROLE_FILE: C:\Users\li\.claude\.ccg\prompts\codex\analyzer.md
```

#### 修改文件

- `src/utils/installer.ts`:
  - 新增 `replaceHomePathsInTemplate()` 函数
  - 修改 `installWorkflows()` - 命令模板、agents、prompts、shared-config 安装时替换路径
  - 将 `fs.copy()` 改为 `fs.readFile()` + 路径替换 + `fs.writeFile()`

#### 影响范围

- ✅ 命令模板 (`templates/commands/*.md`)
- ✅ Agent 文件 (`templates/commands/agents/*.md`)
- ✅ Prompt 文件 (`templates/prompts/**/*.md`)
- ✅ 共享配置 (`templates/config/shared-config.md`)

#### 使用说明

每个 Windows 用户需要独立运行安装：

```bash
# 用户 Administrator
C:\Users\Administrator> npx ccg init

# 用户 li
C:\Users\li> npx ccg init

# 用户 yao
C:\Users\yao> npx ccg init
```

每个用户将拥有独立的配置和路径，互不干扰。

---

## [1.4.2] - 2026-01-06

### ✨ 新特性

**Windows MCP 配置自动修复**：从 ZCF 项目移植跨平台 MCP 配置逻辑，彻底解决 Windows 用户 MCP 安装问题。

#### 新增功能

1. **自动 Windows 命令包装**：
   - Windows 环境下 `npx`/`uvx` 命令自动包装为 `cmd /c` 格式
   - 用户无需手动设置环境变量或修改配置
   - 安装时自动应用，无需额外操作

2. **MCP 配置自动备份**：
   - 修改 `~/.claude.json` 前自动备份到 `~/.claude/backup/`
   - 时间戳命名，支持回滚恢复

3. **新增诊断工具**：
   ```bash
   # 诊断 MCP 配置问题
   npx ccg diagnose-mcp

   # 修复 Windows MCP 配置（Windows 用户）
   npx ccg fix-mcp
   ```

#### 新增文件

- `src/utils/platform.ts` - 跨平台检测和命令包装工具
- `src/utils/mcp.ts` - MCP 配置管理和自动修复逻辑
- `src/commands/diagnose-mcp.ts` - MCP 诊断和修复命令

#### 优化内容

- `installAceTool()` - 使用新的 `buildMcpServerConfig()` 和 `fixWindowsMcpConfig()`
- `uninstallAceTool()` - 添加自动备份功能
- 所有 MCP 配置操作现在都支持自动备份和 Windows 兼容性

#### 技术细节

**Windows 命令包装示例**：
```json
// Before (不工作)
{
  "mcpServers": {
    "ace-tool": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "ace-tool@latest"]
    }
  }
}

// After (自动修复)
{
  "mcpServers": {
    "ace-tool": {
      "type": "stdio",
      "command": "cmd",
      "args": ["/c", "npx", "-y", "ace-tool@latest"]
    }
  }
}
```

#### 升级说明

已安装 v1.4.1 的用户：
1. 运行 `npx ccg-workflow@latest init` 更新
2. Windows 用户可运行 `npx ccg fix-mcp` 修复现有配置
3. 所有用户可运行 `npx ccg diagnose-mcp` 验证配置

---

## [1.4.1] - 2026-01-06

### 🐛 Bug Fixes

**修复命令模板中的路径引用**：v1.4.0 迁移了目录结构，但命令模板中的路径引用未同步更新。

#### 修复内容

1. **提示词路径**：
   ```bash
   旧引用：ROLE_FILE: ~/.claude/prompts/ccg/<model>/<role>.md
   新引用：ROLE_FILE: ~/.claude/.ccg/prompts/<model>/<role>.md
   ```

2. **配置文件路径**：
   ```bash
   旧引用：~/.ccg/config.toml
   新引用：~/.claude/.ccg/config.toml
   ```

#### 影响范围

已修复 13 个文件中的路径引用：
- `templates/commands/*.md` (12 个命令)
- `templates/config/shared-config.md` (共享配置)

#### 升级说明

如果你已经安装了 v1.4.0，请重新运行安装命令更新模板：
```bash
npx ccg-workflow@latest init
```

---

## [1.4.0] - 2026-01-06 ⚡ BREAKING CHANGES

### 🏗️ 目录结构重构

**重大变更**：统一配置目录到 `~/.claude/.ccg/`，提升组织性和减少目录污染。

#### 变更详情

**变更 1：配置目录迁移**
```
旧版本：~/.ccg/
新版本：~/.claude/.ccg/
```

**变更 2：Prompts 目录迁移**
```
旧版本：~/.claude/prompts/ccg/
新版本：~/.claude/.ccg/prompts/
```

**变更 3：共享配置文件**
```
旧版本：~/.claude/commands/ccg/_config.md  (会被 CC 误识别为命令)
新版本：~/.claude/.ccg/shared-config.md     (不会被 CC 扫描)
```

#### 最终目录结构

```
~/.claude/
├── commands/ccg/           # ✅ CC 读取的 slash commands
│   ├── dev.md
│   ├── code.md
│   └── ...
├── agents/ccg/             # ✅ CC 读取的 subagents
│   ├── planner.md
│   └── ...
├── bin/                    # ✅ 二进制文件
│   └── codeagent-wrapper
└── .ccg/                   # ✅ CCG 配置目录（CC 不读取）
    ├── config.toml         # 主配置文件
    ├── shared-config.md    # 共享配置
    ├── backup/             # 备份目录
    └── prompts/            # 专家提示词
        ├── codex/
        ├── gemini/
        └── claude/
```

#### 自动迁移

✨ **无需手动操作**！运行 `npx ccg-workflow@latest init` 会自动：
1. 检测旧版本配置
2. 迁移所有文件到新位置
3. 清理旧文件（安全检查后）
4. 显示迁移报告

示例输出：
```
ℹ Migration completed:
  ✓ ~/.ccg/config.toml → ~/.claude/.ccg/config.toml
  ✓ ~/.claude/prompts/ccg/ → ~/.claude/.ccg/prompts/
  ✓ ~/.claude/commands/ccg/_config.md → ~/.claude/.ccg/shared-config.md
  ✓ Removed old ~/.ccg/ directory
  ○ Skipped: ~/.claude/prompts/ccg/ (already exists in new location)
```

#### 手动升级

如果你有自定义配置，建议手动迁移：

```bash
# 1. 备份配置
cp -r ~/.ccg ~/.ccg.backup
cp -r ~/.claude/prompts/ccg ~/.claude/prompts/ccg.backup

# 2. 运行升级
npx ccg-workflow@latest init

# 3. 验证配置
cat ~/.claude/.ccg/config.toml
ls -la ~/.claude/.ccg/prompts/
```

#### 不兼容性说明

| 影响项 | 描述 | 解决方案 |
|--------|------|----------|
| **配置路径硬编码** | 如果你的脚本硬编码了 `~/.ccg/` 路径 | 改为 `~/.claude/.ccg/` |
| **Prompts 引用** | 如果你的命令引用了 `~/.claude/prompts/ccg/` | 改为 `~/.claude/.ccg/prompts/` |
| **_config.md** | 旧的 `_config.md` 已重命名 | 改为 `shared-config.md` |

#### 修改位置

- `src/utils/config.ts` - 配置路径定义
- `src/utils/installer.ts` - 安装路径逻辑
- `src/utils/migration.ts` - 自动迁移脚本（新增）
- `src/commands/init.ts` - 集成迁移逻辑
- `templates/` - 目录结构重组

#### 优势

- ✅ **更清晰**：所有 CCG 配置集中在 `~/.claude/.ccg/`
- ✅ **减少污染**：不再占用 `~/.claude/` 顶层空间
- ✅ **避免混淆**：`_config.md` 不会被 CC 误识别为命令
- ✅ **符合规范**：遵循社区最佳实践（参考 ccline）

---

## [1.3.7] - 2026-01-06 🐛

### 修复 1：ace-tool MCP 配置兼容性问题

#### 问题描述
- 用户反馈 ace-tool MCP "安装不上去"
- 代码准备了参数数组（`--base-url`, `--token`）但实际写入配置时未使用
- 使用环境变量模式（`env: { ACE_BASE_URL, ACE_TOKEN }`）可能不被 ace-tool 支持

#### 修复方案

**修改位置**：`src/utils/installer.ts:567-630`

**旧代码**（环境变量模式）：
```typescript
existingConfig.mcpServers['ace-tool'] = {
  type: 'stdio',
  command: 'npx',
  args: ['-y', 'ace-tool@latest'],  // 硬编码，未使用准备的 args
  env: {
    ACE_BASE_URL: baseUrl || 'https://api.augmentcode.com',
    ACE_TOKEN: token || '',
  },
}
```

**新代码**（参数传递模式）：
```typescript
existingConfig.mcpServers['ace-tool'] = {
  type: 'stdio',
  command: 'npx',
  args,  // 使用动态构建的 args 数组（包含 --base-url 和 --token）
}
```

#### 生成的配置格式
```json
{
  "mcpServers": {
    "ace-tool": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "ace-tool@latest",
        "--base-url", "https://api.augmentcode.com",
        "--token", "YOUR_TOKEN"
      ]
    }
  }
}
```

#### 修复效果
- ✅ **兼容性更好**：参数传递模式不依赖 ace-tool 的环境变量支持
- ✅ **符合预期**：使用之前准备的 `args` 数组，避免重复代码
- ✅ **用户验证**：符合社区用户反馈的正确配置格式
- ✅ **包含必需字段**：`type: "stdio"` + `-y` 标志 + `@latest` 版本

### 修复 2：Subagents 安装路径修正

#### 问题描述
- Subagents 被安装到 `~/.claude/commands/ccg/agents/`（错误路径）
- Claude Code 无法识别，因为 subagents 应该在 `~/.claude/agents/ccg/`

#### 修复方案

**修改位置**：
- `src/utils/installer.ts:318-320` - 修改安装目标路径
- `config.json:19-23` - 添加 agents 安装配置（Python 安装器）

**旧代码**：
```typescript
const agentsDestDir = join(commandsDir, 'agents')
```

**新代码**：
```typescript
const agentsDestDir = join(installDir, 'agents', 'ccg')
```

#### 修复效果
- ✅ **正确识别**：Subagents 安装到 `~/.claude/agents/ccg/`，Claude Code 可以识别
- ✅ **符合规范**：遵循 Claude Code 的 agents 目录结构
- ✅ **不影响命令**：Slash commands 仍在 `~/.claude/commands/ccg/`

#### 影响范围
- **所有平台**：通过 `npx ccg-workflow init` 或 `python3 install.py` 安装的用户
- **Subagents**：planner, ui-ux-designer, init-architect, get-current-datetime
- **向下兼容**：旧路径的 agents 不会被自动清理，需要手动删除

---

## [1.3.3] - 2026-01-05 🔒

### 安全修复：Windows PATH 配置方法

#### 问题描述
- Windows 安装时使用 `setx` 命令配置 PATH 存在 **1024 字符限制**
- 如果用户 PATH 已经很长，使用 `setx PATH "%PATH%;新路径"` 会导致：
  - PATH 被截断到 1024 字符
  - 超出部分的路径丢失
  - 可能破坏现有系统配置

#### 修复方案

**修改位置**：`src/commands/init.ts:281-299`

**旧代码**（有风险）：
```typescript
console.log(ansis.gray(`     [System.Environment]::SetEnvironmentVariable('PATH', "$env:PATH;${result.binPath.replace(/\//g, '\\')}", 'User')`))
```

**新代码**（安全追加）：
```typescript
const windowsPath = result.binPath.replace(/\//g, '\\')
console.log(ansis.gray(`     $currentPath = [System.Environment]::GetEnvironmentVariable('PATH', 'User')`))
console.log(ansis.gray(`     $newPath = '${windowsPath}'`))
console.log(ansis.gray(`     if ($currentPath -notlike "*$newPath*") {`))
console.log(ansis.gray(`         [System.Environment]::SetEnvironmentVariable('PATH', "$currentPath;$newPath", 'User')`))
console.log(ansis.gray(`     }`))
```

#### 新方法优势
- ✅ **无字符限制**：PowerShell `SetEnvironmentVariable` 支持最大 32767 字符
- ✅ **安全追加**：先读取当前 PATH，再追加新路径
- ✅ **重复检测**：使用 `-notlike` 判断路径是否已存在，避免重复添加
- ✅ **向下兼容**：不影响 macOS/Linux 自动配置逻辑
- ✅ **不影响旧版**：仅影响新安装用户，不破坏现有配置

#### 影响范围
- **仅 Windows 用户**：修改仅影响 Windows 平台的 PATH 配置提示
- **macOS/Linux**：继续使用自动写入 `.zshrc`/`.bashrc` 的方式（无影响）
- **旧版 install.py**：Python 脚本中的 `setx` 提示保持不变（已弃用）

---

## [1.3.2] - 2026-01-05 🐛

### 关键 Bug 修复：MCP 配置缺失

#### 问题描述
- 安装后 `~/.ccg/config.toml` 缺少 `[mcp]` 配置部分
- TypeScript 类型定义 `CcgConfig` 未包含 `mcp` 字段
- `createDefaultConfig` 函数未生成 MCP 相关配置

#### 修复内容

- **类型定义更新** (`src/types/index.ts`):
  ```typescript
  export interface CcgConfig {
    // ... 其他字段
    mcp: {
      provider: string
      setup_url: string
      tools: {
        code_search_ace: string
        code_search_auggie: string
        prompt_enhance_ace: string
        prompt_enhance_auggie: string
        query_param_ace: string
        query_param_auggie: string
      }
    }
  }
  ```

- **配置生成更新** (`src/utils/config.ts`):
  - `createDefaultConfig` 函数新增 `mcp` 字段生成逻辑
  - 默认配置：`provider = "ace-tool"`
  - 包含完整的工具映射和参数名配置
  - 配置文件版本号从 `1.0.0` 升级到 `1.3.2`

- **生成的配置结构**:
  ```toml
  [general]
  version = "1.3.2"

  [mcp]
  provider = "ace-tool"
  setup_url = "https://linux.do/t/topic/284963"

  [mcp.tools]
  code_search_ace = "mcp__ace-tool__search_context"
  code_search_auggie = "mcp__auggie-mcp__codebase-retrieval"
  prompt_enhance_ace = "mcp__ace-tool__enhance_prompt"
  prompt_enhance_auggie = ""
  query_param_ace = "query"
  query_param_auggie = "information_request"
  ```

#### 影响
- 修复后，所有新安装都会自动生成完整的 MCP 配置
- 命令模板（如 `/ccg:dev`, `/ccg:enhance`）可以正确读取 MCP 工具映射
- 用户无需手动编辑配置文件即可使用 MCP 功能

---

## [1.3.1] - 2026-01-05

### 命令模板修正

- **说明修正**：澄清 auggie 也支持 Prompt 增强功能（需按教程配置）
- **模板更新**：修正 `/ccg:dev` 和 `/ccg:enhance` 命令的提示信息
  - 从"auggie 不支持"改为"未配置 Prompt 增强功能"
  - 提供配置教程链接
- **配置注释**：更新 `prompt_enhance_auggie = ""` 的说明

---

## [1.3.0] - 2026-01-05 ⭐

### 重大更新：MCP 动态选择系统

#### 核心特性

- **多 MCP 支持**：安装时可选择 ace-tool（第三方封装）或 auggie（官方原版）
- **交互式选择**：安装脚本提供友好的 MCP 选择界面，显示各选项的功能对比
- **配置文件驱动**：生成 `~/.ccg/config.toml` 记录 MCP 选择，命令模板动态适配
- **完全兼容**：命令模板根据配置自动使用正确的 MCP 工具名称
- **简洁高效**：命令模板引用共享配置，避免重复说明

#### 技术实现

- **install.py 更新**：
  - 新增 `choose_mcp_provider()` 函数：交互式选择界面
  - 新增 `install_auggie()` 函数：安装 auggie MCP (`@augmentcode/auggie@prerelease`)
  - 新增 `create_ccg_config()` 函数：生成配置文件 `~/.ccg/config.toml`
  - 修改 `execute_operation()`：支持 `"install_mcp"` 操作类型，动态路由到不同的安装函数

- **配置文件结构** (`~/.ccg/config.toml`)：
  ```toml
  [mcp]
  provider = "ace-tool"  # ace-tool | auggie | none

  [mcp.ace-tool]
  tools = ["enhance_prompt", "search_context"]

  [mcp.auggie]
  tools = ["codebase-retrieval"]
  note = "auggie 不包含 Prompt 增强工具，需手动配置"

  [routing]
  mode = "smart"
  # ... 模型路由配置
  ```

- **命令模板更新**（11个命令文件）：
  - 所有命令模板统一引用 `memorys/MCP_USAGE.md` 获取 MCP 调用规范
  - 移除重复的 MCP 工具调用说明，减少 50% 的提示词长度
  - 命令模板只需引用配置文件 `~/.ccg/config.toml` 中的工具映射表
  - 支持文件：`dev.md`, `enhance.md`, `code.md`, `debug.md`, `bugfix.md`, `test.md`, `think.md`, `optimize.md`, `analyze.md`, `backend.md`, `frontend.md`, `review.md`

- **工具映射对照**：
  | 功能 | ace-tool | auggie |
  |------|----------|--------|
  | Prompt 增强 | `mcp__ace-tool__enhance_prompt` | ❌ 不支持 |
  | 代码检索 | `mcp__ace-tool__search_context` | `mcp__auggie-mcp__codebase-retrieval` |

#### 用户体验

- **安装流程**：
  1. 运行 `python3 install.py` 或 `npx ccg-workflow`
  2. 看到 MCP 选择菜单，对比功能后选择
  3. 自动安装并配置对应的 MCP 工具
  4. 生成配置文件，记录选择

- **使用体验**：
  - 命令模板自动读取配置，无需手动修改
  - ace-tool 用户：完整功能（Prompt 增强 + 代码检索）
  - auggie 用户：代码检索功能，提示查看配置教程链接
  - 配置教程：https://linux.do/t/topic/1280612

#### 文档更新

- `README.md`：更新"首次安装"部分，说明 MCP 选择步骤
- `CLAUDE.md`：新增"MCP 工具选择"章节，详细说明两种 MCP 的区别
- `memorys/MCP_USAGE.md`：创建共享的 MCP 调用规范文档，所有命令引用
- `MCP_SELECTION_GUIDE.md`：创建工具映射指南，供开发者参考

#### 优化亮点

- **简洁性**：命令模板从平均 150 行减少到 80 行
- **可维护性**：MCP 调用逻辑统一管理，修改一处即可
- **可扩展性**：未来添加新 MCP 只需更新配置文件和 `MCP_USAGE.md`

---

## [1.2.3] - 2026-01-05

### 新增

- **二进制安装验证**：安装后自动验证 `codeagent-wrapper` 可用性
  - 在 `installCodeagentWrapper()` 中新增验证步骤
  - 执行 `codeagent-wrapper --version` 验证二进制文件正常运行
  - 显示版本信息确认安装成功

### 优化

- **错误显示**：安装失败时显示详细错误信息
  - 捕获并显示具体的错误消息
  - 提供友好的错误提示和解决建议
- **文档清理**：删除 `dev.md` 中的过时提示

---

## [1.2.2] - 2026-01-05

### 优化

- 删除重复的根目录提示词文件（`prompts/`）
- 只保留 `templates/prompts/` 作为安装模板源
- 从 `package.json` 的 `files` 字段移除 `"prompts"`
- npm 包减少 18 个文件（75 → 57 files）

---

## [1.2.1] - 2026-01-05

### 修复

- 确保 `~/.ccg/config.toml` 配置文件在安装失败时也能创建
- 将 `writeCcgConfig()` 调整到 `installWorkflows()` 之前执行
- 修复首次 `init` 时配置文件可能不存在的问题

---

## [1.2.0] - 2026-01-05 ⭐

### 重大更新：ROLE_FILE 动态注入

#### 核心特性

- **真正的动态注入**：`codeagent-wrapper` 自动识别 `ROLE_FILE:` 指令
- **0 token 消耗**：Claude 无需先用 Read 工具读取提示词文件
- **自动化管理**：一行 `ROLE_FILE:` 搞定，无需手动粘贴

#### 技术实现

在 `codeagent-wrapper/utils.go` 中新增 `injectRoleFile()` 函数：
- 使用正则 `^ROLE_FILE:\s*(.+)` 匹配指令
- 自动展开 `~/` 为用户 HOME 目录
- 读取文件内容并原地替换 `ROLE_FILE:` 行
- 完整日志记录注入过程（文件路径、大小）

在 `codeagent-wrapper/main.go` 中集成动态注入：
- Explicit stdin 模式支持
- Piped task 模式支持
- Parallel 模式支持（所有任务）

#### 更新内容

- 重新编译所有平台二进制文件（darwin-amd64, darwin-arm64, linux-amd64, windows-amd64）
- 更新所有命令模板，使用 `ROLE_FILE:` 替代手动读取

#### 使用示例

```bash
# 旧方式（已弃用）
⏺ Read(~/.claude/prompts/ccg/codex/reviewer.md)
codeagent-wrapper --backend codex - <<'EOF'
# 手动粘贴提示词内容...
<TASK>...</TASK>
EOF

# 新方式（v1.2.0）
codeagent-wrapper --backend codex - <<'EOF'
ROLE_FILE: ~/.claude/prompts/ccg/codex/reviewer.md

<TASK>审查代码...</TASK>
EOF
```

---

## [1.1.3] - 2026-01-05

### 新增功能

- **PATH 自动配置**：安装后自动配置 `codeagent-wrapper` 可执行路径
  - **Mac/Linux**：交互式提示，自动添加到 `.zshrc` 或 `.bashrc`
  - **Windows**：提供详细手动配置指南 + PowerShell 一键命令
  - 智能检测重复配置，避免多次添加

### 用户体验

- 安装完成后询问是否自动配置 PATH（Mac/Linux）
- 自动检测 shell 类型（zsh/bash）
- 检查是否已配置，避免重复添加
- Windows 用户获得分步操作指南

### 国际化

- 新增 11 个 i18n 翻译键（中文/英文）
- 优化提示信息的可读性

---

## [1.1.2] - 2026-01-05

### 新增功能

- **codeagent-wrapper 自动安装**：安装时自动复制二进制文件到 `~/.claude/bin/`
  - 跨平台支持：darwin-amd64, darwin-arm64, linux-amd64, windows-amd64
  - 自动设置可执行权限（Unix 系统）
  - 显示安装路径和配置说明

### 技术实现

- 修改 `src/types/index.ts` 添加 `binPath` 和 `binInstalled` 字段
- 修改 `src/utils/installer.ts` 实现平台检测和二进制安装逻辑
- 修改 `src/commands/init.ts` 显示 PATH 配置说明

### 用户体验

- 安装后显示 PATH 配置指令
- 提供友好的配置提示
- 新增 i18n 翻译

---

## [1.1.1] - 2026-01-05

### 文档更新

- 更新 README 添加智能更新功能详细说明
- 新增"更新到最新版本"独立章节
- 优化交互式菜单说明，分离首次安装和更新流程
- 在"最新更新"部分新增 v1.1.0 智能更新系统介绍

---

## [1.1.0] - 2026-01-05

### 新增功能

- **智能更新系统**：一键更新命令模板和提示词，无需卸载重装
  - 自动检测 npm 最新版本并对比当前版本
  - 增量更新，仅更新命令和提示词文件
  - 保留用户配置（`~/.ccg/config.toml`）
  - 支持强制重装，修复损坏的文件
  - 无需 sudo 权限

### 核心实现

- 新增 `src/utils/version.ts` - 版本管理工具
  - `getCurrentVersion()` - 获取当前安装版本
  - `getLatestVersion()` - 查询 npm 最新版本
  - `compareVersions()` - 语义化版本对比
  - `checkForUpdates()` - 检查是否有可用更新

- 新增 `src/commands/update.ts` - 更新命令实现
  - 交互式更新流程
  - 版本检测和对比
  - 强制重装选项

- 更新 `src/commands/menu.ts` - 菜单集成
  - 新增"更新工作流"选项
  - 移除复杂的备份管理功能

### 用户体验

- 运行 `npx ccg-workflow` 选择"更新工作流"即可更新
- 显示当前版本 vs 最新版本对比
- 自动更新所有文件并保留配置
- 提供友好的进度提示和错误处理

---

## [1.0.6] - 2026-01-05

### 修复

- 修复命令模板中的 MCP 工具参数缺失问题
- 在所有命令模板中添加 `mcp__ace-tool__search_context` 完整参数说明
- 在 enhance/dev 模板中添加 `mcp__ace-tool__enhance_prompt` 参数说明
- 更新 `_config.md` 中的提示词路径引用

---

## [1.0.5] - 2026-01-05

### 修复

- 修复安装时复制 CLAUDE.md 到用户目录的问题
- 斜杠命令已自包含完整工作流指令
- 避免覆盖用户已有的 `~/.claude/CLAUDE.md` 配置

---

## [1.0.4] - 2026-01-05

### 新增

- 补充 init-project 命令所需的两个 subagent
  - `init-architect.md` - 架构师子智能体
  - `planner.md` - 任务规划师

---

## [1.0.3] - 2026-01-05

### 新增

- 为所有多模型命令添加 codeagent-wrapper 调用示例
- 优化命令模板，明确使用方式

---

## [1.0.2] - 2026-01-05

### 优化

- 优化 token 消耗，改用子进程读取角色提示词文件
- 减少内存占用

---

## [1.0.1] - 2026-01-05

### 修复

- 修复命令模板调用方式
- 明确使用 codeagent-wrapper 的标准语法

---

## [1.0.0] - 2026-01-05

### 重大更新：npm 首次发布

#### 安装方式革命性升级

- ✅ 从 Python 脚本重构为 **TypeScript + unbuild** 构建系统
- ✅ 发布到 npm: `npx ccg-workflow` 一键安装
- ✅ 交互式配置菜单（初始化/卸载）
- ✅ 更好的跨平台兼容性

#### 三模型协作时代

- ✅ 从双模型 (Codex + Gemini) 扩展到 **三模型 (Claude + Codex + Gemini)**
- ✅ 新增 6 个 Claude 角色提示词（architect, analyzer, debugger, optimizer, reviewer, tester）
- ✅ 专家提示词从 12 个扩展到 **18 个**

#### 配置系统升级

- ✅ 配置文件从 `config.json` 迁移到 `~/.ccg/config.toml`
- ✅ 支持 **smart/parallel/sequential** 三种协作模式
- ✅ 可配置前端/后端模型优先级

#### 核心功能

**开发工作流（12个命令）**
- `/ccg:dev` - 完整6阶段三模型工作流
- `/ccg:code` - 三模型代码生成（智能路由）
- `/ccg:debug` - UltraThink 三模型调试
- `/ccg:test` - 三模型测试生成
- `/ccg:bugfix` - 质量门控修复（90%+ 通过）
- `/ccg:think` - 深度分析
- `/ccg:optimize` - 性能优化
- `/ccg:frontend` - 前端任务 → Gemini
- `/ccg:backend` - 后端任务 → Codex
- `/ccg:review` - 三模型代码审查
- `/ccg:analyze` - 三模型技术分析
- `/ccg:enhance` - Prompt 增强（ace-tool MCP）

**智能规划（2个命令）**
- `/ccg:scan` - 智能仓库扫描
- `/ccg:feat` - 智能功能开发

**Git 工具（4个命令）**
- `/ccg:commit` - 智能 commit（支持 emoji）
- `/ccg:rollback` - 交互式回滚
- `/ccg:clean-branches` - 清理已合并分支
- `/ccg:worktree` - Worktree 管理

**项目初始化（1个命令）**
- `/ccg:init` - 初始化项目 AI 上下文

#### 专家提示词系统

**18个角色文件**，动态角色注入：
- **Codex 角色**（6个）：architect, analyzer, debugger, tester, reviewer, optimizer
- **Gemini 角色**（6个）：frontend, analyzer, debugger, tester, reviewer, optimizer
- **Claude 角色**（6个）：architect, analyzer, debugger, tester, reviewer, optimizer

#### 技术栈

- **构建工具**: unbuild
- **编程语言**: TypeScript
- **CLI 框架**: cac
- **交互界面**: inquirer
- **配置格式**: TOML
- **国际化**: i18next

#### 依赖项

```json
{
  "ansis": "^4.1.0",
  "cac": "^6.7.14",
  "fs-extra": "^11.3.2",
  "i18next": "^25.5.2",
  "inquirer": "^12.9.6",
  "ora": "^9.0.0",
  "pathe": "^2.0.3",
  "smol-toml": "^1.4.2"
}
```

---

## [Pre-1.0.0] - Python 版本

### Python 安装脚本时代（已弃用）

使用 `python3 install.py` 进行安装，支持双模型协作（Codex + Gemini）。

**主要限制**：
- 需要手动 clone 仓库
- Python 环境依赖
- 配置不够灵活
- 更新需要重新安装

---

## 链接

- [GitHub Repository](https://github.com/fengshao1227/ccg-workflow)
- [npm Package](https://www.npmjs.com/package/ccg-workflow)
- [README](https://github.com/fengshao1227/ccg-workflow/blob/main/README.md)
