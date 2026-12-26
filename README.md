# CCG - Claude + Codex + Gemini Multi-Model Collaboration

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
[![Docs](https://img.shields.io/badge/Docs-ccg.fengshao1227.com-blue?style=for-the-badge&logo=readthedocs&logoColor=white)](https://ccg.fengshao1227.com/)
[![Ask DeepWiki](https://img.shields.io/badge/Ask-DeepWiki-blue?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTEgMTdoLTJ2LTJoMnYyem0yLjA3LTcuNzVsLS45Ljkydi4wMUM0LjE3IDEyLjE3IDE0IDEzIDE0IDEzaC0yYzAtMS4xLjktMiAyLTJzMi0uOSAyLTItLjktMi0yLTJINmMwLTIuMjEgMS43OS00IDQtNGgyYzIuMjEgMCA0IDEuNzkgNCA0IDAgLjg4LS4zNiAxLjY4LS45MyAyLjI1eiIgZmlsbD0id2hpdGUiLz48L3N2Zz4=)](https://deepwiki.com/fengshao1227/ccg-workflow)

[简体中文](./README.zh-CN.md) | English | [**Documentation**](https://ccg.fengshao1227.com/)

</div>

## ♥️ Sponsor

[![ModelGo](assets/sponsors/modelgo-en.png)](https://modelgo.ai/?utm_source=ccg-workflow&utm_medium=sponsorship&utm_content=readme&campaign_id=ccg-workflow&ad_group_id=readme)

Thanks to [ModelGo](https://modelgo.ai/?utm_source=ccg-workflow&utm_medium=sponsorship&utm_content=readme&campaign_id=ccg-workflow&ad_group_id=readme) for sponsoring this project! ModelGo is a one-stop AI model aggregation platform for developers, teams and enterprises, serving Claude, GPT, Gemini, DeepSeek and other popular models alongside the latest image, speech and video models. It speaks both the OpenAI and Anthropic protocols, with 99.99% availability and 24/7 technical support. Every call is itemized, with visual dashboards and budget and spending caps. New users get DeepSeek V4.1 Flash at 40% off, and up to $25 in bonus credit on their first top-up. [Sign up here](https://modelgo.ai/?utm_source=ccg-workflow&utm_medium=sponsorship&utm_content=readme&campaign_id=ccg-workflow&ad_group_id=readme) to get started.

> 💡 ModelGo also exposes an Anthropic-compatible endpoint, so it can serve as your API provider for Claude Code itself — run `npx ccg-workflow`, pick ModelGo at Step 1, and paste your key.

---

[![88API Token聚合平台](assets/sponsors/88api.jpg)](https://88api.net/sign-up?aff=hH2T)

Thanks to [88API Token Aggregation Platform](https://88api.net/sign-up?aff=hH2T) for sponsoring this project! 88API is a one-stop multi-model API platform run by a Hong Kong company, built mainly for developers, creators and AI application users. One unified interface reaches text, image, voice and video models, covering common workflows such as AI coding, translation, content creation, voice-over, image generation and video generation. Add it as a provider in your tools and switch between them freely. Major international payment methods are accepted, invoices are available, and the service is enterprise-grade and stable. Website: [88api.net](https://88api.net). [Sign up here](https://88api.net/sign-up?aff=hH2T) to get started.

> 💡 88API also exposes an Anthropic-compatible endpoint (`https://api.88api.net`), so it can serve as your API provider for Claude Code itself — run `npx ccg-workflow`, pick 88API Token聚合平台 at Step 1, and paste your key.

---

<a href="https://apione.ai/?source=ccg-workflow"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/sponsors/apione-dark.png"><img src="assets/sponsors/apione.png" alt="APIONE" width="340"></picture></a>

Thanks to [APIONE](https://apione.ai/?source=ccg-workflow) for sponsoring this project! Tired of watered-down models, injected prompts and unstable upstreams? APIONE guarantees zero dilution and zero prompt injection, serves Claude, GPT, Gemini and other mainstream models, and works with AI coding tools such as Claude Code and Codex. Relay operators and individual users are welcome to connect, with dedicated reseller pricing and better rates at higher volume. [Sign up here](https://apione.ai/?source=ccg-workflow) to get started.

> 💡 APIONE also exposes an Anthropic-compatible endpoint (`https://api.apione.ai`), so it can serve as your API provider for Claude Code itself — run `npx ccg-workflow`, pick APIONE at Step 1, and paste your key.

---

[![PackyCode](assets/sponsors/packycode.png)](https://www.packyapi.ai/register?aff=m21P)

Thanks to [PackyCode](https://www.packyapi.ai/register?aff=m21P) for sponsoring this project! PackyCode is a stable, high-throughput API gateway for leading models — one domain, one key, automatic failover, 97% availability. Dedicated high-speed routes for Codex and Claude Code. Pay in RMB 1:1 with no FX markup or top-up fees; new users get a first-charge discount plus $1 in free credits, and eligible groups start from 20% of list price. [Sign up here](https://www.packyapi.ai/register?aff=m21P) to get started.

> 💡 PackyCode also exposes an Anthropic-compatible endpoint, so it can serve as your API provider for Claude Code itself — run `npx ccg-workflow`, pick PackyCode at Step 1, and paste your key.

---

[![APIMart](assets/sponsors/apimart.jpg)](https://go.apimart.ai/gh-ccg-workflow)

Thanks to [APIMart](https://go.apimart.ai/gh-ccg-workflow) for sponsoring this project! APIMart is a low-cost API platform for AI image & video generation — GPT-Image-2 from $0.006/image, 160+ images per dollar. One async API covers both image and video: submit a task, get an ID, fetch results via polling or callback. Batch tens of thousands of images without timeouts, switch models without changing code. Pay-as-you-go with no monthly fee — [sign up here](https://go.apimart.ai/gh-ccg-workflow) to get started.

> 💡 APIMart also exposes an Anthropic-compatible endpoint, so it can serve as your API provider for Claude Code itself — run `npx ccg-workflow`, pick APIMart at Step 1, and paste your key.

---

## Choose the skills you use (v3.7.0)

Install native skills independently, or select them during the CCG setup wizard. Each selected skill gets a `ccg-` entry; its scripts and references live in a versioned source cache.

```bash
npx ccg-workflow skills catalog
npx ccg-workflow skills install verify-quality seo-page-builder
npx ccg-workflow skills list --installed --json
npx ccg-workflow skills update
npx ccg-workflow skills remove seo-page-builder
# Codex native skills
npx ccg-workflow skills install verify-quality --target codex
# Configure the framework with a saved selection
npx ccg-workflow init --skills verify-quality,verify-security
npx ccg-workflow doctor --json
```

Claude Code uses `/ccg-verify-quality`; Codex uses `$ccg-verify-quality`. The manager exposes only selected entries, keeps supporting resources together, refuses ownership conflicts and preserves edited caches. The menu has **S. Manage Skills** and **V. Doctor**. Reinstalling retains the latest selection; `--skills all` selects the catalog and `--skills none` selects none. Existing full installations remain available as compatibility mode.

`doctor --json` returns a versioned report with check IDs, status, remediation, and failure/warning counts. It detects the actual Claude/Codex/Skills-only mode, validates the selected backends (including review routes), Hook registrations and managed skills. Failures exit with code 1. Version and filesystem checks establish configuration health; they do not call a model or prove vendor API access.

Standalone Codex mode checks its own CLI, configuration and installed files. Missing shared Claude routing is optional; missing external delegation tools are reported as warnings with setup instructions.

Model-action Hooks now follow the configured routes and concrete model IDs, avoid duplicate calls to one backend, and use native Agents for pure Claude setups. Native mode uses on-demand skill discovery; legacy knowledge excerpts have a fixed size limit.

### Use an OpenCode worker, including DeepSeek

Configure your provider in OpenCode with `/connect`, then query `opencode models` (or `opencode models deepseek`) for its actual model IDs. In CCG's model menu choose **OpenCode** and enter that `provider/model`. Keep Claude Code as the coordinator; the worker runs through the existing wrapper. CCG preserves the chosen model when changing routing, reinstalling or updating, and does not manage the provider credentials.

## 🐳 CCG on DeepSeek Harness — `dsh-ccg`

The same role matrix, running natively inside [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). It ships **inside this package** — no second install, no second version to track.

```bash
npx ccg-workflow dsh install    # every profile found; --profile <name> for one
npx ccg-workflow dsh list       # which profiles have it
```

Or pick **`D. DeepSeek Harness`** from `npx ccg-workflow`.

Requires dsh `0.2.0-rc.2`, `0.2.1-alpha.2` or `0.2.2-rc.5`. After updating CCG, run `npx ccg-workflow@latest dsh install` again and restart dsh. Configuration now belongs to each profile's `cordis.patch.yml`; the CCG card is in Settings › Built-in plugins.

Seven role-pinned delegation tools, each on its own model with its own expert persona — and two things the Claude Code side cannot do as cleanly:

- **Model panels.** Give one role several models and they all answer the same brief independently, rendered **side by side in the conversation**. Nothing votes, nothing is averaged — disagreement is the finding.
- **Live teammates.** `ccg_team` hires a role as a colleague that stays alive across turns, owns its own files (a colliding hire is *refused*, not warned about), and reports back on its own. Every hire asks you to approve it first.

No external CLI, no binary bridge, no cold-start tax — every hop is a provider API request. Source lives in [`dsh-ccg/`](./dsh-ccg); [full README →](./dsh-ccg/README.md)

## 🧩 Also by the author

**[DSH Marketplace](https://dshmarketplace.dev/)** — a directory of [DeepSeek Harness plugins](https://dshmarketplace.dev/plugins). 2,500+ indexed across 14 categories, bilingual EN / 中文.

Not a sponsor — same author as CCG, built out of a plain annoyance: DSH plugins are multiplying fast, but figuring out what one does, whether it still installs, and what the command actually is meant opening one GitHub README after another. So the install commands here are put through a throwaway container first. **A plugin only gets a check mark if it really installs — and if it can't, the listing says why** (buried in a monorepo subdirectory, never published to npm, and so on). A verified index, not another awesome list.

```bash
dsh plugin --profile web add dshmarketplace-plugin   # browse the store from inside DSH
npx dshmarketplace-cli add owner/repo                # install any plugin from your shell
```

There is also a [Python SDK](https://github.com/DshMarketPlace/dshmarketplace-py) and a [public API](https://dshmarketplace.dev/api-docs). Early days — bug reports and plugin submissions are very welcome on [GitHub](https://github.com/DshMarketPlace).

---

## What is CCG?

**CCG is a workflow engine for Claude Code.** It turns Claude into a multi-model orchestrator — Claude stays in control while dispatching specialized work to Codex (OpenAI), Grok (xAI), Kimi Code (Moonshot), and Antigravity through a Go binary bridge.

One command. Describe what you want. The engine handles the rest.

```bash
npx ccg-workflow    # Install in 60 seconds
```

## Architecture

<div align="center">
<img src="assets/readme/architecture.png" alt="CCG Architecture" width="800">
</div>

**Claude Code** is the lead orchestrator. It analyzes your intent, selects a strategy, and manages the entire workflow. The **Hook Engine** injects state every turn so Claude never loses context — even after compaction. The **codeagent-wrapper** (a compiled Go binary) bridges Claude to external models for parallel analysis and review.

## How It Works

```
You: /ccg:go add JWT authentication to this API

CCG Engine:
  1. Reads project context (git status, tech stack, file structure)
  2. Classifies: feature / L complexity / backend / high risk
  3. Selects strategy: full-collaborate
  4. Creates .ccg/tasks/add-jwt-auth/task.json
  5. Launches dual-model analysis (Codex + Antigravity in parallel)
  6. Produces plan → HARD STOP for your approval
  7. Spawns Agent Teams Builders for parallel implementation
  8. Runs quality gates + dual-model cross-review
  9. Reports results

Every turn, a hook injects:
  <ccg-state>
  Task: add-jwt-auth (in_progress)
  Strategy: full-collaborate
  Phase: 4-implementation
  </ccg-state>
```

## 10 Built-in Strategies

The engine auto-selects the right strategy based on task type and complexity:

| Strategy | When | External Models | Agent Teams |
|----------|------|:---:|:---:|
| `direct-fix` | Simple bug, single file | — | — |
| `quick-implement` | Small feature, clear scope | — | — |
| `guided-develop` | Medium feature, needs planning | Single | — |
| `full-collaborate` | Complex feature, multi-module | Dual parallel | ✓ |
| `debug-investigate` | Complex bug, unknown cause | Dual diagnosis | — |
| `refactor-safely` | Code restructuring | Dual review | — |
| `deep-research` | Technical research | Dual exploration | — |
| `optimize-measure` | Performance optimization | Optional | — |
| `review-audit` | Code review | Dual cross-review | — |
| `git-action` | commit, rollback, branches | — | — |

Simple tasks run fast with zero overhead. Complex tasks get the full engine.

## Core Features

### Hook Engine — Never Lose Context

4 JavaScript hooks inject state into every Claude Code session:

| Hook | Event | What it does |
|------|-------|-------------|
| `workflow-state.js` | Every turn | Injects current task state as breadcrumb |
| `session-start.js` | Session start/compact | Re-injects full project context |
| `subagent-context.js` | Agent/Bash spawn | Injects spec directly into subagent prompts |
| `skill-router.js` | Every turn | Auto-injects domain knowledge by keyword |

Context survives compaction. Sub-agents born with spec in their prompt. Zero state loss.

A fifth script, `session-guards.js`, only does something when you opt in to the [session guards](#session-guards-opt-in).

### Task System — Persistent Lifecycle

Medium+ complexity tasks get a persistent directory:

```
.ccg/tasks/add-jwt-auth/
├── task.json         # Status, strategy, phase, gate
├── requirements.md   # Enhanced requirements
├── plan.md           # Approved implementation plan
├── context.jsonl     # Spec files for sub-agent injection
├── review.md         # Review results
└── research/         # Persisted research findings
```

### Quality Gates — Built-in Security & Quality

| Gate | Trigger |
|------|---------|
| `/ccg:verify-security` | New modules, security changes |
| `/ccg:verify-quality` | Changes > 30 lines |
| `/ccg:verify-change` | Doc sync check |
| `/ccg:verify-module` | Module structure check |
| `/ccg:gen-docs` | Auto-generate README + DESIGN |

### Domain Knowledge Files

When your message mentions caching, RAG, Kubernetes, etc., the relevant knowledge file is auto-injected. 10 domains, 51 files ship with the npm package:

`Architecture` · `DevOps` · `AI/MLOps` · `Development` · `Frontend Design` · `Infrastructure` · `Mobile` · `Data Engineering` · `Orchestration` · `SEO`

The security notes (`domains/security/`) stay in the GitHub repository and are not published to npm.

### Standalone Skills — battle-tested website workflows (v3.5.1)

Self-contained skills, each usable on its own or auto-triggered by intent. Drawn from real site-building work and shipped with their scripts:

| Skill | What it does |
|-------|-------------|
| `/ccg:bt-panel` | Drive a **BaoTa / aaPanel** server over its HTTP API — deploy a build, update a live site, read/write files, run shell, run MySQL. No SSH or rsync; just a panel URL + API key. Ships `bt_client.py` + one-shot `bt_deploy.py`. |
| `/ccg:seo-page-builder` | Build, audit, or optimize **SEO tool pages** (AI generator / remover / enhancer / converter / editor). SERP-intent driven, with a runnable `onpage-audit.py` keyword-density meter. |
| `/ccg:adsense-site-auditor` | Audit a site for **Google AdSense** readiness against the full official checklist — eligibility, ownership, content quality, ads.txt, privacy, Publisher Policies — before you apply or after a rejection. |

> `bt-panel` reads credentials only from env vars / a git-ignored `sites.json`; nothing is hardcoded. `seo-page-builder` is adapted from yuzeiki's skill of the same name (see its SKILL.md).

## Commands

### Core (v3.0 default: 12 commands)

| Command | Description |
|---------|-------------|
| `/ccg:go` | **Smart entry** — describe what you want, engine handles the rest |
| `/ccg:commit` | Smart conventional commit |
| `/ccg:rollback` | Interactive rollback |
| `/ccg:clean-branches` | Clean merged branches |
| `/ccg:worktree` | Worktree management |
| `/ccg:init` | Initialize project CLAUDE.md |
| `/ccg:context` | Project context management |

### OpenSpec Integration

| Command | Description |
|---------|-------------|
| `/ccg:spec-init` | Initialize OPSX environment |
| `/ccg:spec-research` | Requirements → constraints |
| `/ccg:spec-plan` | Constraints → zero-decision plan |
| `/ccg:spec-impl` | Execute plan + archive |
| `/ccg:spec-review` | Dual-model cross-review |

### Legacy Mode (18 additional commands)

Includes `/ccg:workflow`, `/ccg:plan`, `/ccg:execute`, `/ccg:frontend`, `/ccg:backend`, `/ccg:analyze`, `/ccg:debug`, `/ccg:optimize`, `/ccg:test`, `/ccg:review`, `/ccg:team`, and more.

## Quick Start

**Option A — full install (multi-model orchestration + commands + hooks + binary, recommended)**

```bash
# Install (interactive 4-step wizard)
npx ccg-workflow

# Or non-interactive with defaults
npx ccg-workflow init --skip-prompt
```

Requires **Node.js 22.22.2+** (or 24.15+ / 26+) and **Claude Code CLI**. Codex CLI, Grok CLI, Kimi Code CLI, and Antigravity are optional (enable multi-model features).

**Option B — native plugin (skills only, zero dependencies)**

Want just the skills (web-ops toolkit, quality gates, frontend-design, domain knowledge) without the multi-model orchestration?

```bash
claude plugin marketplace add fengshao1227/ccg-workflow
claude plugin install ccg@ccg
```

Skills are invoked as `/ccg:<skill>`. No npx, no binary. The multi-model commands ship only through Option A (their templates carry install-time placeholders that a native plugin can't resolve).

> Before v3.8.0 the plugin exposed a single skill (`ccg:ccg-skills`) instead of all 47. If you installed it earlier, run `claude plugin marketplace update ccg` and then `claude plugin update ccg@ccg`.

## CLI Commands

```bash
npx ccg-workflow                          # Interactive menu (also: ccg menu)
npx ccg-workflow init                     # 4-step install wizard
npx ccg-workflow update                   # Update templates, hooks and binary (interactive)
npx ccg-workflow backup list              # Config snapshots taken before CCG changes anything
npx ccg-workflow backup restore latest    # Restore one (takes a snapshot of the current state first)
npx ccg-workflow backup prune --keep 10   # Keep only the newest N
npx ccg-workflow doctor                   # Environment health check
npx ccg-workflow doctor --json            # Machine-readable health report
npx ccg-workflow skills list              # Catalog and native selection
npx ccg-workflow status                   # Installation overview
npx ccg-workflow codex-mode install       # Install Codex-Led mode
npx ccg-workflow codex-mode uninstall     # Uninstall Codex-Led mode
npx ccg-workflow dsh install              # Install CCG into DeepSeek Harness
npx ccg-workflow dsh list                 # Which dsh profiles have it
npx ccg-workflow dsh uninstall            # Remove it from every profile
npx ccg-workflow uninstall                # Uninstall CCG
npx ccg-workflow config mcp               # Configure MCP tokens
npx ccg-workflow diagnose-mcp             # Diagnose MCP issues
```

## Configuration

```
~/.claude/
├── commands/ccg/          # Slash commands
├── hooks/ccg/             # Hook scripts (6 files)
├── skills/ccg/            # Legacy bundled skills
├── skills/ccg-<slug>      # Selected native skill entries
├── .ccg-skills/           # Native selection manifest and resource cache
├── rules/                 # Auto-trigger rules
├── .ccg/
│   ├── config.toml        # Model routing, per-backend model/effort, MCP, performance
│   ├── backups/           # Config snapshots (ccg backup; kept by uninstall)
│   ├── engine/            # 10 strategy files + model router
│   └── prompts/           # Expert prompts for 7 backends (codex/claude/antigravity/gemini/grok/kimi/opencode)
└── bin/codeagent-wrapper  # Multi-model bridge (Go binary)
```

### Models and Reasoning Effort

`init` and the menu's model routing ask, for each backend you chose, a model (a listed id, the CLI default, or a custom id), a reasoning effort, and an optional higher effort for reviews. They are stored per backend:

```toml
[routing.models.codex]
model = "gpt-6.2-sol"   # "" = let the CLI pick its default
effort = "medium"       # omitted = CLI default
reviewEffort = "high"   # used instead of effort for reviewer calls
```

Templates pass them to `codeagent-wrapper` as `--model`, `--effort` and `--review-effort`. Each flag takes an optional `<backend>=` prefix, e.g. `--model codex=gpt-6.2-sol --effort antigravity=high`. Gemini and Kimi have no effort flag, so effort is ignored for them; an unknown effort level is logged and dropped. The old `--gemini-model` / `--grok-model` / `--kimi-model` / `--opencode-model` flags and the old `geminiModel` / `grokModel` / ... config keys still work. The Grok default is now `grok-4.7`; a saved `grok-composer-2.5-fast` is switched to `grok-4.7-build-fast`.

### Environment Variables

Set in `~/.claude/settings.json` under `"env"`:

| Variable | Default | Description |
|----------|---------|-------------|
| `CODEX_TIMEOUT` | `7200` | Wrapper timeout (seconds) |
| `CODEAGENT_POST_MESSAGE_DELAY` | `5` | Post-completion delay |
| `CODEAGENT_BROWSER` | `default` | Set to `builtin` to stop opening the system browser for the Web UI |
| `CODEAGENT_AGY_SETTINGS` | - | Settings file passed to agy as `--settings` (needs an agy that has the flag) |
| `CODEAGENT_AGY_REQUIRE_APPROVAL` | unset | Set `1` to stop passing `--dangerously-skip-permissions` to agy (passed by default since v3.8.0; headless agy denies anything it would ask about) |
| `CODEAGENT_MODEL` / `CODEAGENT_EFFORT` | unset | Lowest-priority fallback model / effort when no flag is given |
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` | unset | Set `1` for parallel Agent Teams |

### Session Guards (opt-in)

Off by default. Set `CCG_GUARDS=all`, or a comma list of the guards you want:

| Guard | Flags |
|-------|-------|
| `long-command` | A Bash command longer than `CCG_GUARD_MAX_COMMAND` (8000) characters. Windows only, where Git Bash truncates long commands silently; `CCG_GUARD_FORCE_LONG=1` checks on every OS |
| `wrapper-concurrency` | A new `codeagent-wrapper` call while `CCG_GUARD_MAX_WRAPPERS` (4) are already running |
| `repeat-failure` | The next attempt of a command that already failed the same way `CCG_GUARD_MAX_REPEAT` (3) times |

`CCG_GUARD_MODE=warn` (default) adds a note to Claude's context; `block` denies the call. `CCG_GUARD_STATE_DIR` moves the state files. `repeat-failure` uses the `PostToolUseFailure` hook, which CCG registers only when it detects Claude Code 2.1.101 or newer. A guard that hits an internal error lets the call through.

## Update / Uninstall

```bash
npx ccg-workflow@latest update   # Update to latest
npx ccg-workflow doctor          # Check health after update
npx ccg-workflow uninstall       # Clean uninstall (keeps ~/.claude/.ccg/backups)
```

## Credits

- [stellarlinkco/myclaude](https://github.com/stellarlinkco/myclaude) — codeagent-wrapper inspiration
- [UfoMiao/zcf](https://github.com/UfoMiao/zcf) — Git tools reference
- [mindfold-ai/Trellis](https://github.com/mindfold-ai/Trellis) — Hook-based workflow state patterns
- [ace-tool](https://linux.do/t/topic/1344562) — MCP code retrieval

## Contributors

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

## Contact

- **X (Twitter)**: [@CCG_Workflow](https://x.com/CCG_Workflow)
- **Email**: [fengshao1227@gmail.com](mailto:fengshao1227@gmail.com)
- **Issues**: [GitHub Issues](https://github.com/fengshao1227/ccg-workflow/issues)
- **Community**: [Linux.do](https://linux.do)

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=fengshao1227/ccg-workflow&type=timeline&legend=top-left)](https://www.star-history.com/#fengshao1227/ccg-workflow&type=timeline&legend=top-left)

## License

MIT

---

v3.8.6 | [Issues](https://github.com/fengshao1227/ccg-workflow/issues) | [Contributing](./CONTRIBUTING.md)
