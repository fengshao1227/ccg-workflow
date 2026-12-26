# skills-v2 (CCG Multi-Model Collaboration System)

> [根目录](../CLAUDE.md) > **skills-v2**

**Last Updated**: 2026-12-26 (v3.8.6)

> ⚠ 本文档部分章节（如 Slash Commands 表的模型列）仍是 v2.x 的描述；计数、版本、目录树已在 v3.8.0 按仓库实际校正。下方变更记录保留 v3.x 修复轨迹，完整历史见 [CHANGELOG.md](./CHANGELOG.md)。

---

## 变更记录 (Changelog)

> 完整变更历史请查看 [CHANGELOG.md](./CHANGELOG.md)

### 2026-12-26 (v3.8.6)
- 🔄 **APIONE 专属链接**：README（中英）和安装器 `signupUrl` 统一为 `https://apione.ai/?source=ccg-workflow`，测试锁定。这条链接由 APIONE 提供，替换了 v3.8.5 临时用的官网地址（中文 README 原来是 `/zh`）。

### 2026-12-25 (v3.8.5)
- ✨ **APIONE 赞助商**（88API 之后）：`src/utils/sponsors.ts` 第三项，id `apione`，`ANTHROPIC_BASE_URL=https://api.apione.ai`（**不带** `/v1`），Codex `base_url=https://api.apione.ai/v1`（Responses），`env_key=APIONE_API_KEY`。地址和变量名取自 APIONE 官方文档。README 用对方给的 340×112 logo：原图是透明底黑字，在 GitHub 深色模式下看不见，所以另生成白字版 `apione-dark.png`，用 `<picture>` 按配色切换。注册链接英文 README 和安装器用 `https://apione.ai`，中文 README 用 `https://apione.ai/zh`；对方没给邀请链接，以后给了要替换。假 key 请求三个端点都返回 401，真 key 没验证过。

### 2026-12-15 (v3.8.4)
- 🐛 **88API 注册链接**：域名从 `88api.ai` 改为 `88api.net`，链接是 `https://88api.net/sign-up?aff=hH2T`，README 和安装器都用这一条。原链接打开后停在 88api.ai。⚠ 88API 注册和推广都走 `.net`，别再写回 `.ai`。

### 2026-12-15 (v3.8.3)
- 🔄 **88API 换物料**：横幅改为 `assets/sponsors/88api.jpg`（1280×529，和其他家一样通栏显示），删掉方形 logo `88api.png`；`name` 改为「88API Token聚合平台」（CLI 中英文界面都显示这个名字）；`signupUrl` 和 README 链接统一为 `https://88api.ai/sign-up?aff=hH2T`，测试锁定这条链接；官网 `https://88api.net` 只写在 README 正文里。请求地址仍是 `https://api.88api.net`。

### 2026-12-15 (v3.8.2)
- ✨ **88API 赞助商**（ModelGo 之后，PackyCode / APIMart 保留）：`src/utils/sponsors.ts` 第二项，id `88api`，`ANTHROPIC_BASE_URL=https://api.88api.net`（**不带** `/v1`），Codex `base_url=https://api.88api.net/v1`。⚠ 环境变量名不能以数字开头，所以 `env_key` 是 `API88_API_KEY`，不是由 id 拼出来的。Codex 配置里写的是 `[model_providers.88api]`，codex-cli 0.170.0 的 `--strict-config` 已实测接受。README 用对方提供的 512×512 方形 logo（`assets/sponsors/88api.png`），用 `<img width="128">` 缩小显示；注册链接中英 README 和安装器都用 `?utm_source=ccg-workflow`。用假 key 请求 `/v1/messages`、`/v1/responses`、`/v1/chat/completions` 都返回 401（这是 new-api 网关），用真 key 的请求还没有验证过。

### 2026-12-12 (v3.8.1)
- 🐛 **DSH 0.2.2 拒绝加载 dsh-ccg**：DSH 0.2.2 的 `dsh-app-boot` 加载插件前逐个检查 `@deepseek-ai/dsh-*` peer 范围，必须包含运行时版本；如果设了 `engines.dsh`，就只看它、不看 peers。不满足就提示「不兼容」，用户可以在 DSH 里承担风险强行豁免，豁免按 `包名@版本` 记录。修法：peer 上限 `<0.2.2-0` → `<0.2.3-0`，dsh-ccg 0.5.0 → 0.5.1，插件代码不变。⚠ **以后每支持一个 DSH 小版本，都要先在新版本上跑兼容测试，再改 peer 上限。**
- 🔄 `dsh-compat.yml` 矩阵加 `0.2.2-rc.5`。0.2.2 起 `dsh-client-ui-slots` 被打进 `dsh-web-frontend`，不再单独装进 node_modules，CI 额外装 `@deepseek-ai/dsh-client-ui-slots@$DSH_VERSION`；本地测试同理（`DSH_CLIENT_TEST_RUNTIME` 指向的运行时里要有它）。

### 2026-12-08 (v3.8.0)
- ⚠ **Node ≥ 22.22.2**（`^22.22.2 || ^24.15.0 || >=26`，inquirer 15 的下限），CI 跑 22 / 24；eslint 和 `lint` 脚本已删。依赖：TS 6.0.3、inquirer 15、cac 7、i18next 27、ora 10、vitest 5、@types/node 26。⚠ **inquirer 14+ 没有 `list` 类型**（抛 `Prompt type "list" is not registered`），一律用 `select`，default 传 choice 的 value 不是下标。⚠ cac 7 拒绝多余位置参数：`ccg menu` 靠默认命令的 `.alias('menu')`，未知命令由 `runCli` 捕获 CACError 打一行。⚠ vitest 5 下 `vitest run -- --coverage` 不出报告，用 `pnpm test --coverage`。
- ✨ **`ccg backup list|restore|prune` + 菜单 B**（`src/utils/backup.ts`、`src/commands/backup.ts`）：init / update / uninstall / codex-mode / dsh / 菜单写配置前调 `snapshotSafe()`，失败只警告。目录 `~/.claude/.ccg/backups/`（0700 / 0600），默认留 20 份，restore 前先拍 pre-restore 快照。⚠ **卸载清 `~/.claude/.ccg/` 时跳过 `backups`**（`installer.ts` 里 `name !== 'backups'`），别改回整目录删。`ccg update` 终于注册，没有 TTY 时拒绝运行。
- ✨ **各后端模型 + effort**：`[routing.models.<backend>]` 的 `model` / `effort` / `reviewEffort`（`src/utils/backend-models.ts`，选项表在 `model-selection.ts`）；没有条目时照读旧 `geminiModel` 等字段；`grok-composer-2.5-fast` 读配置时映射成 `grok-4.7-build-fast`（`RETIRED_MODELS`）。⚠ **模板统一用 `{{MODEL_FLAGS}}`**，逐行替换：写死后端的行只带该后端，`<a|b>` 行两者都带前缀，`$MODEL` 和 `--parallel` 行带全部用到的后端。旧的四个 `*_MODEL_FLAG` 占位符还认，别再新写。默认配置只渲染 `--gemini-model` / `--grok-model`，这样 5.17 之前的 wrapper 也能跑新模板。skill-router hook 复用安装器校验过的同一组参数（值已校验，不加引号）。
- ✨ **Wrapper `5.16.1` → `5.17.0`**：`--model` / `--effort` / `--review-effort`，可写 `backend=value`；`CODEAGENT_MODEL` / `CODEAGENT_EFFORT` 兜底。effort 按后端校验（Go 侧 `model_options.go`，TS 侧 `BACKEND_EFFORTS` 要跟着同步），未知值丢弃、不致命。并行模式终于认模型参数，任务块支持 `model:` / `effort:`，`--parallel - <workdir>` 不再报错。TaskSpec 现在带 Model / Effort / SkipPermissions（以前 `--skip-permissions` 只到 Command 行，从没传到进程）。⚠ **agy 默认加 `--dangerously-skip-permissions`**（#172：agy 1.5.7+ 无头运行就是 Auto，`-p` 下要确认的操作一律拒绝），`CODEAGENT_AGY_REQUIRE_APPROVAL=1` 关掉。
- ✨ **会话护栏（默认关）**：`templates/hooks/session-guards.js`，环境变量 `CCG_GUARDS` / `CCG_GUARD_MODE` / `CCG_GUARD_MAX_COMMAND` / `CCG_GUARD_MAX_WRAPPERS` / `CCG_GUARD_MAX_REPEAT` / `CCG_GUARD_FORCE_LONG` / `CCG_GUARD_STATE_DIR`。不设 `CCG_GUARDS` 时 subagent-context 不 require 它，输出逐字节不变。⚠ **`PostToolUseFailure` 只在 `claude --version` ≥ 2.1.101 时注册**：更老的 Claude Code 遇到不认识的 hook 事件会忽略整份 settings.json；查不到版本也不注册。
- 🐛 ⚠ **Claude Code hook 的 `timeout` 单位是秒**（默认 600）。之前写 10000 / 5000 / 15000（约 4 小时），现为 10 / 5 / 15。重装会删掉同一事件下所有 CCG 条目（含重复），新条目写回第一条的位置；doctor 对超过 600 的 CCG handler 警告。
- ✨ **MCP 条件模板**：`<!-- ccg:if-mcp id[|id] -->…<!-- ccg:else -->…<!-- ccg:end -->`，`injectConfigVariables` 按 `mcpServers` 清单解析（伪 id `search` 跟随 mcpProvider；清单未知时全部保留）。`ccg config mcp` 走 `refreshMcpDependentFiles()`，只重渲已安装的文件。`ccg-codegraph.md` 只在装了 codegraph 时写入；codegraph 补进 `CCG_MCP_IDS`，同步到 Codex / Gemini。
- 🐛 ⚠ **插件根改为 `templates/skills`**，删 `plugin.json`，marketplace 条目即清单。Claude Code 的扫描规则：列出的目录自己有 SKILL.md 就算一个技能，否则只看直接子目录，不递归。v3.5.1 起指向自带 SKILL.md 的 `templates/skills`，所以只装上了 `ccg:ccg-skills` 一个。现在 47 个全部可达，`claude plugin validate --strict` 通过（根 `CLAUDE.md`、`bin/` 都不在插件根里）。⚠ **新增技能目录必须能从 `.claude-plugin/marketplace.json` 的 `skills` 直达**（列它本身，或列它的直接父目录），`plugin-manifest.test.ts` 会拦。
- 🔒 **hooks 和技能脚本里的 git / PowerShell 用绝对路径、不经 shell**（`task-utils.js`、`ccg-workflow.py`、`tools/lib/shared.js` 的 `resolveExecutable()`，`NoDefaultCurrentDirectoryInExePath=1`），修 Windows 当前目录劫持和 `autoCommitTask` 提交信息注入。#168 收尾：一次扫描一个有界 PowerShell 进程、解析期会加载模块的关键字等长改名、`@rem` / `::`、`.ps1` / `.psm1` / `.psd1` / `.cmd` / `.bat` 密钥扫描。⚠ **`dsh-ccg/skills/<x>` 必须与 `templates/skills/tools/<x>` 逐字节一致**，`skill-tools-hardening.test.ts` 有漂移测试；改技能脚本要两边一起改。
- 🔒 下载的 wrapper 会对照 GitHub Release 上的 SHA256SUMS 校验；拿不到清单时（过渡期）只警告。
- 🐛 模板内容：#175 impeccable 链接、playbook 不再让用户跑不存在的命令、spec-impl 笔误、SessionStart 建议 `/ccg:spec-review`；补 `codex/frontend`、`claude/frontend`、`gemini/builder`、`claude/builder`；`template-references.test.ts` 检查链接、斜杠命令和 ROLE_FILE 路径。
- 🔄 模型选项：grok 默认 `grok-4.7`；删 `gemini-2.5-flash` / `grok-composer-2.5-fast`；加 `gemini-4-carbon` / `gemini-4-neon`（gemini-cli 未针对 Gemini 4 调校）、`gemini-3.8-flash`、codex `gpt-6.2-sol` / `gpt-6.2-astra`。赞助商不变。
- 📌 **发版复盘**：推 tag 那次 publish 挂在 Test。GitHub 的 ubuntu runner 自带 pwsh，测试会真的启动 PowerShell，冷启动超过 vitest 默认的 5 秒；Mac 上没有 pwsh，本地测不出来。那次什么都没发出去。修复（`982b45e`）后用 `gh workflow run publish.yml --ref main` 重发成功；tag `v3.8.0` 仍指向 `5873a49`，没有强推。⚠ **会启动真实外部程序的测试要显式写 timeout。**
- 📌 **#174 已合并（`f3d99da`）**：build-binaries 只在 main 的 push 上触发，推 tag 不再重建 `preset`；`preset` 已带 `SHA256SUMS`，新装会真正校验。main 必检项现在是 `test (22)` / `test (24)` / `go-build`。网页上改必检项要手机 2FA，用 `gh api -X PATCH repos/<repo>/branches/main/protection/required_status_checks` 不需要。`package-files.test.ts` 保证运行期用到的模板都在 npm `files` 里：gemini prompts 以前是逐个列出的，新加的 `builder.md` 险些没进包。

### 2026-12-08 (v3.7.7)
- ✨ **ModelGo 赞助商**（置顶，PackyCode / APIMart 保留）：`src/utils/sponsors.ts` 第一项，`ANTHROPIC_BASE_URL=https://api.modelgo.ai`（**不带** `/v1`），Codex `base_url=https://api.modelgo.ai/v1`，`env_key=MODELGO_API_KEY`。README 横幅中英各一张（`assets/sponsors/modelgo-en.png` / `modelgo-zh.png`，2560×640）；README 链接带 `utm_content=readme`，安装器跳转带 `utm_content=install`。地址取自官网示例，假 key 探测三个端点均 401，真 key 未验证。
- 🗑️ **x6.ai 下架**：新增 `RETIRED_SPONSOR_IDS`，`removeAllSponsorsFromCodex()` 照样清理老安装留下的 `x6ai` 表。⚠ 以后撤赞助商都往这个列表里加 id，别直接删——`codex-mode install` 是静默注册的，用户不知道自己有这张表。

### 2026-11-19 (v3.7.6)
- 🐛 **Codex hook 信任**：codex-cli ≥0.129 不运行未在 `/hooks` 信任的非托管 hook，`codex exec` 下静默跳过（0.170.0 实测），CCG Codex 模式的 `ccg-workflow.py` 因此默认不生效。新文件 `src/utils/codex-hook-trust.ts` 在安装时只为 CCG 的 handler 写 `[hooks.state."<hooks.json 原生绝对路径>:user_prompt_submit:<组>:<handler>"] trusted_hash`。hash = sha256(按 key 排序的紧凑 JSON `{event_name, hooks:[{type,command,timeout(缺省600),async,statusMessage?}]}`)，已和 0.170 的 `hooks/list` 逐字对上，测试里锁了这个基准值。⚠ key 按位置，所以 CCG 的组永远追加在最后；Windows 上 key 用反斜杠路径，未实测。codex 改归一化规则时会显示 modified，用户在 `/hooks` 再信任一次即可（openai/codex#58011）。
- 🐛 **hooks.json 合并**：安装从整份覆盖改为合并，卸载只撤 CCG 的组和信任记录。
- ✨ **doctor**：新增 `codex.hook-trust`（warn）。
- 🔄 依赖小版本升级（tsx 带进新的 esbuild，lockfile 改动较大属正常）。Binary 仍 `5.16.1`。

### 2026-11-19 (v3.7.5)
- 🐛 **agy 工具被拒（#172）**：agy 1.5.10 被拒时给 `status: SUCCESS` + 空 `response` + `result.denied_actions[]`，3.7.4 只看 status/error，仍报「没输出」。`parseAntigravityStream` 现在把它转成 failure。executor 只在 message 为空时用 failure（`executor.go` 里 `if message == ""`），被拒后照样作答的轮次不受影响。
- 🐛 **spec 系列后台超时（#173）**：8 处 `timeout: 300000` → `3600000`，和其余 37 处后台调用对齐。⚠ PR 说后台 `timeout` 到点会杀进程，本机 Claude Code 实测 3 秒 timeout 的后台命令跑满了 8 秒，没复现，按一致性合入。
- 🔄 **Binary `5.16.0` → `5.16.1`**。#174（`build-binaries.yml` 只在 main 触发）改的是 workflow 文件，Mac 上 gh token 没有 `workflow` scope 合不了，不在本版。

### 2026-11-02 (v3.7.4)
- 🔒 **Web UI 收紧（#171）**：`net.Listen` 改绑 `127.0.0.1:0`（原 `:0` 绑全部网卡，局域网实测可无认证读 `/api/sessions`）；`requireLocalHost` 校验 Host 防 DNS rebinding；删 `/api/stream` 的 CORS `*`；任务文本改 `textContent`，修 `innerHTML` XSS。新增 `CODEAGENT_BROWSER=builtin`。
- 🐛 **Antigravity 走 stream-json（#169）**：新文件 `antigravity_stream.go`。`conversation_id` 一到就报 Session-ID（超时也能 resume），消息取 `result.response` 不再重复，`result.status`/`error` 透传给调用方，`--progress` 按整行缓冲。新增 `CODEAGENT_AGY_SETTINGS`。⚠ **agy 遇到不认识的参数直接退出，不会退回纯文本**：`--output-format` 1.4.2 已有，`--settings` 1.4.7 还没有。
- 🐛 **skill-router（#170）**：ASCII 关键字整词匹配 + 复数，CJK 仍是子串；`rest` 收窄、补 `dockerfile`；model-action 注入 `intentGuard`，不再写「用户请求」；缺文件的路由不占两个注入名额。⚠ 只有兼容模式会注入领域知识，原生 Skills 模式在此之前就退出了。
- 🔄 **Binary `5.15.0` → `5.16.0`**。agy 真实成功路径未实测（本机未登录），事件格式取自报告人 1.4.12 的样例。

### 2026-10-21 (v3.7.3)
- 🐛 **Windows dsh 链接失败**：`profileLinkCommand` 给 cmd 的程序名加了引号 → PATH 查到的 `.cmd` 里 `%~dp0` 变成 cwd（microsoft/terminal#15212，官方不修），桌面版 `dsh.cmd` 在配置档目录下找 `DeepSeek Harness.exe`。程序名改为裸名（`[\w.-]+` 校验），参数照旧加引号。⚠ **在 Windows 上经 cmd 调 shim，程序名永远别加引号**。
- 🐛 **Windows pnpm 兜底**：cmd 报「找不到命令」是 status 9009 不是 ENOENT，现在视同未安装。新增 win32 专用实机测试（`it.runIf`）；CI 只有 ubuntu，Mac/Linux 上跳过。

### 2026-10-18 (v3.7.2)
- ✨ **x6.ai 赞助商**：README Banner（置于 PackyCode / APIMart 之下）+ `init` Step 1 / 菜单 API 配置新选项，`ANTHROPIC_BASE_URL=https://api.x6.ai`（**不带** `/v1`）。Codex `[model_providers.x6ai]`，`base_url=https://api.x6.ai/v1`（**带** `/v1`），`env_key=X6AI_API_KEY`，注册与启用分离。只在 `src/utils/sponsors.ts` 加了一项，其余全部遍历注册表。
- 🗑️ **Gamma Remover 下架**：README Banner 与 `assets/sponsors/gamma-remover.webp` 移除。

### 2026-10-12 (v3.7.1)
- 🐛 **新装 CLI 的 JSON 输出**：显式关闭兼容 i18next 新版的 support notice，避免赞助 banner 污染 `skills --json`、`doctor --json` 和版本输出。

### 2026-10-12 (v3.7.0)
- ✨ **Skills 按需管理**：新增 `ccg skills catalog/list/install/update/remove` 与菜单 S；Claude/Codex 原生 `ccg-*` 入口，immutable source cache、归属清单、写锁、事务回滚；脚本与参考依赖保留，入口只暴露所选技能。
- ✨ **原生选择持久化**：初始化支持兼容/核心六项/自定义及 `--skills all|none|names`；重装优先读取当前 manifest，显式 legacy 模式可持久切回。
- ✨ **诊断 JSON**：`doctor --json` 输出稳定 schema/checks/remediation/计数，失败退出 1；按真实 Claude/Codex/Skills-only 模式检查所选路由、Hook 和技能。
- 🐛 **工作流闭环**：Hooks 配置安全注入，跟随实际后端及具体模型，单后端去重、纯 Claude 用原生 Agent；native 不重复注入旧知识，legacy 片段有大小预算。ESM 项目中的 Hook/skill scripts 有 CommonJS 边界。
- 🐛 **配置和更新**：OpenCode provider/model 在 init/menu/重装保留；模型菜单复用本地 init；任一安装错误返回失败，不再让更新误清旧备份。

### 2026-10-12 (v3.6.8)
- 🐛 **dsh 0.2 插件适配（#163 / #165）**：删除失效的 settings 导出依赖，使用 Loader volatile Config 和 profile 表单读写；设置卡迁移到 `settings.plugins.tab`，browser inject 改为 `dsh-client-ui-renderer`。
- 🐛 **两代委派接口兼容**：rc2 保留旧启动接口，alpha 使用 activation；模型群等待 caller 结果、检查完成状态并清理，队友通过 parent 完成通知交付。运行状态改读直接子级列表。
- 🐛 **配置与安装结果**：修订号拒绝并发覆盖，非法矩阵在 Loader 提交前拒绝；安装器跟随目标 DSH_HOME 并链接稳定源码副本，链接失败不再报安装成功，Windows cmd shim 使用安全参数。
- 🔄 **兼容范围**：dsh-ccg 0.5.0 支持 dsh 0.2.0-rc.2 / 0.2.1-alpha.2，不再支持旧 0.1.x；更新后重新运行 `ccg dsh install` 并重启 dsh。

### 2026-09-15 (v3.6.7)
- 🐛 **npm 扫描 hold：** tarball 不再含 `templates/skills/domains/security/`（红队/渗透笔记）。3.6.5/3.6.6 的 PUT 成功但永不 GET。文件仍在 git。

### 2026-09-15 (v3.6.6)
- 🔄 **重发 3.6.5。** 3.6.5 被 npm 暂存后从未 GET 得到（PUT 409 previously staged，owner 也 404）。功能与 3.6.5 相同。**此号同样未上线。**

### 2026-09-15 (v3.6.5)
- ✨ **PackyCode 赞助商**：README Banner（置于 APIMart 之上）+ `init` Step 1 / 菜单 API 配置新选项。自动填 `ANTHROPIC_BASE_URL=https://cf.api.fan`（**不带** `/v1`），用户只填 Key。注册链接 `https://www.packyapi.ai/register?aff=m21P`。
- ✨ **Codex CLI 接入 PackyCode**：`[model_providers.packycode]`，`base_url=https://cf.api.fan/v1`（**带** `/v1`），`env_key=PACKYCODE_API_KEY`。注册与启用分离，启用默认否。`codex-mode install` 静默注册；卸载只摘自己那张表，不误伤 APIMart。
- ✨ **赞助商表 `src/utils/sponsors.ts`**：一家一个对象。init / 菜单 / Codex 注册 / 卸载全遍历它，再加一家只改这一处 + README Banner。
- ✅ `installer-codex-api.test.ts` 改测注册表 + 通用 API。

### 2026-09-03 (v3.6.4)
- 🐛 **dsh-ccg 让新版 harness 的整个 Web UI 打不开**（#162）：插件配置页把 `settings.plugin.item` 从 `list` 改声明为 `keyed`（按卡片编辑的 settings 命名空间派发）。**插槽注册缺了它那个 kind 要求的选项会抛异常，而异常吃掉的是整条 loader entry** —— 不是少个卡片，是设置卡片 + 面板视图 + 团队条一起没，页面只剩 `Failed to load plugins`。修法是一份注册**同时带 `key` 和 `id`**：两种 kind 各读各的、忽略对方的。⚠ 新版 harness 已把**全部** settings 命名空间发给浏览器（`settings.describe({redactSecrets:true})` 不再过白名单）——这正是插槽改 keyed 的动机，也意味着第三方插件的卡片终于能被派发到。
- 🐛 **`ccg doctor` 永远报 `✗ Binary Not found`**（#161，报告人已完整定位）：`dist/cli.mjs` 是 ESM 且无 `createRequire` shim，而 `execSafe()` 里是 CommonJS `require('node:child_process')` → `ReferenceError` 被 `catch` 吞掉 → 返回 `null` → 调用方读作「没装」。**全平台、重装无用**。实际影响 6 处调用（binary / opencode / kimi / grok 检测 + `status` 的版本检查），比 issue 描述的更广。
- 🐛 **`ccg dsh install` 无视 `DSH_HOME`**（自测发现）：harness 自己就靠这个变量换 home，安装器却写死 `~/.dsh` —— 设了该变量的用户会拿到一次「安装成功」，插件却躺在一个没人启动的 home 里。
- ✅ **3 组回归测试**（主包 191 → 197，插件 112 → 116）。其中 `esm-only.test.ts` 扫 `src/**` 拦 CommonJS 全局；插件侧 `client-slots.test.mjs` **用真实 slots 运行时**验证同一份注册在两种 kind 声明下都成立、拆掉任一半都会抛。修复已在独立 `DSH_HOME` + dsh `0.1.1-rc.2` 下**实机复现并验证**。

### 2026-08-29 (v3.6.3)
- 🐛 **`/ccg:codex-exec` 被 v3.6.0 自己的性能优化打断**（魔尊追问「codex 实施模式没 MCP 怎么搞」查出）：该命令的全部前提是「Claude 不做检索，{{BACKEND_PRIMARY}} 全权执行含 MCP 搜索」，载荷里点名 ace-tool / context7 / grok-search；而 v3.6.0 让 wrapper 默认禁用子代理 MCP（`-c mcp_servers={}`），**全仓库没有任何模板传 `--with-mcp`**。结果：子代理被要求用它看不到的工具，**且不报错** —— 检索不到就照样往下写。现三处**执行者**调用加 flag；**审核**（只读 diff、禁改文件）与**修正**（按 file:line）不加，不白付启动开销。
- ✅ **3 例回归测试** `subagent-mcp.test.ts`（188 → 191），删掉 flag 会红（已验证）。⚠ **通用教训：改 wrapper 默认行为前，先 grep 模板里有没有依赖旧默认的载荷** —— 两半分别住在 Go 和 Markdown 里，除了测试没东西连得起来。

### 2026-08-29 (v3.6.2)
- ✨ **CCG 落地 DeepSeek Harness**：`dsh-ccg/` 进仓库并**随主包一起发**（`files` 加 7 条白名单，不含 test/）。七个角色委派工具各跑各的模型；一个角色挂多模型即成**模型群**（同一简报、独立作答、**答案在对话流里并排渲染**，不投票不平均）；`ccg_team` 把角色雇成**常驻队友**（跨轮次存活、独占文件、撞车直接拒绝、每次雇人先走 harness 原生 `userQuestions` 请用户批准）。另有持久所有权（存储域）+ 项目记忆（`.ccg/memory.md`）+ 四档分诊。全程 provider API，无外部 CLI。插件自身 112 单测。
- ✨ **入口两个**：菜单「其他工具」组新增 `D. DeepSeek Harness`；命令 `ccg dsh <install|uninstall|list> [--profile x]`。
- 🔄 **新模块 `src/utils/installer-dsh.ts`** + 12 单测（总 176 → 188）。⚠ 两个易错点已在代码注释里锁死：**必须把插件拷到 `~/.dsh/ccg/dsh-ccg`**（指 PACKAGE_ROOT 会在 npx 缓存被清后失效）；**profile 要 `dependencies` 和 `dsh.profile.bundles` 两半**才加载，而 `pnpm add` 只写前者，且 bundles 只能追加不能插入（顺序即 patch 分层）。
- 📌 **不单独发 npm**：`publish-dsh-ccg.yml` 完整可用但只留手动触发，反悔改一行，步骤见下方专章。

### 2026-08-28 (v3.6.1)
- ✨ **帮配 Gemini CLI 第三方 API**（用户反馈：没 Google 账号想用中转但不会配）：init Step 1 末尾 confirm + 菜单 API 配置新选项。新模块 `src/utils/installer-gemini-api.ts` 把 `GOOGLE_GEMINI_BASE_URL`/`GEMINI_API_KEY`（+可选 `GEMINI_MODEL`）以受管块写入 shell rc（zsh/bash/fish 按 `$SHELL` 识别，Windows `setx`），幂等可清除。gemini 见 base URL 自动 `AuthType.GATEWAY`，免登录。
- 📌 **实测硬约束**：gemini-cli 0.53.1 **已移除 .env 加载**（`~/.gemini/.env`、项目 `.env` 全不读，settings.json 无 env 字段，headless 缺配置报 "Invalid auth method selected"）——进程环境变量是唯一通路。网关必须 Gemini 原生协议（`/v1beta/`），OpenAI 中转 404。E2E：真实函数写 rc → zsh source → 真 gemini 请求命中本地假网关（path+key 全对）。
- ✅ 新增 10 例测试（`installer-gemini-api.test.ts`），总 176。

### 2026-08-28 (v3.6.0)
- ⚡ **codex / gemini 子代理免 MCP 冷启动**：wrapper 默认给 codex 注入 `-c mcp_servers={}`、给 gemini 注入 `--allowed-mcp-server-names __ccg_none__`。子代理用不上 MCP（Claude 才是编排者），但 CCG 自己的 `syncMcpToCodex/Gemini` 会把服务器镜像进两家配置——等于自己制造的每次调用连接税（9 server ≈ 25s，v3.3.0 同型实测；本机 3 server 实测 codex "hi" 9.2s → 7.5s）。`--with-mcp` 恢复，与 grok/kimi 影子 HOME 同一开关，new/resume/parallel 全生效。E2E 验证三形状（新会话/resume/逃生门）。
- 📌 **gemini 细节**：无干净禁用开关，空 allowlist 项被 PolicyEngine 拒（"mcpName cannot be empty"），故用哨兵名——名单外 server 全不启动（`--debug` 日志验证：MCP refresh 秒完、8 server 无一 spawn）。gemini 本机端到端因停服卡认证无法验证，与 MCP 无关。
- 🔄 **Binary `5.14.0` → `5.15.0`**。

### 2026-08-27 (v3.5.1)
- ✨ **原生 Claude Code 插件市场**：新增 `.claude-plugin/marketplace.json` + `plugin.json`。CCG 现可 `claude plugin marketplace add fengshao1227/ccg-workflow` → `claude plugin install ccg@ccg` 原生装入全部技能（`/ccg:<skill>`）。**关键设计**：plugin 的 `skills` 字段指向 `templates/skills`（该字段是「追加到默认扫描」语义），且**刻意不声明 `commands`**——`templates/commands` 带 `{{FRONTEND_PRIMARY}}` 占位符、依赖 npx 安装器注入，进原生 plugin 会暴露未解析的坏命令。仓库根无 `commands/`·`agents/`·`skills/` 目录，故默认扫描为空、零误载。`source: "."`（整个仓库即 plugin 根）已过 `claude plugin validate --strict`。多模型编排仍走 `npx`。 ⚠ **v3.8.0 起作废**：插件根改为 `templates/skills`，`plugin.json` 已删，见 v3.8.0 条目。
- ✨ **三个实战建站独立技能**（脱敏随包发布）：`/ccg:bt-panel`（宝塔/aaPanel API 部署运维，自带 `bt_client.py`+`bt_deploy.py`）、`/ccg:seo-page-builder`（SERP 驱动 SEO 工具页 + `onpage-audit.py`，改编自 yuzeiki 并署名）、`/ccg:adsense-site-auditor`（AdSense 达标审计）。
- 🔄 **impeccable 20 命令收敛为 1 入口**：`/ccg:polish`/`critique`/`animate` 等 20 个设计微调命令曾占可调用命令 65%，已被 `/ccg:frontend-design` 完整融合。现 impeccable 全部 `user-invocable: false`——**可调用命令 31 → 11**，20 个手法降为 frontend-design 的 playbook（文件保留、知识零丢失），frontend-design 内斜杠引用同步改 playbook 引用消除死链。
- ✅ **两组防回归测试**：`skills-hygiene.test.ts`（10 例，扫 `templates/skills/` 全量文本拦截密钥/公网 IP/绝对路径泄漏）+ `plugin-manifest.test.ts`（8 例，校验 marketplace/plugin 版本与 `package.json` 同步、impeccable 收敛不回退、frontend-design 无死链）。
- 🐛 **脱敏**：`bt-panel` 文档内真实宝塔 API 密钥、面板公网 IP、客户项目路径全部占位符化。

### 2026-08-26 (v3.5.0)
- ✨ **APIMart 赞助商集成**：中英 README 顶部 Banner（置于 Gamma Remover 之上），`init` Step 1 与菜单 API 配置新增 APIMart 选项，自动填 Base URL，用户只填 Key。
- ✨ **Codex CLI 接入 APIMart**：新增 `src/utils/installer-codex-api.ts`，把 APIMart 写成 `~/.codex/config.toml` 的 `[model_providers.apimart]`。`codex-mode install` 静默注册（保持非交互），`init` 选 APIMart 时另问是否接 Codex。**注册与启用分离，启用默认否**——翻 `model_provider` 会把用户全部 Codex 请求从订阅改道到按量计费，安装器不该替人默认决定。合并沿用 `syncMcpToCodex()` 的原子写法，用户配置无损；卸载连带摘除该表与悬空 `model_provider`。
- 🐛 **两个 Base URL 极易写反，已分处锁死**：Claude Code 的 `ANTHROPIC_BASE_URL` = `https://api.apimart.ai`（**不带** `/v1`，CC 自己拼 `/v1/messages`）；Codex 的 `base_url` = `https://api.apimart.ai/v1`（**带** `/v1`，OpenAI 协议）。写反表现为静默 404。
- 🔄 **302.AI 赞助结束**：Banner、init/菜单选项、i18n 文案、`assets/sponsors/302.ai*.jpg` 全部移除。
- ✅ **新增 9 例测试**（`installer-codex-api.test.ts`），生成的配置已过 `codex --strict-config`（codex-cli 0.149.0）实测。

### 2026-08-12 (v3.4.0)
- ✨ **OpenCode CLI 后端**：第七个模型选项。`opencode run --format json`，`-m provider/model`，`-s <sessionID>` 恢复。parser 的 opencode 分支靠 `sessionID`（大写 D，与 Gemini 的 `sessionId` 不撞）+ 嵌套 `part` 识别。
- ✨ **纯 Claude Code 模式**：前后端同选 Claude Code 时全程走 Agent Teams 子代理，零外部 CLI 依赖。model-router.md 第 1b 节为优先判定分支。
- 🐛 **嵌套 wrapper 互相误杀（#151）**：Unix 下未设 `Setpgid`，子进程与 wrapper 同组；嵌套会话挤在一个组里，任一层组级清理就会用 SIGINT/SIGTERM 打死无关 wrapper（exit 130 "execution cancelled"）。现在后端独立成组，清理用 `kill(-pgid)`，顺带回收后端自己的 shell 子进程。
- 🔄 **Binary `5.13.0` → `5.14.0`**。

### 2026-08-12 (v3.3.0)
- ⚡ **子代理调用提速 4 倍**：grok/kimi 自动发现 `~/.claude.json` 并连接其中所有 MCP server，实测一句 "hi" 墙钟 32–36 秒而 CPU 仅 6.5 秒。wrapper 现构造"影子 HOME"——真实 HOME 全项符号链接透传，只藏 `.claude.json` 和 `.claude/`，`.gitconfig`/`.npmrc` 不受影响。**32–36 秒 → 7.8 秒**。`--with-mcp` 恢复旧行为，Windows 无符号链接权限自动回退。
- ✨ **Kimi Code CLI 后端**：第六个模型选项，8 角色提示词（含 builder）。`-p` 不可与 `--yolo`/`--auto` 同用（kimi 启动即拒绝），prompt 模式本身即 auto 权限；resume 用 `-S <id>`。
- ✨ **`--kimi-model` + `{{KIMI_MODEL_FLAG}}`**：行级感知注入，留空沿用 kimi 自身 default_model。
- 🔄 **Gemini 降级**：已停服，列表移至末位并标注「不推荐」，推荐位让给 Antigravity / Codex / Grok / Kimi。
- 🐛 **每个会话都被告知 frontend=gemini**：`session-start.js` 硬编码该串且读的是不存在的项目级 config，永远走 fallback。改为读真实用户配置。
- 🐛 **skill-router 前端角色写死 gemini**：改 `{{FRONTEND_PRIMARY}}`。
- 🐛 **默认前端从未被自动放行**：权限白名单只枚举 gemini/codex，antigravity/grok/kimi 每次弹权限提示。改为单条前缀规则。
- 🐛 **`prompts/grok/frontend.md` 自称 "powered by Grok (Gemini 3.5 Flash)"**：v3.2.0 复制残留。
- 🔄 **Binary `5.12.0` → `5.13.0`**。

### 2026-07-12 (v3.2.0)
- ✨ **Grok CLI 后端**：Grok (xAI) 成为第五个模型选项，init Step 2 / 菜单可选为前端或后端；型号可选 `grok-4.5`（500k 上下文）或 `grok-composer-2.5-fast`（Cursor 编码模型）。`/ccg:go` Builder 模式可让 Grok 全权写代码，Claude token 消耗极低。
- ✨ **Grok 专家提示词**：7 角色全套（analyzer/architect/builder/debugger/optimizer/reviewer/tester）→ `~/.claude/.ccg/prompts/grok/`。
- ✨ **`--grok-model` flag + `{{GROK_MODEL_FLAG}}` 模板变量**：行级感知注入，与 gemini flag 同逻辑。
- ✨ **`ccg doctor` Grok 检查**：路由用到 grok 时检查 CLI 存在 + 登录态（auth.json 7 天过期）。
- 🐛 **`--gemini-model` spawn 时被静默丢弃**：单任务模式 executor 重建 cfg 未带模型字段，flag 只出现在显示行、从未到达 gemini 进程。经 TaskSpec 传递修复。
- 🐛 **parallel 模式裸 `--gemini-model <value>` 硬报错**：值掉进 extras 触发 "only --backend..." 中止。现消费值后警告忽略。
- 🐛 **`ccg update` 重配路由丢 `geminiModel`**：现与 `grokModel` 一并保留。
- 🔄 **Binary `5.11.1` → `5.12.0`**：grok 后端（streaming-json 解析 / `-p` 传参 / `-r` 会话恢复 / PATH + `~/.grok/bin` 回退）。

### 2026-07-09 (v3.1.11)
- ✨ **`ccg doctor` 命令**：一键环境健康检查（Node 版本、配置、命令、Hooks、Binary、Skills、Rules、MCP、Codex 模式），有问题标红。
- ✨ **`ccg status` 命令**：安装概况（版本+更新检查、模型路由、MCP 列表、活跃任务数）。
- ✨ **Codecov 集成**：CI 上传覆盖率到 Codecov，README 展示覆盖率 badge。
- ✨ **项目健康文件**：新增 SECURITY.md、CODE_OF_CONDUCT.md、.node-version，package.json 补全 repository/homepage/bugs/engines。
- ✨ **Codex 模式版本标记**：`codex-mode install` 写入 `~/.codex/.ccg-version`。

### 2026-07-04 (v3.1.9)
- ✨ **非交互 CLI 命令**：新增 `ccg codex-mode install`/`uninstall` 和 `ccg uninstall`，支持脚本/CI 无交互调用。
- 🐛 **质量关卡 rule 用了错误的 skill 名（#148）**：`ccg-skills.md` 指示 AI 调用不带 `ccg:` 前缀的命令名，但实际注册的命令是 `/ccg:verify-security` 等。AI 按 rule 调用失败后跳过质量关卡。修复：所有引用改为带 `/ccg:` 前缀。

### 2026-06-18 (v3.1.6)
- ✨ **CodeGraph MCP 可选安装（#145）**：init Step 3 新增 `codegraph` 选项，本地代码知识图谱（调用链/影响范围/架构查询）。安装 MCP（`npx @colbymchenry/codegraph serve --mcp`）+ 写入 `ccg-codegraph.md` 使用规则。规则指示 AI 在无 `.codegraph/` 时自动 `codegraph init` 建索引，优先 `codegraph_explore` 查结构、`fast_context_search` 查语义、grep 查精确文本。
- 🐛 **Codex 模式 AGENTS.md 缺少 `.exe` 路径替换（#147）**：`installCodexMode()` 对 AGENTS.md 只调了 `injectConfigVariables()` 没调 `replaceHomePathsInTemplate()`，Windows 上 `~/.claude/bin/codeagent-wrapper` 未替换为绝对路径 + `.exe`，Codex app 找不到 binary。
- 🐛 **Antigravity 后端 Windows 静默无输出（#146）**：Windows 上 wrapper 把 antigravity 的 prompt 走 stdin pipe（与 gemini 相同，为避免 cmd.exe 多行截断）。但 `agy` 不读 stdin、只认 `-p` 参数，收到 `-p ""` 后直接 exit 0 无输出。修复：antigravity 在所有平台统一走 `-p` 传参；仅 gemini 在 Windows 保留 stdin pipe。

### 2026-06-10 (v3.1.5)
- 🐛 **完成的任务被误判为活跃 → 无限注入面包屑**：hooks 只认 `completed`/`archived` 为终态，但任务 `status` 是模型自由文本写入，常漂移成 `done`/`finished` 等近义词。以 `status: "done"` 收尾的任务被判为未完成，`workflow-state.js`（及 Codex 模式 `ccg-workflow.py`）持续注入面包屑。修复：判定端容错——`task-utils.js` 新增 `isTerminalStatus()`、`ccg-workflow.py` 新增 `_is_terminal_status()`，匹配一组近义终态词（completed/complete/done/finished/archived/cancelled/closed/resolved/... 大小写+空格归一）。写入端规范仍用 `completed`，读端宽容。已验证：`done` → 无活跃任务；`in_progress` → 面包屑正常。
- 🐛 **Claude 审核后端可能卡在工具权限上（#143）**：`codeagent-wrapper` 的 claude 后端只在 `cfg.SkipPermissions` 时才加 `--dangerously-skip-permissions`，但无任何调用方传它（死代码）。gemini 后端永远带 `-y` 自主运行，claude 是唯一异类。鉴于 wrapper 只用于自主编排（审核/分析/实施），claude 后端现改为像 gemini 一样恒定绕过权限，headless 审核读 diff/文件时不再卡在权限门。binary `5.11.0` → `5.11.1`。
- 🐛 **live output 浏览器抢占前台焦点（#139）**：macOS 用 `open <url>` 打开 SSE Web UI 会把浏览器拉到最前、打断用户当前操作。改用 `open -g` 后台打开、不抢焦点。Linux/Windows 行为不变（无可移植的后台标志）。

### 2026-06-07 (v3.1.4)
- ✨ **SubAgent 直接上下文注入**：`subagent-context.js` 的 Agent/Team spawn 分支改用 PreToolUse `updatedInput` 改写子 agent 的 `prompt`，将 `<ccg-injected-context>`（spec + task + research）直接注入子 agent。之前用 `additionalContext` 仅注入主控上下文，子 agent 读不到。好处：子 agent 出生即带 spec；角色过滤真正到达正确 agent；主控上下文更干净（减少编排幻觉）。Bash/codeagent-wrapper 分支保留 `additionalContext`（主控构造 HEREDOC，路径本就正确）。
- ✨ **`outputHook()` 扩展**：`task-utils.js` 的 `outputHook()` 新增可选第三参数 `extra`，合并进 `hookSpecificOutput`，支持传递 `updatedInput`/`permissionDecision`。向后兼容，现有双参数调用行为不变。

### 2026-06-01 (v3.1.3)
- 🐛 **卸载残留 hooks 与 settings**：`uninstallWorkflows` 是 v3.0 引擎重构前写的，从未删除 `~/.claude/hooks/ccg/`（5 个脚本）和 `settings.json` 的 CCG hook 注册（`UserPromptSubmit`/`SessionStart`/`PreToolUse`）。现补删 hooks/ccg 目录 + 精确清理 CCG hook 注册（按 `hooks/ccg/` 命令路径识别，保留用户自有 hooks），新增 `removedHooks` 字段，装→卸载闭环测试验证。impeccable skip 经实测正常（v3 模式 `impeccable found: []`），用户本机残留 impeccable 系历次卸载不净累积。

### 2026-05-30 (v3.1.2)
- 🐛 **Codex 模式 hook 加载错目录**：`hooks.json` 用相对路径 `python3 .codex/hooks/ccg-workflow.py`，Codex 从项目目录而非用户 home 找脚本。`installCodexMode` 安装时将 `~/` 替换为绝对 home 路径写入。
- 🐛 **Codex 模式仍调 `--backend gemini`**：`hooks/ccg-workflow.py` 硬编码 "Gemini"/`--backend gemini` 且未走 `injectConfigVariables`，叠加 antigravity 默认 + Gemini CLI 日落导致外部模型空响应。改用 `{{FRONTEND_PRIMARY}}` 占位符 + 安装时注入，AGENTS.md 描述文字同步去硬编码。

### 2026-04-10 (v2.1.16)
- ✨ **Init 交互状态机**：`init` 重构为状态机，每步首个 list 内嵌 `← 返回上一步` 和 `× 取消` 哨兵；Step 3 MCP 因首 prompt 是 checkbox，加前导 list 守门；解决"填错要 Ctrl+C 全部重来"痛点
- ✨ **摘要页跳回菜单**：最终确认页改 list 菜单，支持"改 API / 改模型 / 改 MCP / 改性能"任意跳回，跑完自动回摘要
- ✨ **API 跳过选项**（用户反馈）：Step 1/4 新增"跳过 — 我已通过 cc-switch / 其他工具自行配置"选项，不写 `settings.json` 的 `ANTHROPIC_*`
- 🔄 **`src/commands/init.ts`**：Step 1-4 抽取闭包函数 + 主循环状态机，net +200 行；i18n 新增 `nav`/`summaryMenu`/`api.skipOption` 等 key

### 2026-04-10 (v2.1.15)
- 🐛 **`--gemini-model` 泄漏到纯 codex 调用行修复**（#130）：`injectConfigVariables()` 改为行级感知替换，纯 `--backend codex/claude` 行清除 flag，`--backend gemini` 和条件行 `<codex|gemini>` 保留。新增 11 个单元测试。

### 2026-04-10 (v2.1.14)
- 📝 **CLAUDE.md 全量同步**：命令 29、提示词 19（claude/6+codex/6+gemini/7）、Agent 7、子模块文档建立（src/CLAUDE.md、templates/CLAUDE.md、codeagent-wrapper/CLAUDE.md 三个子索引）

### 2026-04-07 (v2.1.14)
- 🐛 **模型路由硬编码修复**：21 个模板 ROLE_FILE 路径 + 表头 + 执行指令全部动态化，`{{BACKEND_PRIMARY}}/{{FRONTEND_PRIMARY}}` 替代硬编码 `codex/gemini`

### 2026-04-05 (v2.1.13)
- 🐛 **Windows Gemini 多行参数截断**（#129）：Windows 上 cmd.exe 截断多行 `-p` 参数，改用 stdin pipe；binary `5.9.0` → `5.10.0`

### 2026-04-03 (v2.1.12)
- ✨ **302.AI 赞助商集成**（#126）：init + 菜单 API 配置新增 302.AI 选项，自动填入 baseUrl，CLI 显示返现链接
- ✨ **README 赞助商 Banner**：中英文 README 顶部新增 302.AI 可点击 Banner + 产品介绍

### 2026-03-31 (v2.1.11)
- 🐛 **更新后 MCP 提示词显示未配置**（#124）：`update` 无条件传 `--skip-mcp` 导致 `mcpProvider` 被覆盖，修复为从已有配置恢复
- ✨ **Impeccable 命令可选安装**（#125）：init 新增 confirm 提示，20 个前端设计命令默认不安装
- ✨ **X (Twitter) 社区入口**：README 加 `@CCG_Workflow` 徽章 + demo 推文 + Contact 区

### 2026-03-31 (v2.1.1)
- 🐛 **Skill Registry 命令 frontmatter 修复**：`generateCommandContent()` 生成的 27 个 command 文件补上 YAML frontmatter，修复 CC 命令索引级联失败

### 2026-03-31 (v2.1.0)
- ✨ **模型路由可配置**（Issue #121）：init Step 2/4 选前端/后端模型（gemini/codex/claude），Gemini 型号可选
- ✨ **菜单模型路由配置**：`6. 配置模型路由`，切换后自动重装模板
- 🔄 **20+ 模板去硬编码**：`--backend gemini`/`--backend codex` 替换为 `{{FRONTEND_PRIMARY}}`/`{{BACKEND_PRIMARY}}`
- 🔄 **`{{GEMINI_MODEL_FLAG}}` 安装时替换**：不再留给运行时解释

### 2026-03-31 (v2.0.0)
- ✨ **Skill Registry 机制**：SKILL.md frontmatter 驱动自动命令生成，新增技能只需写一个 SKILL.md
- ✨ **域知识秘典全量导入**：10 大领域 61 个知识文件（安全/架构/DevOps/AI/开发/前端设计/基础设施/移动端/数据工程/编排）
- ✨ **Impeccable 工具集**：20 个 UI/UX 精打磨技能（polish/audit/harden/clarify/critique 等）
- ✨ **Override-Refusal**：`/hi` 命令，会话级反拒绝覆写器
- ✨ **Scrapling 技能**：网页抓取，支持 Cloudflare/WAF 绕过
- ✨ **3 个新输出风格**：冷刃简报 + 铁律军令 + 祭仪长卷，总数 8 种
- 🏗 **`skill-registry.ts`**：新模块，frontmatter 解析 + 技能发现 + 命令生成

### 2026-03-30 (v1.8.3)
- ✨ **`/ccg:team` 统一工作流**：第 28 个斜杠命令，8 阶段企业级工作流（需求→架构→规划→开发→测试→审查→修复→集成），7 角色 Agent Teams 自动编排
- ✨ **3 个新 Agent**：`team-architect`（架构师）、`team-qa`（QA 工程师）、`team-reviewer`（代码审查员）
- ✨ **Evaluator-Optimizer 反馈环**：最多 2 轮自动修复 Critical 问题
- ✨ **多模型交叉**：架构阶段 Codex∥Gemini 并行分析，审查阶段双模型交叉验证

### 2026-03-27 (v1.8.2)
- 🐛 **Windows ccline 状态栏修复**：路径从 `%USERPROFILE%` 改为 `~`，Claude Code 统一支持

### 2026-03-27 (v1.8.1)
- 🐛 **WORKDIR 路径推断修复**：20 个命令模板强制 `pwd`/`cd` 获取工作目录，禁止从 `$HOME` 推断，修复沙箱/云端环境路径错误
- 🐛 **spec-init 目录防御**：Step 3 禁止 `cd` 到其他路径
- 🐛 **Windows 兼容**：WORKDIR 获取支持 `pwd`（Unix）+ `cd`（Windows CMD）

### 2026-03-26 (v1.8.0)
- 🐛 **Gemini session_id 解析修复**：修复 Gemini CLI init 事件前 MCP 文本导致 JSON 解析失败，恢复 session_id 捕获
- 🐛 **Gemini 会话复用恢复**：所有模板恢复 `resume <SESSION_ID>`，支持并行多会话
- ✨ **spec-impl 跨阶段会话复用**：原型→审查复用 `CODEX_PROTO_SESSION` / `GEMINI_PROTO_SESSION`

### 2026-03-26 (v1.7.97)
- 🐛 **Gemini `-p -` 显示修正**：`Command:` 行显示真实任务文本而非 `-p -`，消除误导
- 🐛 **Session-ID 早期输出**：wrapper 在 `session_started` 时立即输出 `Session-ID:` 到 stderr，防止超时后 Claude 误用 PID resume
- 🔄 **Binary 版本升级**：`5.8.0` → `5.9.0`

### 2026-03-25 (v1.7.92)
- ✨ **初始化交互重构**：3 步流程（API 提供方 → MCP 多选 → 性能模式），赞助商预留位，MCP 多选共存
- 🐛 **第三方 API 修复**：`ANTHROPIC_API_KEY` → `ANTHROPIC_AUTH_TOKEN`，修复 `/login` 问题
- 🐛 **Gemini CLI stdin 修复**：`-p -` → `-p "任务文本"`，修复 Gemini 无法调用

### 2026-03-25 (v1.7.91)
- 🐛 **Gemini CLI stdin 兼容性修复**：`-p -` 改为 `-p "任务文本"` 直接传递，修复 Gemini 无法调用的问题

### 2026-03-23 (v1.7.90)
- ✨ **`--progress` 进度输出**：codeagent-wrapper 新增 `--progress` 参数，后台任务 stderr 输出精简进度行，告别黑箱等待（PR #112）
- 🐛 **全模板 `--progress` 覆盖**：补漏 `debug.md`、`spec-review.md`、`codex-exec.md` review 调用

### 2026-03-20 (v1.7.89)
- 🐛 **权限规则匹配修复**：`Bash(*codeagent-wrapper*)` 加前导通配符，修复 Windows/macOS 完整路径不匹配
- 🐛 **spec-init `<<<` 拦截修复**：改用管道替代 here-string
- 🔄 **全平台 permissions.allow**：macOS/Linux 不再依赖 Hook + jq，升级自动迁移清理

### 2026-03-19 (v1.7.88)
- 🐛 **TS 类型错误修复**：`installer-mcp.ts` 参数类型收紧为 `McpServerConfig`，修复 `tsc --noEmit` 报错
- 🔄 **发版流程加固**：`pnpm typecheck` + `pnpm test` 列为发版必检项

### 2026-03-19 (v1.7.87)
- 🐛 **Gemini 失败重试**：20 个命令模板新增 Gemini 调用失败重试规则（最多 2 次，间隔 5s），3 次全败才降级单模型
- 🐛 **Codex 结果必须等待**：20 个命令模板新增 Codex 等待规则，禁止在 Codex 未返回时跳过下一阶段
- 🐛 **team-exec Agent Teams 修正**：明确使用 TeamCreate + TaskCreate + Agent(team_name=...) 创建真正的 Agent Teams，禁止退化为普通 Agent

### 2026-03-18 (v1.7.86)
- 🐛 **Skills 路径修正**：`SKILL.md` 中 `run_skill.js` 路径从 `~/.claude/skills/` 修正为 `~/.claude/skills/ccg/`，对齐 v1.7.75 命名空间迁移

### 2026-03-17 (v1.7.85)
- ✨ **Binary 双源下载**：GitHub（8s 超时）→ Cloudflare R2 镜像（60s），国内用户友好
- 🐛 **更新跳过 binary 重复下载**：`preserveBinary` + `verifyBinary()` / `showBinaryDownloadWarning()`
- 🐛 **更新失败显示 binary 提示**：与初始化一致的红框警告 + 手动修复指引

### 2026-03-12 (v1.7.83)
- 🔄 **安装器重构**：1878 行单文件 → 5 个聚焦模块（-25%），`cmd()` 构建器 + `MCP_PROVIDERS` 注册表 + 共享管线，零功能变更

### 2026-03-12 (v1.7.82)
- ✨ **fast-context MCP 集成**：Windsurf Fast Context 作为第四个代码检索选项（推荐），支持 API Key 可选 + FC_INCLUDE_SNIPPETS
- ✨ **三端搜索提示词**：自动注入 Claude Code rules + Codex AGENTS.md + Gemini GEMINI.md，卸载自动清理
- ✨ **Gemini MCP 同步**：`syncMcpToGemini()` 镜像 MCP 到 `~/.gemini/settings.json`

### 2026-03-11 (v1.7.81)
- 🔄 **`/ccg:commit` Context 自动归档**：从 git diff 自动生成 ContextEntry，不再依赖手动 session.log
- 🔄 **`/ccg:context log` 降为可选**：init 一次 → 正常开发 → commit 全自动

### 2026-03-11 (v1.7.80)
- ✨ **`/ccg:context` 命令**：第 27 个斜杠命令，`.context/` 目录初始化 + 决策日志 + 压缩归档 + 历史查看
- ✨ **Context Compress Phase**：`/ccg:commit` 提交时自动压缩 session.log → history/commits.jsonl
- ✨ **13 个角色提示词 `.context Awareness`**：Codex/Gemini 提示词注入 `.context/prefs/` 读取指令
- ✨ **Quality Gate Rules**：`~/.claude/rules/ccg-skills.md` 定义质量关卡自动触发规则，安装时自动写入

### 2026-03-11 (v1.7.79)
- 🐛 **Binary 下载容错**：3 次重试 + 60s 超时 + 失败醒目告警（红框 + 手动修复指引）+ 不阻塞安装
- 🐛 **Update 流程加固**：binary 备份/恢复 + subprocess 超时 120s→300s

### 2026-03-11 (v1.7.78)
- 🐛 **Windows Hook exit 255 修复**：Windows 自动授权改用 `permissions.allow`，不再依赖 jq/grep

### 2026-03-10 (v1.7.77)
- 🏗 **二进制迁移至 GitHub Release**：npm 包 16.3MB→161KB，Actions CI 交叉编译，installer 按需下载

### 2026-03-10 (v1.7.76)
- 📝 **README 重构**：命令分组（7 类）、新增 Why CCG? + CONTRIBUTING.md + Issue 模板 x3、配置章节去重折叠

### 2026-03-10 (v1.7.75)
- 🐛 **Skills 命名空间隔离**：`skills/` → `skills/ccg/`，卸载不再误删用户自建 skill + 旧版自动迁移

### 2026-03-09 (v1.7.74)
- 🔄 **spec 模板 guardrail**：`spec-research`/`spec-plan`/`spec-impl` 添加 USER GUIDANCE RULE + TASKS FORMAT RULE，内部 `/opsx:*` 调用标注 internal，失败引导至 `/ccg:spec-*`
- 🐛 **Gemini CLI `.env` 隔离**：`cmd.Dir=$HOME` + `--include-directories` 避免项目 `.env` 覆盖全局 API Key
- 🐛 **Codex 测试修正**：环境变量名 `CODEX_BYPASS_SANDBOX` → `CODEX_REQUIRE_APPROVAL`

### 2026-03-09 (v1.7.73)
- ✨ **`/ccg:codex-exec` 命令**：第 26 个斜杠命令，Codex 全权执行 + 多模型审核，Claude token 极低消耗
- ✨ **Skills 体系**：6 个原生 skill（verify-security/quality/change/module + gen-docs + multi-agent）
- ✨ **context7 MCP 自动安装**：免费库文档查询，无需 API Key
- ✨ **Codex MCP 同步**：`syncMcpToCodex()` 镜像同步到 `~/.codex/config.toml`
- 🐛 **修复 `--skip-mcp` / 安装卸载路径 / 模板替换 / 计数 / 失败反馈**

### 2026-03-09 (v1.7.70)
- ✨ **菜单 UI 大改版**：ASCII Art Logo + 双线边框 + 编号快捷键 + CJK 宽度感知对齐
- 🔄 **MCP 推荐调整**：ace-tool 恢复为默认推荐（`enhance_prompt` 已不可用），中转推荐 https://acemcp.heroman.wtf/
- 🗑️ **仓库清理**：移除 11 个临时/缓存文件，更新 `.gitignore`

### 2026-03-09 (v1.7.69)
- ✨ **国际化 (i18n)**：首次安装语言选择，CLI 全路径 i18n 化，README 英文版
- ✨ **codeagent-wrapper Hook 自动授权**：解决 `permissions.allow` 不生效问题，需 `jq`

### 2026-03-09 (v1.7.68)
- 🐛 **修复 update 命令全局安装死循环**：npm 全局安装用户本地工作流过旧时不再错误推荐 `npm install -g`
- ✅ **测试覆盖率 38 → 130**：新增 version/config/platform/installer 四组测试，模板变量完整性检查

### 2026-03-07 (v1.7.67)
- 🐛 **修复 spec 工作流完全对齐 OPSX**：修复状态持久化问题，确保用户切换上下文后可以正确恢复
- 🔄 **多模型协作成果采纳**：在调用 OPSX 前输出结构化总结，确保 Codex/Gemini 的分析结果被正确传递
- 🗑️ **移除 spec-init ace-tool 检查**：ace-tool MCP 为可选项，不作为必需检查

### 2026-03-06 (v1.7.66)
- 🐛 **修复 `spec-research` 并行调用缺失**：补全 Step 4 多模型并行探索模板，添加 `run_in_background: true` 和完整 Bash 并行调用示例

### 2026-03-01 (v1.7.63)
- 🔄 **适配 OpenSpec 1.2**：`spec-init` 支持 Profile 系统 + 自动检测，`spec-review` 修复过时引用，保持 CCG 封装纯粹性

### 2026-02-27 (v1.7.62)
- 🔄 **Gemini 模型升级**：`gemini-3-pro-preview` → `gemini-3.1-pro-preview`（PR #65 by @23q3）

### 2026-02-10 (v1.7.60)
- ✨ **Agent Teams 系列**：新增 4 个独立命令（`team-research`/`team-plan`/`team-exec`/`team-review`）
- 🏗️ **并行实施**：利用 Claude Code Agent Teams spawn Builder teammates 并行写代码
- 📋 **完整链路**：需求→约束 → 消除歧义→计划 → 并行实施 → 双模型审查
- 🔒 **完全独立**：Team 系列不依赖现有 ccg 命令，自成体系

### 2026-02-08 (v1.7.57)
- ✨ **MCP 工具扩展**：新增 ContextWeaver（推荐）+ 辅助工具（Context7/Playwright/DeepWiki/Exa）
- ✨ **API 配置**：初始化和菜单新增 API 配置，自动添加优化配置和权限白名单
- ✨ **实用工具**：新增 ccusage（用量分析）+ CCometixLine（状态栏）
- ✨ **Claude Code 安装**：支持 npm/homebrew/curl/powershell/cmd 多种方式

### 2026-01-26 (v1.7.52)
- 🚀 **OpenSpec 升级**：迁移到 OPSX 架构，废弃 `/openspec:xxx`，启用 `/opsx:xxx`
- 🔄 **命令更新**：更新 `spec-*` 系列命令以支持新的 `/opsx` 命令
- 🗑️ **清理**：移除过时的 OpenSpec 指导块和旧命令

### 2026-01-25 (v1.7.51)
- 🌏 **修复默认语言为英文的问题**：将 CLI 所有命令描述从硬编码英文改为中文

### 2026-01-21 (v1.7.47)
- 🐛 **修复 `gemini/architect.md` 缺失**：新增前端架构师角色提示词
- ✅ **专家提示词数量**：12 → 13 个（Codex 6 + Gemini 7）

---

## 模块职责

**CCG (Claude + Codex + Gemini)** - 多模型协作系统的核心实现，提供：

1. **多模型协作编排**：可配置路由，默认 Antigravity（前端）+ Codex（后端）+ Claude（编排）；7 个后端 codex / claude / antigravity / gemini / grok / kimi / opencode，各自可配模型和推理强度（v3.8.0+）
2. **30 个斜杠命令**：12 个核心（`templates/commands/`，默认安装）+ 18 个 legacy（`templates/commands-legacy/`，可选），另有 user-invocable 技能生成的入口
3. **56 个专家提示词**：7 个后端 × 8 个角色（analyzer / architect / builder / debugger / frontend / optimizer / reviewer / tester）
4. **7 个子智能体**：planner / ui-ux-designer / init-architect / get-current-datetime / team-architect / team-qa / team-reviewer
5. **Skill Registry**：SKILL.md frontmatter 驱动，user-invocable 技能自动生成 slash commands
6. **47 个 SKILL.md**（11 个 user-invocable）：质量关卡 + gen-docs + override-refusal + 域知识（npm 包 10 个领域 / 51 个文件，不含 security）+ 20 个 impeccable playbook + scrapling + 建站三件套
7. **跨平台 CLI 工具**：一键安装（支持 macOS、Linux、Windows）
8. **MCP 集成**：fast-context（推荐）/ ace-tool / ContextWeaver + context7（自动安装）+ 可选 codegraph / grok-search 等 + Codex & Gemini MCP 同步；模板只点名已安装的 MCP 工具（v3.8.0+）
9. **Agent Teams 并行实施**：Team 系列 5 个命令（含统一工作流），spawn Builder teammates 并行写代码
10. **8 种输出风格**：默认 + 专业工程师 + 猫娘 + 老王 + 大小姐 + 邪修 + 冷刃简报 + 铁律军令 + 祭仪长卷
11. **DeepSeek Harness 形态**（v3.6.2+）：`dsh-ccg/` 随包发布，`ccg dsh install` 装进 harness 配置档 —— 角色路由 + 模型群并排渲染 + 常驻队友，纯 provider API

---

## 模块索引

| 子模块 | 文档 | 职责 |
|--------|------|------|
| TypeScript CLI 源码 | [src/CLAUDE.md](./src/CLAUDE.md) | CLI 主入口、命令实现、安装器、i18n、工具链 |
| 模板文件 | [templates/CLAUDE.md](./templates/CLAUDE.md) | 斜杠命令、提示词、子智能体、技能、规则模板 |
| codeagent-wrapper | [codeagent-wrapper/CLAUDE.md](./codeagent-wrapper/CLAUDE.md) | Go 二进制包装器，多模型调用桥接，v5.17.0 |
| DSH 插件 | [dsh-ccg/CLAUDE.md](./dsh-ccg/CLAUDE.md) | CCG 角色矩阵的 DeepSeek Harness 形态，随主包发布，v0.5.0 |

---

## 入口与启动

### 用户安装入口

```bash
# 一键安装（推荐）
npx ccg-workflow

# 交互式菜单
npx ccg-workflow menu
```

### CLI 入口点

- **主入口**：`bin/ccg.mjs` → `src/cli.ts`
- **核心命令**：
  - `init` - 初始化工作流（`src/commands/init.ts`）
  - `update` - 更新工作流（`src/commands/update.ts`）
  - `menu` - 交互式菜单（`src/commands/menu.ts`）
  - `config` - MCP 配置管理（`src/commands/config-mcp.ts`）
  - `diagnose-mcp` - MCP 诊断（`src/commands/diagnose-mcp.ts`）
  - `backup` - 配置快照 list / restore / prune（`src/commands/backup.ts`，v3.8.0+）
  - `doctor` / `status` / `skills` / `codex-mode` / `dsh` / `uninstall` - 见 `src/cli-setup.ts`

### codeagent-wrapper 入口

- **主入口**：`codeagent-wrapper/main.go`
- **当前版本**：v5.17.0
- **调用语法**：
  ```bash
  codeagent-wrapper --backend <codex|claude|antigravity|gemini|grok|kimi|opencode> [--model [<backend>=]<id>] [--effort [<backend>=]<level>] - [工作目录] <<'EOF'
  <任务内容>
  EOF
  ```
- 详见 [codeagent-wrapper/CLAUDE.md](./codeagent-wrapper/CLAUDE.md)

---

## 对外接口

### CLI 命令接口

| 命令 | 用途 |
|------|------|
| `npx ccg-workflow` | 一键安装/菜单 |
| `npx ccg-workflow menu` | 交互式菜单 |
| `npx ccg-workflow update` | 更新到最新版本（交互式，v3.8.0 起真正注册）|
| `npx ccg-workflow backup <list\|restore <id\|latest>\|prune>` | 配置快照（`--json` / `--yes` / `--keep N`）|
| `npx ccg-workflow doctor [--json]` | 环境健康检查 |
| `npx ccg-workflow diagnose-mcp` | 诊断 MCP 配置 |
| `npx ccg-workflow dsh <install\|uninstall\|list>` | 把 CCG 装进 DeepSeek Harness 配置档（`--profile <name>` 指定单个）|

### Slash Commands 接口（12 个核心 + 18 个 legacy）

> 核心 12 个：`go`、`init`、`context`、`commit`、`rollback`、`clean-branches`、`worktree`、5 个 `spec-*`。下面「开发工作流」和「Agent Teams」里除 `/ccg:context` 外都是 legacy 命令（`templates/commands-legacy/`，可选安装）。「模型」列是旧描述，实际由 `{{FRONTEND_PRIMARY}}` / `{{BACKEND_PRIMARY}}` 决定（默认 Antigravity / Codex）。

**开发工作流**：
| 命令 | 用途 | 模型 |
|------|------|------|
| `/ccg:workflow` | 完整 6 阶段工作流 | Codex ∥ Gemini |
| `/ccg:plan` | 多模型协作规划（Phase 1-2） | Codex ∥ Gemini |
| `/ccg:execute` | 多模型协作执行（Phase 3-5） | Codex ∥ Gemini + Claude |
| `/ccg:codex-exec` | Codex 全权执行计划（MCP + 代码 + 测试） | Codex + 多模型审核 |
| `/ccg:context` | 项目上下文管理（.context 初始化/日志/压缩/历史） | Claude |
| `/ccg:enhance` | 内置 Prompt 增强，将模糊需求转化为结构化任务描述 | Claude |
| `/ccg:frontend` | 前端专项（快速模式） | Gemini |
| `/ccg:backend` | 后端专项（快速模式） | Codex |
| `/ccg:feat` | 智能功能开发 | 规划 → 实施 |
| `/ccg:analyze` | 技术分析（仅分析） | Codex ∥ Gemini |
| `/ccg:debug` | 问题诊断 + 修复 | Codex ∥ Gemini |
| `/ccg:optimize` | 性能优化 | Codex ∥ Gemini |
| `/ccg:test` | 测试生成 | 智能路由 |
| `/ccg:review` | 代码审查（自动 git diff） | Codex ∥ Gemini |

**项目管理**：
| 命令 | 用途 |
|------|------|
| `/ccg:init` | 初始化项目 CLAUDE.md |

**Git 工具**：
| 命令 | 用途 |
|------|------|
| `/ccg:commit` | 智能提交（conventional commit） |
| `/ccg:rollback` | 交互式回滚 |
| `/ccg:clean-branches` | 清理已合并分支 |
| `/ccg:worktree` | Worktree 管理 |

**OpenSpec (OPSX) 封装**：
| 命令 | 用途 |
|------|------|
| `/ccg:spec-init` | 初始化 OpenSpec 环境 + 验证多模型 MCP |
| `/ccg:spec-research` | 需求 → 约束集（并行探索 + OPSX 提案） |
| `/ccg:spec-plan` | 多模型分析 → 消除歧义 → 零决策可执行计划 |
| `/ccg:spec-impl` | 按规范执行 + 多模型协作 + 归档 |
| `/ccg:spec-review` | 双模型交叉审查（独立工具，随时可用） |

**Agent Teams 并行实施**（v1.7.60+，需启用 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`）：
| 命令 | 用途 | 说明 |
|------|------|------|
| `/ccg:team` | **统一工作流（推荐）** | 8 阶段全流程：需求→架构→规划→开发→测试→审查→修复→集成，7 角色自动编排 |
| `/ccg:team-research` | 需求 → 约束集 | 并行探索代码库，Codex + Gemini 双模型分析 |
| `/ccg:team-plan` | 约束 → 并行计划 | 消除歧义，拆分为文件范围隔离的独立子任务 |
| `/ccg:team-exec` | 并行实施 | spawn Builder teammates（Sonnet）并行写代码 |
| `/ccg:team-review` | 双模型审查 | Codex + Gemini 交叉审查，分级处理 Critical/Warning/Info |

---

## 固定 / 可配置项

| 项目 | 默认值 | 可配置 | 说明 |
|------|--------|--------|------|
| 语言 | 中文 | ✗ | 所有模板为中文 |
| 前端模型 | Antigravity | ✓ (v2.1.0+) | init Step 2/4 / 菜单 6，可选 gemini/codex/grok |
| 后端模型 | Codex | ✓ (v2.1.0+) | init Step 2/4 / 菜单 6，可选 gemini/antigravity/grok |
| Gemini 型号 | gemini-3.1-pro-preview | ✓ (v2.1.0+) | 选 gemini 时可配 |
| Grok 型号 | grok-4.7 | ✓ (v3.2.0+) | 可选 grok-4.7 / grok-4.7-build-fast / grok-4.6 / grok-4.5（v3.8.0 起；grok-composer-2.5-fast 自动迁到 grok-4.7-build-fast）|
| 各后端模型 / effort | CLI 默认 | ✓ (v3.8.0+) | `[routing.models.<backend>]` 的 model / effort / reviewEffort，init 与菜单逐后端询问 |
| Kimi 型号 | 空（用 kimi 默认） | ✓ (v3.3.0+) | 选 kimi 时可配 |
| OpenCode 型号 | 空（用 opencode 默认） | ✓ (v3.4.0+) | 选 opencode 时可配，格式 provider/model |
| 协作模式 | smart | ✗ | 最佳实践 |
| 命令数量 | 12 核心 + 18 legacy | ✓ | legacy 可选安装 |

---

## 关键依赖与配置

### TypeScript 依赖

**运行时依赖**：
- `cac@^7.1.1` - CLI 框架
- `inquirer@^15.0.0` - 交互式提示（没有 `list` 类型，用 `select`）
- `ora@^10.0.0` - 加载动画
- `ansis@^4.5.0` - 终端颜色
- `fs-extra@^11.4.1` - 文件系统工具
- `smol-toml@^1.9.1` - TOML 解析
- `i18next@^27.2.11` + `i18next-fs-backend@^2.7.3` - 国际化
- `pathe@^2.0.3` - 跨平台路径

**开发依赖**：
- `typescript@~6.0.3`
- `unbuild@^3.6.1` - 构建工具
- `tsx@^4.23.15` - TypeScript 执行器
- `vitest@5.1.2` + `@vitest/coverage-v8@5.1.2`
- `@types/node@^26`

Node.js：`^22.22.2 || ^24.15.0 || >=26`（`package.json` engines）。

### Go 依赖

- Go 标准库（无外部第三方依赖）

### 配置文件

**用户配置**：
- `~/.claude/.ccg/config.toml` - CCG 主配置

**MCP 配置**：
- `~/.claude.json` - Claude Code MCP 服务配置

---

## 相关文件清单

### 核心源码

```
src/
├── cli.ts                       # CLI 入口
├── cli-setup.ts                 # 命令注册
├── index.ts                     # 模块导出
├── commands/
│   ├── init.ts                  # 初始化命令
│   ├── update.ts                # 更新命令
│   ├── menu.ts                  # 交互式菜单
│   ├── config-mcp.ts            # MCP 配置管理
│   ├── backup.ts                # ccg backup（v3.8.0）
│   ├── doctor.ts / skills.ts    # 健康检查 / 原生技能管理
│   └── diagnose-mcp.ts          # MCP 诊断
├── i18n/
│   └── index.ts                 # 国际化（v1.7.69+）
├── types/
│   ├── cli.ts                   # CLI 类型定义
│   └── index.ts                 # 类型导出
└── utils/
    ├── installer.ts             # 安装器主入口（v1.7.83 重构后）
    ├── installer-data.ts        # 安装数据流
    ├── installer-mcp.ts         # MCP 安装子模块
    ├── installer-prompt.ts      # 提示词安装子模块
    ├── installer-template.ts    # 模板安装子模块
    ├── skill-registry.ts        # Skill Registry（v2.0.0 frontmatter 驱动）
    ├── backup.ts                # 配置快照 / 恢复（v3.8.0）
    ├── backend-models.ts        # 各后端 model / effort + {{MODEL_FLAGS}}（v3.8.0）
    ├── model-selection.ts       # init / 菜单的模型与 effort 选项（v3.8.0）
    ├── migration.ts             # 版本迁移
    ├── version.ts               # 版本检查/下载
    ├── config.ts                # 配置管理
    ├── mcp.ts                   # MCP 工具集成
    ├── platform.ts              # 平台检测
    └── __tests__/               # 单元测试
        ├── installer.test.ts
        ├── installWorkflows.test.ts
        ├── injectConfigVariables.test.ts
        ├── version.test.ts
        ├── config.test.ts
        └── platform.test.ts
```

详见 [src/CLAUDE.md](./src/CLAUDE.md)

### 模板文件

```
templates/
├── commands/                    # 12 个核心命令（go / init / context / commit / rollback / clean-branches / worktree / spec-*）
│   └── agents/                  # 7 个子智能体（planner / ui-ux-designer / init-architect / get-current-datetime / team-architect / team-qa / team-reviewer）
├── commands-legacy/             # 18 个 legacy 命令（workflow / plan / execute / team* / frontend / backend / codex-exec / feat / analyze / debug / optimize / test / review / enhance）
├── engine/                      # 策略文件 + model-router.md + phase-guide.md
├── hooks/                       # 6 个 hook 脚本（含 v3.8.0 的 session-guards.js）
├── codex/                       # Codex 模式：AGENTS.md / config.toml / hooks / agents
├── spec/                        # spec 指南
├── prompts/                     # 56 个专家提示词：7 个后端目录 × 8 个角色
│   ├── antigravity/ claude/ codex/ gemini/ grok/ kimi/ opencode/
│   └── (每个) analyzer / architect / builder / debugger / frontend / optimizer / reviewer / tester
├── output-styles/               # 8 种输出风格
│   ├── engineer-professional.md
│   ├── nekomata-engineer.md
│   ├── laowang-engineer.md
│   ├── ojousama-engineer.md
│   ├── abyss-cultivator.md
│   ├── abyss-concise.md
│   ├── abyss-command.md
│   └── abyss-ritual.md
├── rules/                       # 全局规则（→ ~/.claude/rules/）
│   ├── ccg-skills.md            # 质量关卡自动触发规则
│   ├── ccg-skill-routing.md     # 域知识自动路由规则
│   └── ccg-codegraph.md         # 只在装了 codegraph 时安装（v3.8.0）
└── skills/                      # 47 个 SKILL.md；也是原生插件根（v3.8.0）
    ├── run_skill.js
    ├── SKILL.md
    ├── tools/
    │   ├── verify-security/     # 安全漏洞扫描
    │   ├── verify-quality/      # 代码质量检测
    │   ├── verify-change/       # 变更影响分析
    │   ├── verify-module/       # 模块完整性校验
    │   ├── gen-docs/            # 文档自动生成
    │   ├── override-refusal/    # /hi 反拒绝覆写器
    │   └── lib/                 # 共享工具库
    ├── domains/                 # 11 个目录；npm 包 10 个领域 / 51 个文件（security 不发 npm）
    │   ├── security/            # 红队/蓝队/渗透/审计/逆向/威胁情报
    │   ├── architecture/        # API/缓存/云原生/消息队列/安全架构
    │   ├── devops/              # Git/测试/数据库/性能/可观测性/成本优化
    │   ├── ai/                  # Agent/RAG/LLM安全/Prompt工程
    │   ├── development/         # Go/Python/Rust/TS/Java/C++/Shell
    │   ├── frontend-design/     # UI美学/组件/UX + 4种设计风格
    │   ├── infrastructure/
    │   ├── mobile/
    │   ├── data-engineering/
    │   └── orchestration/
    ├── impeccable/              # 20 个 UI/UX 精打磨技能
    ├── scrapling/               # 网页抓取技能（Cloudflare/WAF 绕过）
    └── orchestration/
        └── multi-agent/
```

详见 [templates/CLAUDE.md](./templates/CLAUDE.md)

### 预编译产物

```
bin/
└── ccg.mjs                              # CLI 入口脚本
```

wrapper 二进制（darwin / linux / windows × amd64 / arm64）不在仓库里：由 CI（`build-binaries.yml`）编译上传到 GitHub Release 并同步 R2 镜像，安装时按平台下载。

---

## 架构图

```mermaid
graph TD
    User["用户"] --> CLI["npx ccg-workflow"]
    CLI --> Init["一键安装"]

    Init --> Commands["~/.claude/commands/ccg/<br/>12 核心 + 18 legacy 命令"]
    Init --> Agents["~/.claude/agents/ccg/<br/>7 个子智能体"]
    Init --> Skills["~/.claude/skills/ccg/<br/>47 个 SKILL.md"]
    Init --> Prompts["~/.claude/.ccg/prompts/<br/>56 个专家提示词"]
    Init --> Binary["~/.claude/bin/<br/>codeagent-wrapper v5.17.0"]
    Init --> MCP["~/.claude.json<br/>MCP 配置（可选）"]

    User2["Claude Code 用户"] --> SlashCmd["/ccg:workflow<br/>/ccg:frontend<br/>..."]
    SlashCmd --> Commands

    Commands --> Wrapper["codeagent-wrapper"]
    Wrapper --> Codex["Codex CLI<br/>(后端)"]
    Wrapper --> Antigravity["Antigravity agy<br/>(默认前端)"]
    Wrapper --> Others["Claude / Gemini / Grok<br/>Kimi / OpenCode"]

    style CLI fill:#90EE90
    style Wrapper fill:#87CEEB
```

---

## 发版规则（必须严格遵守）

每次发版必须完成以下所有步骤，缺一不可：

### 1. 更新版本号
- 编辑 `package.json` 中的 `version` 字段
- 编辑 `.claude-plugin/marketplace.json` 的两处版本：`metadata.version` 和 `plugins[0].version`（`plugin-manifest.test.ts` 校验与 package.json 一致）

### 2. 更新 CHANGELOG.md
- 在顶部添加新版本条目
- 格式：`## [x.y.z] - YYYY-MM-DD`
- 按类别分组：`✨ 新功能` / `🐛 修复` / `🔄 变更` / `🗑️ 移除`

### 3. 更新 README.md
- 更新命令表（如有新增命令）
- 更新使用说明（如有新功能）
- 更新底部版本号

### 4. 更新 CLAUDE.md
- 更新顶部 `Last Updated` 日期和版本号
- 添加变更记录条目
- 更新命令数量、接口表等受影响的章节

### 5. 本地验证

需要 Node.js `^22.22.2 || ^24.15.0 || >=26`（与 `engines` 一致；仓库已无 lint 步骤）。

```bash
pnpm typecheck   # tsc --noEmit，必须在 build 前通过
pnpm build
pnpm test
```

### 6. 提交 + 打 tag 发布

**⛔ 不要在本地跑 `npm publish`。** 自 v3.5.0 起，npm 发布由 GitHub Actions 通过
**Trusted Publishing (OIDC)** 完成，本地和 CI 都不存任何 npm token（[publish.yml](.github/workflows/publish.yml)）。

```bash
git add -A
git commit -m "chore: bump version to x.y.z"
git push origin main

# 推 tag 触发发布（tag 名必须是 v 前缀 + package.json 里的版本号）
git tag -a vx.y.z -m "vx.y.z — 一句话说明"
git push origin vx.y.z
```

CI 会自动跑 typecheck → test → build → 校验 tag 与 `package.json` 一致 → 校验该版本未发布过 →
`npm publish --provenance`。查看结果：

```bash
gh run list --workflow=publish.yml --limit 1
npm view ccg-workflow version          # 确认线上版本
```

需要重跑而不想动 tag 时用 `gh workflow run publish.yml --ref main`。

#### 发布失败排查（OIDC 的坑很隐蔽，报错全是误导）

先用 `--loglevel verbose` 重跑，然后只看这一行：

```
npm http fetch POST <码> https://registry.npmjs.org/-/npm/v1/oidc/token/exchange/package/ccg-workflow
```

| 现象 | 真实含义 | 处理 |
|------|---------|------|
| **没有这一行** | npm 压根没发起 OIDC 交换 | 查是否有残留凭据。**`actions/setup-node` 的 `registry-url` 是元凶**——它会写 `_authToken=${NODE_AUTH_TOKEN}`，无 secret 时展开成空 token，npm 便跳过 OIDC。workflow 里已刻意不设该参数，勿加回 |
| `404` + `package not found` | npm 侧没有该**包**的 Trusted Publisher 记录 | 去 npmjs.com/package/ccg-workflow/access 配（注意是**包**的设置，不是账号设置） |
| `201` | 交换成功 | 正常 |

⚠ 普通日志级别看不到这行，这是区分「workflow 配错」和「npm 后台没配」的唯一依据。
⚠ **provenance 签名成功 ≠ npm 认证成功** —— 那走 Sigstore，与 npm 认证是两条独立路径，极易误判。
⚠ Node 22 自带 npm 10.x 无 OIDC 支持，workflow 里必须先升到 npm 11（`npm install -g npm@11`，需 ≥ 11.5.1）。**不要用 `npm@latest`**。
⚠ **自 2026-07-28 起 npm 发布后要过恶意扫描才可 GET**（通常约 5 分钟，高峰可 15 分钟以上）。`+ pkg@version` 只表示已暂存。再 PUT 同一版本会 409 `Cannot publish over previously staged version`，**不要因此升版本号**。publish.yml 把这条 409 当已暂存，再轮询 `npm view` 最多 15 分钟。若更久仍 404，去查维护者邮箱是否被 hold/block。
https://github.blog/changelog/2026-07-28-npm-publish-time-malware-scanning-and-dual-use-metadata/

npm 网页的 README 有服务端渲染缓存，发布后要等一会儿才更新（无痕也绕不过）；
想立刻确认内容用 `npm view ccg-workflow readme | head -20` 直接读 registry。

### 检查清单
- [ ] package.json 版本号已更新
- [ ] `.claude-plugin/marketplace.json` 两处版本号已更新（metadata.version + plugins[0].version）
- [ ] CHANGELOG.md 已添加新版本条目
- [ ] README.md **和 README.zh-CN.md** 已更新（命令表 + 使用说明 + 底部版本号，两份都要）
- [ ] CLAUDE.md 已更新（Last Updated + 变更记录 + 受影响章节）
- [ ] **⚠ 若修改了 `codeagent-wrapper/` 下的 Go 代码，必须同步 bump 两处版本号：**
  - [ ] `codeagent-wrapper/main.go` → `version = "x.y.z"`
  - [ ] `src/utils/installer.ts` → `EXPECTED_BINARY_VERSION = 'x.y.z'`
  - 两边版本必须一致，否则用户 update 时无法触发 binary 重新下载
  - **⛔ 禁止手动 `gh release upload`！** 推送 Go 代码后 CI（`.github/workflows/build-binaries.yml`）会自动编译 + 上传 GitHub Release + 同步 Cloudflare R2 镜像。手动上传会覆盖 CI 产物且 R2 不会同步
- [ ] `pnpm typecheck` 通过（tsc --noEmit，不可跳过）
- [ ] `pnpm build` 通过
- [ ] `pnpm test` 通过
- [ ] `git push origin main` 成功
- [ ] `git push origin vx.y.z` 成功，且 publish.yml 跑绿
- [ ] `npm view ccg-workflow version` 已是新版本

---

## `dsh-ccg` —— DeepSeek Harness 插件（随本包一起发，不单独发 npm）

`dsh-ccg/` 是 CCG 角色矩阵的 DSH 形态。它**打进 ccg-workflow 的 tarball**
（见 `files` 里那 7 条 `dsh-ccg/` 白名单），由 `ccg dsh install` 装进用户的
harness profile。**一个仓库、一个 npm 包、一个版本号。**

### 安装链路（`src/utils/installer-dsh.ts`）

```
ccg dsh install
  → stagePlugin()   把 <PACKAGE_ROOT>/dsh-ccg 拷到 ~/.dsh/ccg/dsh-ccg
  → wireProfile()   写 profile 的 dependencies["dsh-ccg"]="file:<上面那个路径>"
                    + 追加 dsh.profile.bundles 里的 "dsh-ccg"
  → linkProfile()   dsh plugin --profile <n> install → pnpm install → npm install（依次回退）
```

**⚠ 为什么一定要拷贝而不是直接指 PACKAGE_ROOT**：`npx` 把包解到可被随时清理的
缓存目录，profile 依赖指过去的话，下次 npx 之后就解析不到一个「本来在那儿」的插件。

**⚠ 一个插件要两半才加载**：`dependencies` 和 `dsh.profile.bundles` 缺一不可，
而 `pnpm add` 只写前者。两半都由 `wireProfile()` 写。bundles 是**追加**不是插入 ——
bundle 顺序就是 patch 顺序，挪动别人的条目等于悄悄改了别人的配置分层。

**入口**：菜单 `D. DeepSeek Harness` / 命令 `ccg dsh <install|uninstall|list> [--profile x]`。
`ccg uninstall`（Claude Code 那套）**不会**连带卸载它，两者独立。

### 单独发 npm 的开关（当前关闭）

`.github/workflows/publish-dsh-ccg.yml` 完整可用但**只留了手动触发**。
魔尊 2026-08-29 决定先不单独发。要反悔的话改一行 —— 把
`push: { tags: ['dsh-ccg-v*'] }` 加回 `on:`，然后：

1. 先手工推一次首发（npm Trusted Publisher 只能配在**已存在的包**上）：
   `cd dsh-ccg && npm login && npm publish --access public`
2. 去 **dsh-ccg 包自己的 Access 页**（不是账号设置、不是 ccg-workflow 那条）加
   trusted publisher：GitHub Actions / `fengshao1227` / `ccg-workflow` /
   `publish-dsh-ccg.yml` / `npm-publish`
3. 把 `files` 里那 7 条 `dsh-ccg/` 去掉，避免同一份代码发两遍

### 工具链隔离（已实测）

`vitest.config.ts` 和 `tsconfig.json` 都只 include `src/**`，扫不到 `dsh-ccg/`；
插件自己的测试（14 个文件、138 个 `test()`）用 `node --test` 跑：`cd dsh-ccg && npm test`（需要宿主 harness 的 peer 依赖，见下句软链）。
仓库里的 `dsh-ccg/node_modules` 是指向 `~/.dsh/profiles/node_modules` 的**软链**
（peer 依赖来自宿主 harness），⚠ `.gitignore` 里必须写 `node_modules` **不带斜杠** ——
带斜杠只匹配真目录，软链会被提交进去。

---

**扫描覆盖率**: 95%+
**最后更新**: 2026-12-08
