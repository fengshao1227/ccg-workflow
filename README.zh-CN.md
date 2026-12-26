# CCG - Claude + Codex + Gemini 多模型协作

<div align="center">

<img src="assets/logo/ccg-logo-cropped.png" alt="CCG Workflow" width="400">

[![GitHub stars](https://img.shields.io/github/stars/fengshao1227/ccg-workflow?style=social)](https://github.com/fengshao1227/ccg-workflow)
[![NPM Downloads](https://img.shields.io/npm/dt/ccg-workflow?style=flat-square&color=blue)](https://www.npmjs.com/package/ccg-workflow)
[![npm version](https://img.shields.io/npm/v/ccg-workflow.svg)](https://www.npmjs.com/package/ccg-workflow)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![CI](https://github.com/fengshao1227/ccg-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/fengshao1227/ccg-workflow/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/fengshao1227/ccg-workflow/graph/badge.svg)](https://codecov.io/gh/fengshao1227/ccg-workflow)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-Compatible-green.svg)](https://claude.ai/code)
[![Node](https://img.shields.io/badge/Node.js-%3E%3D22.22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Follow on X](https://img.shields.io/badge/X-@CCG__Workflow-black?logo=x&logoColor=white)](https://x.com/CCG_Workflow)
![star](https://atomgit.com/fengshao1227/ccg-workflow/star/badge.svg)
[![Docs](https://img.shields.io/badge/文档站-ccg.fengshao1227.com-blue?style=for-the-badge&logo=readthedocs&logoColor=white)](https://ccg.fengshao1227.com/)
[![Ask DeepWiki](https://img.shields.io/badge/Ask-DeepWiki-blue?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTEgMTdoLTJ2LTJoMnYyem0yLjA3LTcuNzVsLS45Ljkydi4wMUM0LjE3IDEyLjE3IDE0IDEzIDE0IDEzaC0yYzAtMS4xLjktMiAyLTJzMi0uOSAyLTItLjktMi0yLTJINmMwLTIuMjEgMS43OS00IDQtNGgyYzIuMjEgMCA0IDEuNzkgNCA0IDAgLjg4LS4zNiAxLjY4LS45MyAyLjI1eiIgZmlsbD0id2hpdGUiLz48L3N2Zz4=)](https://deepwiki.com/fengshao1227/ccg-workflow)

[简体中文](./README.zh-CN.md) | [English](./README.md) | [**完整文档**](https://ccg.fengshao1227.com/)

</div>

## ♥️ Sponsor

[![ModelGo](assets/sponsors/modelgo-zh.png)](https://modelgo.ai/?utm_source=ccg-workflow&utm_medium=sponsorship&utm_content=readme&campaign_id=ccg-workflow&ad_group_id=readme)

感谢 [ModelGo](https://modelgo.ai/?utm_source=ccg-workflow&utm_medium=sponsorship&utm_content=readme&campaign_id=ccg-workflow&ad_group_id=readme) 赞助了本项目！ModelGo 是面向开发者、团队和企业的一站式 AI 模型聚合平台，提供 Claude、GPT、Gemini、DeepSeek 等热门模型和图片、语音、视频最新多模态模型。兼容 OpenAI 和 Anthropic 协议，服务可用性 99.99%，并提供 7×24 小时技术支持。调用费用逐笔可查，提供可视化看板，支持预算与消费上限管理。注册即享 6 折 DeepSeek V4.1 Flash，首次充值最高可享 25 美元奖励。通过[此注册链接](https://modelgo.ai/?utm_source=ccg-workflow&utm_medium=sponsorship&utm_content=readme&campaign_id=ccg-workflow&ad_group_id=readme)注册即可开用。

> 💡 ModelGo 同时提供 Anthropic 原生兼容端点，可直接作为 Claude Code 的 API 提供方 —— 运行 `npx ccg-workflow` 在 Step 1 选择 ModelGo，填入 Key 即可。

---

[![88API Token聚合平台](assets/sponsors/88api.jpg)](https://88api.net/sign-up?aff=hH2T)

感谢 [88API Token聚合平台](https://88api.net/sign-up?aff=hH2T) 赞助了本项目！88API 是一家由香港企业运营并且主要面向开发者、创作者与 AI 应用用户的一站式多模型 API 平台，通过统一接口接入文本、图片、语音和视频模型，覆盖 AI 编程、智能翻译、内容创作、配音、图像生成、视频生成等常见工作流。系统 Provider 中自由添加并切换，支持国际主流付款方式，可提供发票，提供企业级稳定服务。官网：[88api.net](https://88api.net)。通过[此注册链接](https://88api.net/sign-up?aff=hH2T)注册即可开用。

> 💡 88API 同时提供 Anthropic 原生兼容端点（`https://api.88api.net`），可直接作为 Claude Code 的 API 提供方 —— 运行 `npx ccg-workflow` 在 Step 1 选择 88API Token聚合平台，填入 Key 即可。

---

<a href="https://apione.ai/?source=ccg-workflow"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/sponsors/apione-dark.png"><img src="assets/sponsors/apione.png" alt="APIONE" width="340"></picture></a>

感谢 [APIONE](https://apione.ai/?source=ccg-workflow) 对本项目的赞助！还在为模型掺水、提示词注入、上游不稳定而烦恼？APIONE 坚持 0 掺水、0 注入，支持 Claude、GPT、Gemini 等主流模型，兼容 Claude Code、Codex 等 AI 编程工具。欢迎各大中转站个人用户接入，提供专属代理价格，量大更优惠！通过[此注册链接](https://apione.ai/?source=ccg-workflow)注册即可开用。

> 💡 APIONE 同时提供 Anthropic 原生兼容端点（`https://api.apione.ai`），可直接作为 Claude Code 的 API 提供方 —— 运行 `npx ccg-workflow` 在 Step 1 选择 APIONE，填入 Key 即可。

---

[![PackyCode](assets/sponsors/packycode.png)](https://www.packyapi.ai/register?aff=m21P)

感谢 [PackyCode](https://www.packyapi.ai/register?aff=m21P) 赞助了本项目！PackyCode 是稳定、高效的 API 中转服务商，一句话接入主流大模型。统一域名、统一密钥、智能容灾切换，97% 可用性。人民币 1:1 充值，无汇率无手续费坑；新用户首充立享折扣 + $1 免费体验额度，多分组折扣低至 2 折起，提供专属 Codex / Claude Code 高速通道。通过[此注册链接](https://www.packyapi.ai/register?aff=m21P)注册即可开用。

> 💡 PackyCode 同时提供 Anthropic 原生兼容端点，可直接作为 Claude Code 的 API 提供方 —— 运行 `npx ccg-workflow` 在 Step 1 选择 PackyCode，填入 Key 即可。

---

[![APIMart](assets/sponsors/apimart.jpg)](https://go.apimart.ai/gh-ccg-workflow)

感谢 [APIMart](https://go.apimart.ai/gh-ccg-workflow) 赞助了本项目！APIMart 是专注 AI 图片/视频生成的低价 API 平台，GPT-Image-2 低至 $0.006/张，1 美元可出图 160+ 张。图片、视频一套异步 API 通吃，提交任务拿 ID、回调取结果，跑批万张不超时、换模型不改代码。按量付费、无月费，通过[此注册链接](https://go.apimart.ai/gh-ccg-workflow)注册即可开用。

> 💡 APIMart 同时提供 Anthropic 原生兼容端点，可直接作为 Claude Code 的 API 提供方 —— 运行 `npx ccg-workflow` 在 Step 1 选择 APIMart，填入 Key 即可。

---

## 只安装需要的 Skills（v3.7.0）

Skills 可以独立安装，也可以在 CCG 初始化向导里选择。每个选中的技能都有一个 `ccg-` 原生入口，脚本和参考资料保存在版本化源码缓存里。

```bash
npx ccg-workflow skills catalog
npx ccg-workflow skills install verify-quality seo-page-builder
npx ccg-workflow skills list --installed --json
npx ccg-workflow skills update
npx ccg-workflow skills remove seo-page-builder
# 装入 Codex 原生 Skills
npx ccg-workflow skills install verify-quality --target codex
# 给完整框架保存按需选择
npx ccg-workflow init --skills verify-quality,verify-security
npx ccg-workflow doctor --json
```

Claude Code 使用 `/ccg-verify-quality`，Codex 使用 `$ccg-verify-quality`。管理器只暴露选中的入口，保留完整资源依赖，遇到归属冲突会拒绝覆盖，修改过的缓存也会保留。菜单新增 **S. Skills 管理**、**V. 环境诊断**。重装沿用最新选择；`--skills all` 选择完整目录，`--skills none` 为空选择。已有全量安装可继续使用兼容模式。

`doctor --json` 输出带 schema 版本的检查报告，包括 check ID、状态、修复指引和失败/警告数量。它识别真实 Claude/Codex/Skills-only 模式，检查所选后端（包括审查路由）、Hook 注册和受管技能；失败退出码为 1。版本和文件检查验证配置状态，不调用模型，也不代表厂商 API 可用性验证。

独立 Codex 模式检查自身 CLI、配置和已安装文件；共享 Claude 路由配置为可选，缺少外部模型委派工具时给出警告和安装指引。

模型动作 Hook 跟随实际路由和具体型号，同一后端只调用一次；纯 Claude 配置使用原生 Agent。原生模式按需发现技能，兼容模式的知识片段有固定大小上限。

### Claude 规划，OpenCode / DeepSeek 实施

先在 OpenCode 用 `/connect` 配好 provider，再运行 `opencode models`（DeepSeek 可用 `opencode models deepseek`）查询实际型号。在 CCG 模型菜单选择 **OpenCode** 并填写对应的 `provider/model`。Claude Code 继续负责主控，worker 通过已有 wrapper 执行；改路由、重装和更新都会保留型号，CCG 不接管 provider 凭据。

## 🐳 CCG 的 DeepSeek Harness 形态 —— `dsh-ccg`

同一套角色矩阵，原生跑在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 里。它**随本包一起发**，不用装第二个东西，也没有第二个版本号要对。

```bash
npx ccg-workflow dsh install    # 装进找到的所有 profile；--profile <name> 只装一个
npx ccg-workflow dsh list       # 看哪些 profile 装了
```

或者跑 `npx ccg-workflow` 选 **`D. DeepSeek Harness`**。

支持 dsh `0.2.0-rc.2`、`0.2.1-alpha.2` 与 `0.2.2-rc.5`。更新 CCG 后重新运行 `npx ccg-workflow@latest dsh install`，再重启 dsh。配置保存在各 profile 的 `cordis.patch.yml`，CCG 卡片位于「设置 → 内置插件」。

七个角色委派工具，各自跑在自己的模型上、带着自己的专家人设 —— 外加两件 Claude Code 那边做不了这么干净的事：

- **模型群。** 给一个角色挂多个模型，它们拿同一份简报各自独立作答，答案**在对话流里并排渲染**。不投票、不取平均 —— 分歧处才是结论。
- **常驻队友。** `ccg_team` 把角色雇成跨轮次存活的同事，独占自己的文件（撞车的雇佣是**直接拒绝**，不是警告一下），干完自己报回来。每次雇人都会先请你确认。

不依赖任何外部 CLI、没有二进制桥接、没有冷启动税 —— 每一跳都是 provider API 请求。源码在 [`dsh-ccg/`](./dsh-ccg)，[完整说明 →](./dsh-ccg/README.zh-CN.md)

## 🧩 作者的另一个项目

**[DSH Marketplace](https://dshmarketplace.dev/zh)** — [DeepSeek Harness 插件](https://dshmarketplace.dev/zh/plugins)目录，2500+ 插件、14 个分类，中英双语。

不是广告位，和 CCG 同一个作者。做它的起因很朴素：DSH 插件涨得飞快，但想知道「这插件干什么的、现在还装不装得上、命令到底是哪一条」，还得一个个点进 GitHub README 里翻。所以这里的安装命令都会先扔进一次性容器里真跑一遍，**装得上才打勾；装不上的会直接写明原因**（埋在大仓库子目录里、压根没发 npm 包之类）。是验证过的索引，不是又一份 awesome 列表。

```bash
dsh plugin --profile web add dshmarketplace-plugin   # 装进 DSH，在 harness 里直接搜插件
npx dshmarketplace-cli add owner/repo                # 命令行装任意插件
```

另有 [Python SDK](https://github.com/DshMarketPlace/dshmarketplace-py) 和[公开 API](https://dshmarketplace.dev/zh/api-docs)。站还很早期，欢迎去 [GitHub](https://github.com/DshMarketPlace) 提 issue 吐槽，插件作者也欢迎[自荐](https://dshmarketplace.dev/zh/submit)。

---

## CCG 是什么？

**CCG 是 Claude Code 的工作流引擎。** 它让 Claude 变成多模型编排器 —— Claude 保持主控地位，通过 Go 编译的 codeagent-wrapper 将专业任务分发给 Codex（OpenAI）、Grok（xAI）、Kimi Code（Moonshot）和 Antigravity。

一条命令，描述你要做什么，引擎自动处理一切。

```bash
npx ccg-workflow    # 60 秒安装
```

## 架构

<div align="center">
<img src="assets/readme/architecture-zh.png" alt="CCG 架构" width="800">
</div>

**Claude Code** 是主控编排器。它分析你的意图、选择策略、管理整个工作流。**Hook 引擎**每轮注入状态，确保 Claude 永不丢失上下文 —— 即使上下文被压缩。**codeagent-wrapper**（编译的 Go 二进制）作为桥梁，将 Claude 连接到外部模型进行并行分析和审查。

## 工作流程

```
你: /ccg:go 给这个 API 加 JWT 认证

CCG 引擎:
  1. 读取项目上下文（git 状态、技术栈、文件结构）
  2. 分类：功能 / L 复杂度 / 后端 / 高风险
  3. 选择策略：full-collaborate（全协作）
  4. 创建 .ccg/tasks/add-jwt-auth/task.json
  5. 启动双模型并行分析（Codex + Antigravity）
  6. 生成计划 → 硬停等你审批
  7. 派生 Agent Teams Builder 并行实施
  8. 运行质量关卡 + 双模型交叉审查
  9. 报告结果

每一轮，Hook 自动注入：
  <ccg-state>
  任务: add-jwt-auth (进行中)
  策略: full-collaborate
  阶段: 4-实施
  </ccg-state>
```

## 10 种内置策略

引擎根据任务类型和复杂度自动选择最佳策略：

| 策略 | 适用场景 | 外部模型 | Agent Teams |
|------|---------|:---:|:---:|
| `direct-fix` | 简单 bug，单文件 | — | — |
| `quick-implement` | 小功能，范围明确 | — | — |
| `guided-develop` | 中等功能，需要规划 | 单模型 | — |
| `full-collaborate` | 复杂功能，跨模块 | 双模型并行 | ✓ |
| `debug-investigate` | 复杂 bug，原因未知 | 双模型诊断 | — |
| `refactor-safely` | 代码重构 | 双模型审查 | — |
| `deep-research` | 技术调研 | 双模型探索 | — |
| `optimize-measure` | 性能优化 | 可选 | — |
| `review-audit` | 代码审查 | 双模型交叉审查 | — |
| `git-action` | commit、rollback、分支 | — | — |

简单任务零开销快速执行。复杂任务调动全部引擎能力。

## 核心能力

### Hook 引擎 — 永不丢失上下文

4 个 JavaScript Hook 为每个 Claude Code 会话注入状态：

| Hook | 触发时机 | 作用 |
|------|---------|------|
| `workflow-state.js` | 每轮用户消息 | 注入当前任务状态面包屑 |
| `session-start.js` | 会话开始/压缩 | 重新注入完整项目上下文 |
| `subagent-context.js` | Agent/Bash 调用 | 将 spec 直接注入子 agent 的 prompt |
| `skill-router.js` | 每轮用户消息 | 按关键词自动注入域知识 |

上下文在压缩后自动恢复。子 agent 出生即带 spec。零状态丢失。

第五个脚本 `session-guards.js` 只在你开启下方「会话护栏」时才起作用。

### 任务系统 — 持久化生命周期

中等及以上复杂度的任务获得持久化目录：

```
.ccg/tasks/add-jwt-auth/
├── task.json         # 状态、策略、阶段、门控
├── requirements.md   # 增强需求
├── plan.md           # 已审批的实施计划
├── context.jsonl     # 子 agent 注入的 spec 文件
├── review.md         # 审查结果
└── research/         # 持久化研究成果
```

### 质量关卡 — 内置安全与质量检查

| 关卡 | 触发条件 |
|------|---------|
| `/ccg:verify-security` | 新模块、安全相关变更 |
| `/ccg:verify-quality` | 变更超过 30 行 |
| `/ccg:verify-change` | 文档同步检查 |
| `/ccg:verify-module` | 模块结构检查 |
| `/ccg:gen-docs` | 自动生成 README + DESIGN |

### 域知识秘典

当你的消息提到缓存、RAG、Kubernetes 等关键词时，对应的知识文件自动注入。npm 包内含 10 大领域、51 个文件：

`架构` · `DevOps` · `AI/MLOps` · `开发语言` · `前端设计` · `基础设施` · `移动端` · `数据工程` · `编排` · `SEO`

安全类笔记（`domains/security/`）只在 GitHub 仓库里，不随 npm 发布。

### 独立技能 — 实战建站工作流（v3.5.1 新增）

自成体系的技能，可单独 `/ccg:` 调用，也会按意图自动触发。全部来自真实建站运维，脚本一并打包：

| 技能 | 作用 |
|------|------|
| `/ccg:bt-panel` | 通过 **宝塔 / aaPanel** HTTP API 操控服务器 —— 部署构建、更新线上站点、读写文件、执行 shell、跑 MySQL。无需 SSH / rsync，只要面板地址 + API 密钥。自带 `bt_client.py` + 一键部署 `bt_deploy.py`。 |
| `/ccg:seo-page-builder` | 创建 / 审计 / 优化 **SEO 工具页**（AI generator / remover / enhancer / converter / editor）。SERP 意图驱动，附可跑的 `onpage-audit.py` 关键词密度量具。 |
| `/ccg:adsense-site-auditor` | 按官方完整清单审计站点的 **Google AdSense** 达标度 —— 资格、归属、内容质量、ads.txt、隐私、发布商政策 —— 申请前自查或被拒后排障。 |

> `bt-panel` 的凭据只从环境变量 / git-ignored 的 `sites.json` 读取，无任何硬编码。`seo-page-builder` 改编自 yuzeiki 的同名技能（见其 SKILL.md）。

## 命令

### 核心命令（v3.0 默认安装 12 个）

| 命令 | 说明 |
|------|------|
| `/ccg:go` | **智能入口** — 描述你要做什么，引擎自动处理 |
| `/ccg:commit` | 智能 Conventional Commit |
| `/ccg:rollback` | 交互式回滚 |
| `/ccg:clean-branches` | 清理已合并分支 |
| `/ccg:worktree` | Worktree 管理 |
| `/ccg:init` | 初始化项目 CLAUDE.md |
| `/ccg:context` | 项目上下文管理 |

### OpenSpec 集成

| 命令 | 说明 |
|------|------|
| `/ccg:spec-init` | 初始化 OPSX 环境 |
| `/ccg:spec-research` | 需求 → 约束集 |
| `/ccg:spec-plan` | 零决策可执行计划 |
| `/ccg:spec-impl` | 按规范实施 + 归档 |
| `/ccg:spec-review` | 双模型交叉审查 |

### Legacy 模式（额外 18 个命令）

包括 `/ccg:workflow`、`/ccg:plan`、`/ccg:execute`、`/ccg:frontend`、`/ccg:backend`、`/ccg:analyze`、`/ccg:debug`、`/ccg:optimize`、`/ccg:test`、`/ccg:review`、`/ccg:team` 等。

## 快速开始

**方式 A：完整安装（多模型编排 + 命令 + hooks + binary，推荐）**

```bash
# 安装（交互式 4 步向导）
npx ccg-workflow

# 或非交互式使用默认配置
npx ccg-workflow init --skip-prompt
```

需要 **Node.js 22.22.2+**（或 24.15+ / 26+）和 **Claude Code CLI**。Codex CLI、Grok CLI、Kimi Code CLI 和 Antigravity 为可选（启用多模型功能）。

**方式 B：原生插件（仅技能，零依赖）**

只想要 CCG 的技能（建站三件套、质量关卡、frontend-design、域知识），不需要多模型编排时：

```bash
claude plugin marketplace add fengshao1227/ccg-workflow
claude plugin install ccg@ccg
```

技能以 `/ccg:<skill>` 形式调用。无需 npx、无需 binary。多模型命令因含模板占位符不随插件分发，需方式 A。

> v3.8.0 之前插件只暴露一个技能（`ccg:ccg-skills`），而不是全部 47 个。之前装过的，先运行 `claude plugin marketplace update ccg`，再运行 `claude plugin update ccg@ccg`。

## CLI 命令大全

```bash
npx ccg-workflow                          # 交互式菜单（也可 ccg menu）
npx ccg-workflow init                     # 4 步安装向导
npx ccg-workflow update                   # 更新模板、hooks 和 binary（交互式）
npx ccg-workflow backup list              # CCG 改配置前自动拍的快照
npx ccg-workflow backup restore latest    # 恢复一份（恢复前先给当前状态拍快照）
npx ccg-workflow backup prune --keep 10   # 只保留最新 N 份
npx ccg-workflow doctor                   # 环境健康检查
npx ccg-workflow doctor --json            # 机器可读的诊断报告
npx ccg-workflow skills list              # 查看目录与原生选择
npx ccg-workflow status                   # 安装概况
npx ccg-workflow codex-mode install       # 安装 Codex 主导模式
npx ccg-workflow codex-mode uninstall     # 卸载 Codex 主导模式
npx ccg-workflow dsh install              # 装进 DeepSeek Harness
npx ccg-workflow dsh list                 # 看哪些 dsh 配置档装了
npx ccg-workflow dsh uninstall            # 从全部配置档移除
npx ccg-workflow uninstall                # 卸载 CCG
npx ccg-workflow config mcp               # 配置 MCP Token
npx ccg-workflow diagnose-mcp             # 诊断 MCP 问题
```

## 配置

```
~/.claude/
├── commands/ccg/          # 斜杠命令
├── hooks/ccg/             # Hook 脚本（6 个文件）
├── skills/ccg/            # 兼容模式的全量技能
├── skills/ccg-<slug>      # 已选择的原生技能入口
├── .ccg-skills/           # 原生选择清单与资源缓存
├── rules/                 # 自动触发规则
├── .ccg/
│   ├── config.toml        # 模型路由、各后端模型与推理强度、MCP、性能配置
│   ├── backups/           # 配置快照（ccg backup；卸载时保留）
│   ├── engine/            # 10 个策略文件 + 模型路由器
│   └── prompts/           # 7 个后端的专家提示词（codex/claude/antigravity/gemini/grok/kimi/opencode）
└── bin/codeagent-wrapper  # 多模型桥接（Go 二进制）
```

### 模型与推理强度

`init` 和菜单的模型路由会对每个选中的后端询问模型（列表里的 id、CLI 默认或自定义）、推理强度，以及可选的、更高的审查强度。按后端保存：

```toml
[routing.models.codex]
model = "gpt-6.2-sol"   # 留空 = 用 CLI 自己的默认
effort = "medium"       # 不写 = CLI 默认
reviewEffort = "high"   # 审查调用用它代替 effort
```

模板把它们作为 `--model`、`--effort`、`--review-effort` 传给 `codeagent-wrapper`。每个参数都可以加 `<后端>=` 前缀，例如 `--model codex=gpt-6.2-sol --effort antigravity=high`。Gemini 和 Kimi 没有推理强度参数，effort 对它们无效；不认识的强度级别记日志后丢弃。旧的 `--gemini-model` / `--grok-model` / `--kimi-model` / `--opencode-model` 参数和 `geminiModel` / `grokModel` 等旧配置项照常可用。Grok 默认改为 `grok-4.7`，已保存的 `grok-composer-2.5-fast` 会自动换成 `grok-4.7-build-fast`。

### 环境变量

在 `~/.claude/settings.json` 的 `"env"` 中设置：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `CODEX_TIMEOUT` | `7200` | Wrapper 超时（秒） |
| `CODEAGENT_POST_MESSAGE_DELAY` | `5` | 完成后延迟（秒） |
| `CODEAGENT_BROWSER` | `default` | 设为 `builtin` 时不自动打开系统浏览器 |
| `CODEAGENT_AGY_SETTINGS` | - | 作为 `--settings` 传给 agy 的配置文件（需 agy 支持该参数） |
| `CODEAGENT_AGY_REQUIRE_APPROVAL` | 未设置 | 设为 `1` 时不再给 agy 传 `--dangerously-skip-permissions`（v3.8.0 起默认传：无头运行的 agy 会拒绝所有需要确认的操作） |
| `CODEAGENT_MODEL` / `CODEAGENT_EFFORT` | 未设置 | 没有任何参数时兜底的模型 / 推理强度（优先级最低） |
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` | 未设置 | 设为 `1` 启用 Agent Teams 并行 |

### 会话护栏（可选）

默认关闭。设 `CCG_GUARDS=all`，或用逗号列出要开的护栏：

| 护栏 | 提示的情况 |
|------|-----------|
| `long-command` | Bash 命令超过 `CCG_GUARD_MAX_COMMAND`（8000）字符。只在 Windows 上检查（Git Bash 会静默截断长命令），`CCG_GUARD_FORCE_LONG=1` 对所有系统生效 |
| `wrapper-concurrency` | 已有 `CCG_GUARD_MAX_WRAPPERS`（4）个 `codeagent-wrapper` 在跑时又发起新调用 |
| `repeat-failure` | 同一条命令以同样的错误失败 `CCG_GUARD_MAX_REPEAT`（3）次后的下一次相同尝试 |

`CCG_GUARD_MODE=warn`（默认）只在 Claude 的上下文里加提示，`block` 直接拒绝这次调用。`CCG_GUARD_STATE_DIR` 可改状态文件目录。`repeat-failure` 依赖 `PostToolUseFailure` hook，CCG 只在检测到 Claude Code 2.1.101 及以上时注册它。护栏自身出错时一律放行。

## 更新 / 卸载

```bash
npx ccg-workflow@latest update   # 更新到最新版
npx ccg-workflow doctor          # 更新后健康检查
npx ccg-workflow uninstall       # 彻底卸载（保留 ~/.claude/.ccg/backups）
```

## 致谢

- [stellarlinkco/myclaude](https://github.com/stellarlinkco/myclaude) — codeagent-wrapper 灵感来源
- [UfoMiao/zcf](https://github.com/UfoMiao/zcf) — Git 工具参考
- [mindfold-ai/Trellis](https://github.com/mindfold-ai/Trellis) — Hook 状态注入模式
- [ace-tool](https://linux.do/t/topic/1344562) — MCP 代码检索

## 贡献者

<!-- readme: contributors -start -->
<table>
<tr>
    <td align="center"><a href="https://github.com/fengshao1227"><img src="https://avatars.githubusercontent.com/fengshao1227?v=4&s=100" width="100;" alt="fengshao1227"/><br /><sub><b>fengshao1227</b></sub></a></td>
    <td align="center"><a href="https://github.com/SXP-Simon"><img src="https://avatars.githubusercontent.com/SXP-Simon?v=4&s=100" width="100;" alt="SXP-Simon"/><br /><sub><b>SXP-Simon</b></sub></a></td>
    <td align="center"><a href="https://github.com/RebornQ"><img src="https://avatars.githubusercontent.com/RebornQ?v=4&s=100" width="100;" alt="RebornQ"/><br /><sub><b>RebornQ</b></sub></a></td>
    <td align="center"><a href="https://github.com/Sakuranda"><img src="https://avatars.githubusercontent.com/Sakuranda?v=4&s=100" width="100;" alt="Sakuranda"/><br /><sub><b>Sakuranda</b></sub></a></td>
    <td align="center"><a href="https://github.com/Mriris"><img src="https://avatars.githubusercontent.com/Mriris?v=4&s=100" width="100;" alt="Mriris"/><br /><sub><b>Mriris</b></sub></a></td>
    <td align="center"><a href="https://github.com/23q3"><img src="https://avatars.githubusercontent.com/23q3?v=4&s=100" width="100;" alt="23q3"/><br /><sub><b>23q3</b></sub></a></td>
    <td align="center"><a href="https://github.com/MrNine-666"><img src="https://avatars.githubusercontent.com/MrNine-666?v=4&s=100" width="100;" alt="MrNine-666"/><br /><sub><b>MrNine-666</b></sub></a></td>
</tr>
<tr>
    <td align="center"><a href="https://github.com/GGzili"><img src="https://avatars.githubusercontent.com/GGzili?v=4&s=100" width="100;" alt="GGzili"/><br /><sub><b>GGzili</b></sub></a></td>
</tr>
</table>
<!-- readme: contributors -end -->

## 联系

- **X (Twitter)**: [@CCG_Workflow](https://x.com/CCG_Workflow)
- **Email**: [fengshao1227@gmail.com](mailto:fengshao1227@gmail.com)
- **Issues**: [GitHub Issues](https://github.com/fengshao1227/ccg-workflow/issues)
- **社区**: [Linux.do](https://linux.do)

## Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=fengshao1227/ccg-workflow&type=timeline&legend=top-left)](https://www.star-history.com/#fengshao1227/ccg-workflow&type=timeline&legend=top-left)

## 许可证

MIT

---

v3.8.6 | [Issues](https://github.com/fengshao1227/ccg-workflow/issues) | [Contributing](./CONTRIBUTING.md)
