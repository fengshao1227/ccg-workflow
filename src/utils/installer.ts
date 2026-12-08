import type { InstallResult } from '../types'
import { homedir } from 'node:os'
import ansis from 'ansis'
import fs from 'fs-extra'
import { basename, join } from 'pathe'
import { getAllCommandIds, getLegacyCommandIds, getWorkflowById } from './installer-data'
import { mergeCcgHooks, readHooksJson, trustCcgCodexHooks, uninstallCcgCodexHooks } from './codex-hook-trust'
import { configureAllSponsorsForCodex, removeAllSponsorsFromCodex } from './installer-codex-api'
import { PACKAGE_ROOT, detectInstalledMcpServers, injectConfigVariables, injectHookConfig, isMcpAvailable, replaceHomePathsInTemplate } from './installer-template'
import { readCcgConfig } from './config'
import { installSkillCommands } from './skill-registry'
import { syncSkills, installedNames, removeSkills } from './skill-manager'
import { generateNativeSkillRules } from './skill-activation'
import { version as packageVersion } from '../../package.json'
import { downloadVerifiedBinary, fetchSmallText } from './binary-checksum'
import type { BinaryDownloadOutcome, BinarySource } from './binary-checksum'

// ═══════════════════════════════════════════════════════
// Re-exports — all consumers import from './installer'
// These re-exports preserve backward compatibility.
// ═══════════════════════════════════════════════════════

export {
  getAllCommandIds,
  getCoreCommandIds,
  getLegacyCommandIds,
  getWorkflowById,
  getWorkflowConfigs,
  getWorkflowPreset,
  WORKFLOW_PRESETS,
} from './installer-data'
export type { WorkflowPreset } from './installer-data'

export { injectConfigVariables } from './installer-template'

export {
  configureAllSponsorsForCodex,
  configureApiMartForCodex,
  configurePackyCodeForCodex,
  configureSponsorForCodex,
  removeAllSponsorsFromCodex,
  removeApiMartFromCodex,
  removePackyCodeFromCodex,
  removeSponsorFromCodex,
} from './installer-codex-api'

export {
  SPONSORS,
  getSponsor,
  promptSponsorInit,
  promptSponsorMenuKey,
  sponsorInquirerChoices,
} from './sponsors'
export type { CodexProviderSpec, SponsorGateway } from './sponsors'

export {
  configureGeminiCliApi,
  GEMINI_ENV_MANAGED_KEYS,
  removeGeminiCliApi,
} from './installer-gemini-api'

export {
  installAceTool,
  installAceToolRs,
  installContextWeaver,
  installFastContext,
  installMcpServer,
  syncMcpToCodex,
  syncMcpToGemini,
  uninstallAceTool,
  uninstallContextWeaver,
  uninstallFastContext,
  uninstallMcpServer,
} from './installer-mcp'
export type { ContextWeaverConfig } from './installer-mcp'

export {
  removeFastContextPrompt,
  writeFastContextPrompt,
} from './installer-prompt'

export {
  collectInvocableSkills,
  collectSkills,
  parseFrontmatter,
} from './skill-registry'
export type { SkillMeta } from './skill-registry'

// ═══════════════════════════════════════════════════════
// Binary version tracking
// ═══════════════════════════════════════════════════════

/**
 * Expected codeagent-wrapper binary version.
 * Must match the `version` constant in codeagent-wrapper/main.go.
 * When this differs from the installed binary, update triggers re-download.
 */
const EXPECTED_BINARY_VERSION = '5.17.0'

// ═══════════════════════════════════════════════════════
// Install context — shared across sub-functions
// ═══════════════════════════════════════════════════════

interface InstallConfig {
  routing: {
    mode: string
    frontend: { models: string[], primary: string }
    backend: { models: string[], primary: string }
    review: { models: string[] }
    geminiModel?: string
    grokModel?: string
    kimiModel?: string
    opencodeModel?: string
  }
  liteMode: boolean
  mcpProvider: string
  /** MCP server ids Claude Code will have; undefined = unknown (keep every MCP mention). */
  mcpServers?: readonly string[]
  skipImpeccable?: boolean
  skillsProfile?: string[]
  skillsMode?: 'legacy' | 'native'
}

/** Server id each code-search provider registers in ~/.claude.json. */
const SEARCH_PROVIDER_SERVER: Record<string, string> = {
  'ace-tool': 'ace-tool',
  'ace-tool-rs': 'ace-tool',
  'fast-context': 'fast-context',
  'contextweaver': 'contextweaver',
}

interface InstallContext {
  installDir: string
  force: boolean
  config: InstallConfig
  templateDir: string
  result: InstallResult
  /** `claude --version`, or null when it can't be determined. */
  claudeCodeVersion: string | null
}

// ═══════════════════════════════════════════════════════
// Binary download
// ═══════════════════════════════════════════════════════

const GITHUB_REPO = 'fengshao1227/ccg-workflow'
const RELEASE_TAG = 'preset'

/** Authoritative source: its SHA256SUMS is preferred when verifying a binary from any source. */
const GITHUB_SOURCE: BinarySource = { name: 'GitHub Release', url: `https://github.com/${GITHUB_REPO}/releases/download/${RELEASE_TAG}`, timeoutMs: 120_000 }

/** Download sources: R2 CDN first (China-friendly) → GitHub fallback (global) */
const BINARY_SOURCES: readonly BinarySource[] = [
  { name: 'Cloudflare CDN', url: 'https://github.20031227.xyz/preset', timeoutMs: 30_000 },
  GITHUB_SOURCE,
]

/**
 * Download binary from a single URL with retry.
 * Uses curl for proxy support (reads HTTPS_PROXY / ALL_PROXY env vars automatically).
 * Falls back to Node.js fetch if curl is unavailable.
 */
async function downloadFromUrl(url: string, destPath: string, timeoutMs: number, maxAttempts = 2): Promise<boolean> {
  const timeoutSec = Math.ceil(timeoutMs / 1000)

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // Prefer curl — auto-reads HTTPS_PROXY / ALL_PROXY for proxy support
      const { execSync } = await import('node:child_process')
      execSync(
        `curl -fsSL --max-time ${timeoutSec} -o "${destPath}" "${url}"`,
        { stdio: 'pipe', timeout: timeoutMs + 5000 },
      )

      if (process.platform !== 'win32') {
        await fs.chmod(destPath, 0o755)
      }
      return true
    }
    catch {
      // curl failed — try Node.js fetch as fallback (no proxy support)
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), timeoutMs)

        const response = await fetch(url, { redirect: 'follow', signal: controller.signal })
        if (!response.ok) {
          clearTimeout(timer)
          if (attempt < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, attempt * 2000))
            continue
          }
          return false
        }

        const buffer = Buffer.from(await response.arrayBuffer())
        clearTimeout(timer)

        await fs.writeFile(destPath, buffer)
        if (process.platform !== 'win32') {
          await fs.chmod(destPath, 0o755)
        }
        return true
      }
      catch {
        if (attempt < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, attempt * 2000))
          continue
        }
        return false
      }
    }
  }
  return false
}

/**
 * Download codeagent-wrapper binary with dual-source fallback and SHA256SUMS check.
 * Strategy: R2 mirror (30s) → GitHub Release (120s). Uses curl for proxy support.
 * A source whose binary fails the checksum is skipped; see downloadVerifiedBinary.
 */
async function downloadBinaryFromRelease(binaryName: string, destPath: string): Promise<BinaryDownloadOutcome> {
  return downloadVerifiedBinary({
    assetName: binaryName,
    destPath,
    sources: BINARY_SOURCES,
    trustedSource: GITHUB_SOURCE,
    transport: {
      download: (url, dest, timeoutMs) => downloadFromUrl(url, dest, timeoutMs),
      fetchText: fetchSmallText,
    },
  })
}

// ═══════════════════════════════════════════════════════
// Shared file-copy helper
// ═══════════════════════════════════════════════════════

/**
 * Copy .md templates from srcDir → destDir with optional variable injection.
 * Returns list of installed file stems (filename without .md).
 */
async function copyMdTemplates(
  ctx: InstallContext,
  srcDir: string,
  destDir: string,
  options: { inject?: boolean, exclude?: readonly string[] } = {},
): Promise<string[]> {
  const installed: string[] = []
  if (!(await fs.pathExists(srcDir))) {
    // Log warning — helps diagnose "0 commands installed" issues
    console.error(`[CCG] Template source directory not found: ${srcDir}`)
    return installed
  }

  await fs.ensureDir(destDir)
  const files = await fs.readdir(srcDir)
  for (const file of files) {
    if (!file.endsWith('.md') || options.exclude?.includes(file)) continue
    const destFile = join(destDir, file)
    if (ctx.force || !(await fs.pathExists(destFile))) {
      let content = await fs.readFile(join(srcDir, file), 'utf-8')
      if (options.inject) content = injectConfigVariables(content, ctx.config)
      content = replaceHomePathsInTemplate(content, ctx.installDir)
      await fs.writeFile(destFile, content, 'utf-8')
      installed.push(file.replace('.md', ''))
    }
  }
  return installed
}

// ═══════════════════════════════════════════════════════
// Install sub-steps
// ═══════════════════════════════════════════════════════

/**
 * Install slash command .md files from templates/commands/
 */
async function installCommandFiles(ctx: InstallContext, workflowIds: string[]): Promise<void> {
  const commandsDir = join(ctx.installDir, 'commands', 'ccg')
  const legacyIds = new Set(getLegacyCommandIds())

  for (const workflowId of workflowIds) {
    const workflow = getWorkflowById(workflowId)
    if (!workflow) {
      ctx.result.errors.push(`Unknown workflow: ${workflowId}`)
      continue
    }

    for (const cmd of workflow.commands) {
      // Route to correct source directory: core → commands/, legacy → commands-legacy/
      const srcSubdir = legacyIds.has(workflowId) ? 'commands-legacy' : 'commands'
      const srcFile = join(ctx.templateDir, srcSubdir, `${cmd}.md`)
      const destFile = join(commandsDir, `${cmd}.md`)

      try {
        if (await fs.pathExists(srcFile)) {
          if (ctx.force || !(await fs.pathExists(destFile))) {
            let content = await fs.readFile(srcFile, 'utf-8')
            content = injectConfigVariables(content, ctx.config)
            content = replaceHomePathsInTemplate(content, ctx.installDir)
            await fs.writeFile(destFile, content, 'utf-8')
          }
          ctx.result.installedCommands.push(cmd)
        }
        else {
          const placeholder = `---
description: "${workflow.descriptionEn}"
---

# /ccg:${cmd}

${workflow.description}

> This command is part of CCG multi-model collaboration system.
`
          await fs.writeFile(destFile, placeholder, 'utf-8')
          ctx.result.installedCommands.push(cmd)
        }
      }
      catch (error) {
        ctx.result.errors.push(`Failed to install ${cmd}: ${error}`)
        ctx.result.success = false
      }
    }
  }
}

/**
 * Install agent .md files from templates/commands/agents/
 */
async function installAgentFiles(ctx: InstallContext): Promise<void> {
  try {
    await copyMdTemplates(
      ctx,
      join(ctx.templateDir, 'commands', 'agents'),
      join(ctx.installDir, 'agents', 'ccg'),
      { inject: true },
    )
  }
  catch (error) {
    ctx.result.errors.push(`Failed to install agents: ${error}`)
    ctx.result.success = false
  }
}

/**
 * Install expert prompt .md files from templates/prompts/{codex,gemini,claude}/
 */
async function installPromptFiles(ctx: InstallContext): Promise<void> {
  const promptsTemplateDir = join(ctx.templateDir, 'prompts')
  const promptsDir = join(ctx.installDir, '.ccg', 'prompts')
  if (!(await fs.pathExists(promptsTemplateDir))) {
    ctx.result.errors.push(`Prompts template directory not found: ${promptsTemplateDir}`)
    return
  }

  for (const model of ['codex', 'gemini', 'claude', 'antigravity', 'grok', 'kimi', 'opencode']) {
    try {
      const installed = await copyMdTemplates(
        ctx,
        join(promptsTemplateDir, model),
        join(promptsDir, model),
      )
      for (const name of installed) {
        ctx.result.installedPrompts.push(`${model}/${name}`)
      }
    }
    catch (error) {
      ctx.result.errors.push(`Failed to install ${model} prompts: ${error}`)
      ctx.result.success = false
    }
  }
}

/**
 * Recursively collect skill names (directories containing SKILL.md, excludes root).
 * Used by both install (count) and uninstall (list names).
 */
async function collectSkillNames(dir: string, depth = 0): Promise<string[]> {
  const names: string[] = []
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory()) {
        names.push(...await collectSkillNames(join(dir, entry.name), depth + 1))
      }
      else if (entry.name === 'SKILL.md' && depth > 0) {
        names.push(basename(dir))
      }
    }
  }
  catch (error) {
    // Only suppress ENOENT (dir not found); log other errors that indicate real problems
    const code = (error as NodeJS.ErrnoException).code
    if (code !== 'ENOENT') {
      console.error(`[CCG] Failed to read skills directory ${dir}: ${code || error}`)
    }
  }
  return names
}

/**
 * Remove a directory and collect .md file stems. Returns [] if dir doesn't exist.
 */
async function removeDirCollectMdNames(dir: string): Promise<string[]> {
  if (!(await fs.pathExists(dir))) return []
  const files = await fs.readdir(dir)
  const names = files.filter(f => f.endsWith('.md')).map(f => f.replace('.md', ''))
  await fs.remove(dir)
  return names
}

/**
 * Install skill files from templates/skills/ → ~/.claude/skills/ccg/
 * Includes v1.7.73 legacy layout migration.
 */
async function installSkillFiles(ctx: InstallContext): Promise<void> {
  const skillsTemplateDir = join(ctx.templateDir, 'skills')
  const skillsDestDir = join(ctx.installDir, 'skills', 'ccg')

  // Report error instead of silently returning when template dir is missing
  if (!(await fs.pathExists(skillsTemplateDir))) {
    ctx.result.errors.push(`Skills template directory not found: ${skillsTemplateDir}`)
    return
  }

  try {
    const nativeOptions = {
      target: 'claude' as const,
      nativeDir: join(ctx.installDir, 'skills'),
      storeDir: join(ctx.installDir, '.ccg-skills'),
    }
    if (ctx.config.skillsMode === 'legacy') {
      const selected = await installedNames(nativeOptions)
      if (selected.length) await removeSkills(selected, nativeOptions)
    }
    if (ctx.config.skillsProfile !== undefined) {
      const selected = await syncSkills({
        ...nativeOptions, names: ctx.config.skillsProfile,
        templatesDir: skillsTemplateDir,
      })
      ctx.result.installedSkills = selected.length
      return
    }
    // Migration: move old v1.7.73 layout into skills/ccg/ namespace
    const oldSkillsRoot = join(ctx.installDir, 'skills')
    const ccgLegacyItems = ['tools', 'orchestration', 'SKILL.md', 'run_skill.js']
    const needsMigration = !await fs.pathExists(skillsDestDir)
      && await fs.pathExists(join(oldSkillsRoot, 'tools'))
    if (needsMigration) {
      await fs.ensureDir(skillsDestDir)
      for (const item of ccgLegacyItems) {
        const oldPath = join(oldSkillsRoot, item)
        const newPath = join(skillsDestDir, item)
        if (await fs.pathExists(oldPath)) {
          try {
            await fs.move(oldPath, newPath, { overwrite: true })
          }
          catch (moveErr) {
            // Windows: file locking can cause move to fail — log but continue
            ctx.result.errors.push(`Skills migration: failed to move ${item}: ${moveErr}`)
          }
        }
      }
    }

    // Recursive copy: preserves full directory tree
    // Always overwrite to ensure fresh install gets all files
    await fs.copy(skillsTemplateDir, skillsDestDir, {
      overwrite: true,
      errorOnExist: false,
    })

    // Drop red-team / pentest notes even when installing from a git checkout.
    // They are also excluded from the npm tarball (v3.6.7) — npm's publish-time
    // scanner holds packages that ship them. Copy from GitHub if you need them:
    //   git clone --depth 1 https://github.com/fengshao1227/ccg-workflow.git /tmp/ccg
    //   cp -r /tmp/ccg/templates/skills/domains/security ~/.claude/skills/ccg/domains/security
    const securityDir = join(skillsDestDir, 'domains', 'security')
    if (await fs.pathExists(securityDir)) {
      await fs.remove(securityDir)
    }

    // Post-copy: apply template variable replacement to .md files
    const replacePathsInDir = async (dir: string): Promise<void> => {
      const entries = await fs.readdir(dir, { withFileTypes: true })
      for (const entry of entries) {
        const fullPath = join(dir, entry.name)
        if (entry.isDirectory()) {
          await replacePathsInDir(fullPath)
        }
        else if (entry.name.endsWith('.md')) {
          const content = await fs.readFile(fullPath, 'utf-8')
          const processed = replaceHomePathsInTemplate(content, ctx.installDir)
          if (processed !== content) {
            await fs.writeFile(fullPath, processed, 'utf-8')
          }
        }
      }
    }
    await replacePathsInDir(skillsDestDir)

    // Post-copy validation: verify at least one SKILL.md was actually copied
    const installedSkills = await collectSkillNames(skillsDestDir)
    ctx.result.installedSkills = installedSkills.length

    if (installedSkills.length === 0) {
      ctx.result.errors.push(
        `Skills copy completed but no SKILL.md found in ${skillsDestDir}. `
        + `Possible cause: file locking (antivirus), permission denied, or path too long. `
        + `Try running as administrator or disabling antivirus real-time scanning temporarily.`,
      )
    }
  }
  catch (error) {
    ctx.result.errors.push(`Failed to install skills: ${error}`)
    ctx.result.success = false
  }
}

/**
 * Auto-generate slash commands for user-invocable skills via Skill Registry.
 *
 * Scans templates/skills/ for SKILL.md files with `user-invocable: true` frontmatter,
 * then generates ~/.claude/commands/ccg/{name}.md for each — SKIPPING any name that
 * already exists in installer-data.ts to avoid conflicts with complex multi-model commands.
 */
async function installSkillGeneratedCommands(ctx: InstallContext): Promise<void> {
  if (ctx.config.skillsProfile !== undefined) return
  const skillsTemplateDir = join(ctx.templateDir, 'skills')
  const skillsInstallDir = join(ctx.installDir, 'skills', 'ccg')
  const commandsDir = join(ctx.installDir, 'commands', 'ccg')

  if (!(await fs.pathExists(skillsTemplateDir))) return

  try {
    // Collect names of commands already installed by installer-data.ts
    const existingCommandNames = new Set<string>()
    const existingFiles = await fs.readdir(commandsDir).catch(() => [] as string[])
    for (const f of existingFiles) {
      if (f.endsWith('.md')) {
        existingCommandNames.add(basename(f, '.md'))
      }
    }

    const skipCategories: import('./skill-registry').SkillCategory[] = []
    if (ctx.config.skipImpeccable) {
      skipCategories.push('impeccable')
    }

    const generated = await installSkillCommands(
      skillsTemplateDir,
      skillsInstallDir,
      commandsDir,
      existingCommandNames,
      skipCategories,
    )

    if (generated.length > 0) {
      ctx.result.installedCommands.push(...generated)
      ctx.result.installedSkillCommands = generated.length
    }
  }
  catch (error) {
    // Non-fatal: skill command generation failure shouldn't block installation
    ctx.result.errors.push(`Skill Registry command generation warning: ${error}`)
  }
}

/**
 * Install Codex-mode files: AGENTS.md + .codex/config.toml + .codex/agents/*.toml
 * These enable Codex CLI as an alternative lead orchestrator (Codex-led multi-model mode).
 * Files are installed to ~/.codex/ (global) and user copies AGENTS.md to project root.
 */
export async function installCodexMode(): Promise<{ success: boolean, message: string }> {
  const codexTemplateDir = join(PACKAGE_ROOT, 'templates', 'codex')
  if (!(await fs.pathExists(codexTemplateDir))) {
    return { success: false, message: 'Codex template directory not found' }
  }

  try {
    const codexHome = join(homedir(), '.codex')
    await fs.ensureDir(join(codexHome, 'agents'))

    // Read CCG config once — reused for template variable injection across
    // AGENTS.md + hooks/ccg-workflow.py so model routing (frontend/backend)
    // stays consistent with what the user configured (issue: codex mode still
    // referenced gemini after the antigravity default switch).
    const config = await readCcgConfig()
    const injectOpts = {
      routing: config?.routing as any,
      liteMode: config?.performance?.liteMode || false,
      mcpProvider: config?.mcp?.provider || 'skip',
      // Same inventory Claude-side templates use; syncMcpToCodex mirrors the
      // CCG-managed subset of it into ~/.codex/config.toml.
      mcpServers: await detectInstalledMcpServers(),
    }

    const configSrc = join(codexTemplateDir, 'config.toml')
    const configDest = join(codexHome, 'config.toml')
    if (await fs.pathExists(configSrc) && !(await fs.pathExists(configDest))) {
      await fs.copy(configSrc, configDest)
    }

    // Make sponsored gateways available as Codex model providers. Registration
    // only — `model_provider` is left alone, so this changes no behaviour and
    // switching later is a one-line edit. Unconditional and silent by design:
    // this function is also the non-interactive `ccg codex-mode install` entry
    // point used by CI and scripts, so it must never grow a prompt.
    // Walks SPONSORS — adding a gateway does not require a change here.
    await configureAllSponsorsForCodex()

    const agentsSrc = join(codexTemplateDir, 'agents')
    if (await fs.pathExists(agentsSrc)) {
      await fs.copy(agentsSrc, join(codexHome, 'agents'), { overwrite: true })
    }

    const agentsMdSrc = join(codexTemplateDir, 'AGENTS.md')
    if (await fs.pathExists(agentsMdSrc)) {
      // Always inject — injectConfigVariables falls back to sane defaults
      // (antigravity/codex) when no config, so placeholders never leak.
      let content = await fs.readFile(agentsMdSrc, 'utf-8')
      content = injectConfigVariables(content, injectOpts)
      content = replaceHomePathsInTemplate(content, join(homedir(), '.claude'))
      await fs.writeFile(join(codexHome, 'AGENTS.md'), content, 'utf-8')
    }

    // hooks/ — inject template variables into ccg-workflow.py so the guidance
    // it emits references the user's actual frontend model, not hardcoded gemini.
    const hooksSrc = join(codexTemplateDir, 'hooks')
    if (await fs.pathExists(hooksSrc)) {
      const hooksDest = join(codexHome, 'hooks')
      await fs.ensureDir(hooksDest)
      for (const file of await fs.readdir(hooksSrc)) {
        const srcFile = join(hooksSrc, file)
        const destFile = join(hooksDest, file)
        if (file.endsWith('.py')) {
          let content = await fs.readFile(srcFile, 'utf-8')
          content = injectConfigVariables(content, injectOpts)
          await fs.writeFile(destFile, content, 'utf-8')
        }
        else {
          await fs.copy(srcFile, destFile, { overwrite: true })
        }
      }
    }

    // hooks.json — resolve the `~/.codex/...` hook command to an absolute path.
    // Codex does not reliably expand `~` when spawning the hook command, so a
    // relative/tilde path made it look for `.codex/hooks/` in the project dir.
    const hooksJsonSrc = join(codexTemplateDir, 'hooks.json')
    let trustedHooks = 0
    if (await fs.pathExists(hooksJsonSrc)) {
      let content = await fs.readFile(hooksJsonSrc, 'utf-8')
      const absHome = homedir().replace(/\\/g, '/')
      content = content.replace(/~\//g, `${absHome}/`)
      // Merge, never overwrite: ~/.codex/hooks.json may hold the user's own hooks.
      const hooksPath = join(codexHome, 'hooks.json')
      const merged = mergeCcgHooks(await readHooksJson(hooksPath), JSON.parse(content))
      await fs.writeFile(hooksPath, `${JSON.stringify(merged, null, 2)}\n`, 'utf-8')
      // codex-cli >= 0.129 skips hooks nobody trusted in /hooks, and `codex exec`
      // does it without a word. Record trust for CCG's own hook only.
      trustedHooks = await trustCcgCodexHooks(codexHome)
    }

    // Write version marker so external tools can check which CCG version installed Codex mode
    await fs.writeFile(join(codexHome, '.ccg-version'), packageVersion, 'utf-8')

    return {
      success: true,
      message: `Codex mode installed:\n  ~/.codex/AGENTS.md\n  ~/.codex/config.toml\n  ~/.codex/hooks.json${trustedHooks ? ' (CCG hook trusted in config.toml [hooks.state])' : ''}\n  ~/.codex/hooks/ccg-workflow.py\n  ~/.codex/agents/ccg-implement.toml\n  ~/.codex/agents/ccg-review.toml\n  ~/.codex/agents/ccg-research.toml\n  ~/.codex/.ccg-version (${packageVersion})`,
    }
  }
  catch (error) {
    return { success: false, message: `Failed to install Codex mode: ${error}` }
  }
}

/**
 * Uninstall CCG Codex mode — only removes files installed by CCG, preserves user files.
 */
export async function uninstallCodexMode(): Promise<{ success: boolean, removed: string[], skipped: string[] }> {
  const codexHome = join(homedir(), '.codex')
  const removed: string[] = []
  const skipped: string[] = []

  // CCG-managed files (exact paths)
  const ccgFiles = [
    join(codexHome, 'agents', 'ccg-implement.toml'),
    join(codexHome, 'agents', 'ccg-review.toml'),
    join(codexHome, 'agents', 'ccg-research.toml'),
    join(codexHome, 'hooks', 'ccg-workflow.py'),
    join(codexHome, '.ccg-version'),
  ]

  // hooks.json is shared with the user's own hooks — handled separately below.
  // AGENTS.md — only remove if it contains CCG marker
  const agentsMd = join(codexHome, 'AGENTS.md')

  try {
    for (const file of ccgFiles) {
      if (await fs.pathExists(file)) {
        await fs.remove(file)
        removed.push(file.replace(homedir(), '~'))
      }
    }

    removed.push(...await uninstallCcgCodexHooks(codexHome))

    if (await fs.pathExists(agentsMd)) {
      const content = await fs.readFile(agentsMd, 'utf-8')
      if (content.includes('<!-- CCG:START')) {
        await fs.remove(agentsMd)
        removed.push('~/.codex/AGENTS.md')
      }
      else {
        skipped.push('~/.codex/AGENTS.md (not managed by CCG)')
      }
    }

    // config.toml — never delete (user may have custom settings), but do take
    // back the tables CCG added. Leaving a dangling [model_providers.*] behind
    // is exactly the uninstall residue fixed in v3.1.3.
    const sponsorCleanup = await removeAllSponsorsFromCodex()
    for (const id of sponsorCleanup.removed)
      removed.push(`~/.codex/config.toml [model_providers.${id}]`)
    skipped.push('~/.codex/config.toml (preserved — may contain user settings)')

    // Clean up empty dirs
    for (const dir of ['agents', 'hooks']) {
      const dirPath = join(codexHome, dir)
      if (await fs.pathExists(dirPath)) {
        const files = await fs.readdir(dirPath)
        if (files.length === 0) {
          await fs.remove(dirPath)
          removed.push(`~/.codex/${dir}/ (empty, removed)`)
        }
      }
    }

    return { success: true, removed, skipped }
  }
  catch (error) {
    return { success: false, removed, skipped: [...skipped, `Error: ${error}`] }
  }
}

async function _installCodexFilesInternal(ctx: InstallContext): Promise<void> {
  const codexTemplateDir = join(ctx.templateDir, 'codex')
  if (!(await fs.pathExists(codexTemplateDir))) return

  try {
    const codexHome = join(homedir(), '.codex')
    await fs.ensureDir(join(codexHome, 'agents'))

    // .codex/config.toml (merge, don't overwrite user's existing config)
    const configSrc = join(codexTemplateDir, 'config.toml')
    const configDest = join(codexHome, 'config.toml')
    if (await fs.pathExists(configSrc)) {
      if (!(await fs.pathExists(configDest))) {
        await fs.copy(configSrc, configDest)
      }
    }

    // .codex/agents/*.toml
    const agentsSrc = join(codexTemplateDir, 'agents')
    if (await fs.pathExists(agentsSrc)) {
      await fs.copy(agentsSrc, join(codexHome, 'agents'), { overwrite: true })
    }

    // AGENTS.md → ~/.codex/AGENTS.md (global fallback)
    const agentsMdSrc = join(codexTemplateDir, 'AGENTS.md')
    if (await fs.pathExists(agentsMdSrc)) {
      await fs.copy(agentsMdSrc, join(codexHome, 'AGENTS.md'), { overwrite: true })
    }
  }
  catch (error) {
    // Non-fatal: Codex mode is optional
    ctx.result.errors.push(`Codex files install warning: ${error}`)
  }
}

const CODEGRAPH_RULE = 'ccg-codegraph.md'

/**
 * ccg-codegraph.md is the usage guide for the codegraph MCP server, so it is
 * only installed when that server is (or may be) present. When codegraph is
 * known to be absent, a copy is removed only if it is byte-identical to what
 * CCG would write now — an edited copy is the user's and stays.
 */
async function syncCodegraphRule(templateDir: string, installDir: string, mcpServers: readonly string[] | undefined, force: boolean): Promise<'written' | 'removed' | null> {
  const src = join(templateDir, 'rules', CODEGRAPH_RULE)
  const dest = join(installDir, 'rules', CODEGRAPH_RULE)
  if (!(await fs.pathExists(src))) return null
  const rendered = replaceHomePathsInTemplate(await fs.readFile(src, 'utf-8'), installDir)
  if (isMcpAvailable('codegraph', mcpServers, '')) {
    if (!force && await fs.pathExists(dest)) return null
    await fs.outputFile(dest, rendered, 'utf-8')
    return 'written'
  }
  if (await fs.pathExists(dest) && await fs.readFile(dest, 'utf-8') === rendered) {
    await fs.remove(dest)
    return 'removed'
  }
  return null
}

/**
 * Install rule .md files from templates/rules/ → ~/.claude/rules/
 */
async function installRuleFiles(ctx: InstallContext): Promise<void> {
  try {
    const installed = await copyMdTemplates(
      ctx,
      join(ctx.templateDir, 'rules'),
      join(ctx.installDir, 'rules'),
      { exclude: [CODEGRAPH_RULE] },
    )
    if (await syncCodegraphRule(ctx.templateDir, ctx.installDir, ctx.config.mcpServers, ctx.force) === 'written')
      installed.push(CODEGRAPH_RULE)
    if (ctx.config.skillsProfile !== undefined) {
      const rules = generateNativeSkillRules(ctx.config.skillsProfile, ctx.installDir)
      for (const file of ['ccg-skills.md', 'ccg-skill-routing.md']) {
        await fs.writeFile(join(ctx.installDir, 'rules', file), `${rules}\n`, 'utf-8')
      }
    }
    if (installed.length > 0) ctx.result.installedRules = true
  }
  catch (error) {
    ctx.result.errors.push(`Failed to install rules: ${error}`)
  }
}

/** Resolve platform-specific binary name. Returns null for unsupported platforms. */
function getBinaryName(): string | null {
  const osMap: Record<string, string> = { darwin: 'darwin', linux: 'linux', win32: 'windows' }
  const os = osMap[process.platform]
  if (!os) return null
  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
  const ext = process.platform === 'win32' ? '.exe' : ''
  return `codeagent-wrapper-${os}-${arch}${ext}`
}

/**
 * Check if codeagent-wrapper binary exists and is functional.
 * Returns true if the binary passes `--version` check.
 */
export async function verifyBinary(installDir: string): Promise<boolean> {
  const binDir = join(installDir, 'bin')
  const wrapperName = process.platform === 'win32' ? 'codeagent-wrapper.exe' : 'codeagent-wrapper'
  const wrapperPath = join(binDir, wrapperName)

  if (!(await fs.pathExists(wrapperPath))) return false

  try {
    const { execSync } = await import('node:child_process')
    execSync(`"${wrapperPath}" --version`, { stdio: 'pipe' })
    return true
  }
  catch {
    return false
  }
}

/**
 * Check if installed binary version matches expected version.
 * Returns true if version matches, false if outdated or unreadable.
 */
export async function verifyBinaryVersion(installDir: string): Promise<boolean> {
  const binDir = join(installDir, 'bin')
  const wrapperName = process.platform === 'win32' ? 'codeagent-wrapper.exe' : 'codeagent-wrapper'
  const wrapperPath = join(binDir, wrapperName)

  try {
    const { execSync } = await import('node:child_process')
    const output = execSync(`"${wrapperPath}" --version`, { stdio: 'pipe' }).toString().trim()
    const version = output.replace(/^.*version\s*/, '')
    return version === EXPECTED_BINARY_VERSION
  }
  catch {
    return false
  }
}

/**
 * Show prominent red-box warning when codeagent-wrapper binary download failed.
 * Used by both init and update flows to provide manual fix instructions.
 */
export function showBinaryDownloadWarning(binDir: string): void {
  const binaryExt = process.platform === 'win32' ? '.exe' : ''
  const platformLabel = process.platform === 'darwin'
    ? (process.arch === 'arm64' ? 'darwin-arm64' : 'darwin-amd64')
    : process.platform === 'linux'
      ? (process.arch === 'arm64' ? 'linux-arm64' : 'linux-amd64')
      : (process.arch === 'arm64' ? 'windows-arm64' : 'windows-amd64')
  const binaryFileName = `codeagent-wrapper-${platformLabel}${binaryExt}`
  const destFileName = `codeagent-wrapper${binaryExt}`
  const releaseUrl = `https://github.com/${GITHUB_REPO}/releases/tag/${RELEASE_TAG}`

  console.log()
  console.log(ansis.red.bold(`  ╔════════════════════════════════════════════════════════════╗`))
  console.log(ansis.red.bold(`  ║  ⚠  codeagent-wrapper 下载失败                            ║`))
  console.log(ansis.red.bold(`  ║     Binary download failed (network issue)                 ║`))
  console.log(ansis.red.bold(`  ╚════════════════════════════════════════════════════════════╝`))
  console.log()
  console.log(ansis.yellow(`  多模型协作命令 (/ccg:workflow, /ccg:plan 等) 需要此文件才能工作。`))
  console.log(ansis.yellow(`  Multi-model commands require this binary to work.`))
  console.log()
  console.log(ansis.cyan(`  手动修复 / Manual fix:`))
  console.log()
  console.log(ansis.white(`    1. 下载 / Download:`))
  console.log(ansis.cyan(`       ${releaseUrl}`))
  console.log(ansis.gray(`       → 找到 ${ansis.white(binaryFileName)} 并下载`))
  console.log()
  console.log(ansis.white(`    2. 放到 / Place at:`))
  const displayPath = process.platform === 'win32'
    ? `${binDir.replace(/\//g, '\\')}\\${destFileName}`
    : `${binDir}/${destFileName}`
  console.log(ansis.cyan(`       ${displayPath}`))
  console.log()
  if (process.platform !== 'win32') {
    console.log(ansis.white(`    3. 加权限 / Make executable:`))
    console.log(ansis.cyan(`       chmod +x "${binDir}/${destFileName}"`))
    console.log()
  }
  console.log(ansis.white(`    或重新安装 / Or re-install:`))
  console.log(ansis.cyan(`       npx ccg-workflow@latest`))
  console.log()
}

/**
 * Download and install codeagent-wrapper binary for current platform.
 * Skips download if binary already exists and passes `--version` check.
 */
async function installBinaryFile(ctx: InstallContext): Promise<void> {
  try {
    const binDir = join(ctx.installDir, 'bin')
    await fs.ensureDir(binDir)

    const binaryName = getBinaryName()
    if (!binaryName) {
      ctx.result.errors.push(`Unsupported platform: ${process.platform}`)
      ctx.result.success = false
      return
    }

    const destBinary = join(binDir, process.platform === 'win32' ? 'codeagent-wrapper.exe' : 'codeagent-wrapper')

    // Check if binary exists, is functional, AND version matches
    if (await fs.pathExists(destBinary)) {
      try {
        const { execSync } = await import('node:child_process')
        const versionOutput = execSync(`"${destBinary}" --version`, { stdio: 'pipe' }).toString().trim()
        const installedVersion = versionOutput.replace(/^.*version\s*/, '')

        // Compare with expected version from package
        const expectedVersion = EXPECTED_BINARY_VERSION
        if (installedVersion === expectedVersion) {
          // Binary exists, works, and version matches — skip download
          ctx.result.binPath = binDir
          ctx.result.binInstalled = true
          return
        }
        // Version mismatch — fall through to re-download
      }
      catch {
        // Binary exists but broken — fall through to re-download
      }
    }

    const outcome = await downloadBinaryFromRelease(binaryName, destBinary)

    if (outcome.ok) {
      ctx.result.binChecksum = outcome.checksum
      // Transition soft-fail: releases built before SHA256SUMS existed install unverified.
      if (outcome.warning) console.warn(ansis.yellow(`  ⚠ ${outcome.warning}`))
      try {
        const { execSync } = await import('node:child_process')
        execSync(`"${destBinary}" --version`, { stdio: 'pipe' })
        ctx.result.binPath = binDir
        ctx.result.binInstalled = true
      }
      catch (verifyError) {
        ctx.result.errors.push(`Binary verification failed (non-blocking): ${verifyError}`)
      }
    }
    else if (outcome.error) {
      ctx.result.errors.push(outcome.error)
    }
    else {
      ctx.result.errors.push(`Failed to download binary: ${binaryName} from GitHub Release (after 3 attempts). Check network or visit https://github.com/${GITHUB_REPO}/releases/tag/${RELEASE_TAG}`)
    }
  }
  catch (error) {
    ctx.result.errors.push(`Failed to install codeagent-wrapper (non-blocking): ${error}`)
  }
}

// ═══════════════════════════════════════════════════════
// CCG 3.0 Engine installation
// ═══════════════════════════════════════════════════════

/**
 * Install the unified /ccg entry point command.
 * Installed to ~/.claude/commands/ccg.md (NOT commands/ccg/) for clean /ccg invocation.
 */
async function installCcgEntryCommand(ctx: InstallContext): Promise<void> {
  const srcFile = join(ctx.templateDir, 'commands', 'ccg.md')
  const destFile = join(ctx.installDir, 'commands', 'ccg.md')

  try {
    if (await fs.pathExists(srcFile)) {
      if (ctx.force || !(await fs.pathExists(destFile))) {
        let content = await fs.readFile(srcFile, 'utf-8')
        content = injectConfigVariables(content, ctx.config)
        content = replaceHomePathsInTemplate(content, ctx.installDir)
        await fs.writeFile(destFile, content, 'utf-8')
      }
      ctx.result.installedCommands.push('ccg (unified entry)')
    }
  }
  catch (error) {
    ctx.result.errors.push(`Failed to install /ccg entry: ${error}`)
  }
}

/**
 * Install engine files from templates/engine/ → ~/.claude/.ccg/engine/
 * Includes model-router.md, phase-guide.md, and strategy files.
 * All .md files receive variable injection + path replacement.
 */
async function installEngineFiles(ctx: InstallContext): Promise<void> {
  const engineSrcDir = join(ctx.templateDir, 'engine')
  if (!(await fs.pathExists(engineSrcDir))) return

  const engineDestDir = join(ctx.installDir, '.ccg', 'engine')

  try {
    // Copy top-level engine .md files (model-router.md, phase-guide.md)
    await copyMdTemplates(ctx, engineSrcDir, engineDestDir, { inject: true })

    // Copy strategy files
    const strategiesSrc = join(engineSrcDir, 'strategies')
    const strategiesDest = join(engineDestDir, 'strategies')
    if (await fs.pathExists(strategiesSrc)) {
      await copyMdTemplates(ctx, strategiesSrc, strategiesDest, { inject: true })
    }
  }
  catch (error) {
    ctx.result.errors.push(`Failed to install engine files: ${error}`)
  }
}

// ═══════════════════════════════════════════════════════
// CCG 3.0 Hook installation
// ═══════════════════════════════════════════════════════

const HOOK_FILES = ['task-utils.js', 'workflow-state.js', 'session-start.js', 'subagent-context.js', 'skill-router.js', 'session-guards.js']

/**
 * Install CCG hook scripts to ~/.claude/hooks/ccg/
 */
async function installHookScripts(ctx: InstallContext): Promise<void> {
  const hooksSrcDir = join(ctx.templateDir, 'hooks')
  if (!(await fs.pathExists(hooksSrcDir))) return

  const hooksDestDir = join(ctx.installDir, 'hooks', 'ccg')
  await fs.ensureDir(hooksDestDir)

  try {
    const boundary = join(hooksDestDir, 'package.json')
    let metadata: Record<string, unknown> = {}
    if (await fs.pathExists(boundary)) {
      if ((await fs.lstat(boundary)).isSymbolicLink()) throw new Error('Hook package metadata is a symlink; preserved')
      try {
        const current = await fs.readJson(boundary)
        if (!current || typeof current !== 'object' || Array.isArray(current)) throw new Error('Invalid package metadata')
        metadata = current
      }
      catch { throw new Error('Invalid Hook package metadata; preserved') }
    }
    await fs.writeJson(boundary, { ...metadata, private: true, type: 'commonjs' }, { spaces: 2 })
    for (const file of HOOK_FILES) {
      const src = join(hooksSrcDir, file)
      const dest = join(hooksDestDir, file)
      if (await fs.pathExists(src)) {
        const content = await fs.readFile(src, 'utf-8')
        await fs.writeFile(dest, injectHookConfig(content, ctx.config, ctx.installDir), 'utf-8')
      }
    }
  }
  catch (error) {
    ctx.result.errors.push(`Failed to install hook scripts: ${error}`)
  }
}

/**
 * Claude Code before 2.1.101 ignores the WHOLE settings.json when it meets a
 * hook event name it doesn't know (changelog 2.1.101). The release that added
 * PostToolUseFailure isn't in the changelog, so that event is registered only
 * when the installed Claude Code is known to be 2.1.101 or newer. Missing it
 * only disables the opt-in repeat-failure guard.
 */
const MIN_CLAUDE_FOR_OPTIONAL_HOOK_EVENTS = [2, 1, 101]
const OPTIONAL_HOOK_EVENTS = ['PostToolUseFailure']

async function detectClaudeCodeVersion(): Promise<string | null> {
  try {
    const { execFileSync } = await import('node:child_process')
    // No shell; NoDefaultCurrentDirectoryInExePath keeps Windows from running
    // a `claude.exe` planted in the current directory.
    const out = execFileSync('claude', ['--version'], {
      encoding: 'utf-8',
      timeout: 5000,
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
      env: { ...process.env, NoDefaultCurrentDirectoryInExePath: '1' },
    })
    return out.match(/\d+\.\d+\.\d+/)?.[0] ?? null
  }
  catch {
    return null
  }
}

export function supportsOptionalHookEvents(version: string | null | undefined): boolean {
  const parts = version?.match(/^(\d+)\.(\d+)\.(\d+)/)?.slice(1).map(Number)
  if (!parts)
    return false
  for (let i = 0; i < MIN_CLAUDE_FOR_OPTIONAL_HOOK_EVENTS.length; i++) {
    if (parts[i] !== MIN_CLAUDE_FOR_OPTIONAL_HOOK_EVENTS[i])
      return parts[i] > MIN_CLAUDE_FOR_OPTIONAL_HOOK_EVENTS[i]
  }
  return true
}

/** A settings.json matcher group that runs a script from hooks/ccg/. */
function isCcgHookEntry(entry: unknown): boolean {
  const handlers = (entry as { hooks?: unknown } | null)?.hooks
  return Array.isArray(handlers) && handlers.some(h => typeof h?.command === 'string' && /hooks[\\/]ccg[\\/]/.test(h.command))
}

/**
 * Register CCG hooks in ~/.claude/settings.json.
 * Merges with existing hooks — does not overwrite user's other hooks.
 */
async function registerHooksInSettings(ctx: InstallContext): Promise<void> {
  const settingsPath = join(ctx.installDir, 'settings.json')
  const hooksDir = join(ctx.installDir, 'hooks', 'ccg')

  try {
    let settings: Record<string, unknown> = {}
    if (await fs.pathExists(settingsPath)) {
      try {
        settings = JSON.parse(await fs.readFile(settingsPath, 'utf-8'))
      }
      catch {
        settings = {}
      }
    }

    const hooks = (settings.hooks || {}) as Record<string, unknown[]>

    // Claude Code reads `timeout` in SECONDS (default 600). Releases before
    // 3.8.0 wrote 10000/5000/15000 here, i.e. hours; the loop below replaces
    // those entries on reinstall/update.
    const ccgHookDefs: Record<string, Record<string, unknown>> = {
      UserPromptSubmit: {
        hooks: [
          { type: 'command', command: `node ${join(hooksDir, 'workflow-state.js')}`, timeout: 10 },
          { type: 'command', command: `node ${join(hooksDir, 'skill-router.js')}`, timeout: 5 },
        ],
      },
      SessionStart: {
        matcher: 'startup|clear|compact',
        hooks: [{ type: 'command', command: `node ${join(hooksDir, 'session-start.js')}`, timeout: 15 }],
      },
      PreToolUse: {
        matcher: 'Bash|Agent',
        hooks: [{ type: 'command', command: `node ${join(hooksDir, 'subagent-context.js')}`, timeout: 15 }],
      },
      // Opt-in session guards (templates/hooks/session-guards.js): records a
      // failed Bash command only when CCG_GUARDS is set, else exits at once.
      PostToolUseFailure: {
        matcher: 'Bash',
        hooks: [{ type: 'command', command: `node ${join(hooksDir, 'session-guards.js')}`, timeout: 5 }],
      },
    }

    if (!supportsOptionalHookEvents(ctx.claudeCodeVersion)) {
      for (const event of OPTIONAL_HOOK_EVENTS) {
        delete ccgHookDefs[event]
        if (!Array.isArray(hooks[event]))
          continue
        const kept = hooks[event].filter(h => !isCcgHookEntry(h))
        if (kept.length > 0)
          hooks[event] = kept
        else
          delete hooks[event]
      }
    }

    for (const [event, def] of Object.entries(ccgHookDefs)) {
      const eventHooks = (Array.isArray(hooks[event]) ? hooks[event] : []) as Record<string, unknown>[]
      // Drop every CCG entry (duplicates included), keep the first one's slot.
      const firstIdx = eventHooks.findIndex(isCcgHookEntry)
      const kept = eventHooks.filter(h => !isCcgHookEntry(h))
      kept.splice(firstIdx >= 0 ? firstIdx : kept.length, 0, def)
      hooks[event] = kept
    }

    settings.hooks = hooks
    await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf-8')
  }
  catch (error) {
    ctx.result.errors.push(`Failed to register hooks in settings.json: ${error}`)
  }
}

// ═══════════════════════════════════════════════════════
// Public API: install / uninstall
// ═══════════════════════════════════════════════════════

export async function installWorkflows(
  workflowIds: string[],
  installDir: string,
  force = false,
  config?: {
    routing?: {
      mode?: string
      frontend?: { models?: string[], primary?: string }
      backend?: { models?: string[], primary?: string }
      review?: { models?: string[] }
      geminiModel?: string
      grokModel?: string
      kimiModel?: string
      opencodeModel?: string
      /** Per-backend model / reasoning effort (config.toml [routing.models.<backend>]). */
      models?: Record<string, { model?: string, effort?: string, reviewEffort?: string } | undefined>
    }
    liteMode?: boolean
    mcpProvider?: string
    /**
     * MCP servers the caller installs AFTER this call in the same run (init
     * writes templates first). Merged with what ~/.claude.json already has.
     */
    plannedMcpServers?: string[]
    /** Explicit MCP inventory; skips detection. undefined = detect. */
    mcpServers?: readonly string[]
    skipImpeccable?: boolean
    skillsProfile?: string[]
    skillsMode?: 'legacy' | 'native'
    /** Override `claude --version` detection (tests); null = unknown. */
    claudeCodeVersion?: string | null
  },
): Promise<InstallResult> {
  const mcpProvider = config?.mcpProvider || 'fast-context'
  const plannedMcp = [...(config?.plannedMcpServers ?? []), ...(SEARCH_PROVIDER_SERVER[mcpProvider] ? [SEARCH_PROVIDER_SERVER[mcpProvider]] : [])]
  const ctx: InstallContext = {
    installDir,
    force,
    config: {
      routing: config?.routing as InstallConfig['routing'] || {
        mode: 'smart',
        frontend: { models: ['antigravity'], primary: 'antigravity' },
        backend: { models: ['codex'], primary: 'codex' },
        review: { models: ['codex', 'antigravity'] },
      },
      liteMode: config?.liteMode || false,
      mcpProvider,
      mcpServers: config?.mcpServers ?? await detectInstalledMcpServers(plannedMcp),
      skipImpeccable: config?.skipImpeccable || false,
      skillsProfile: config?.skillsMode === 'legacy' ? undefined : config?.skillsProfile,
      skillsMode: config?.skillsMode,
    },
    templateDir: join(PACKAGE_ROOT, 'templates'),
    result: {
      success: true,
      installedCommands: [],
      installedPrompts: [],
      errors: [],
      configPath: '',
    },
    claudeCodeVersion: config?.claudeCodeVersion !== undefined ? config.claudeCodeVersion : await detectClaudeCodeVersion(),
  }

  // ── Pre-flight: validate template directory exists ──
  // This is the #1 root cause of "silent install failure" on Windows:
  // if PACKAGE_ROOT resolved wrong, templateDir doesn't exist and every
  // sub-step silently returns empty results while reporting success.
  if (!(await fs.pathExists(ctx.templateDir))) {
    const errorMsg = `Template directory not found: ${ctx.templateDir} (PACKAGE_ROOT=${PACKAGE_ROOT}). `
      + `This usually means the npm package is incomplete or the cache is corrupted. `
      + `Try: npm cache clean --force && npx ccg-workflow@latest`
    ctx.result.errors.push(errorMsg)
    ctx.result.success = false
    return ctx.result
  }

  // Ensure base directories
  await fs.ensureDir(join(installDir, 'commands', 'ccg'))
  await fs.ensureDir(join(installDir, '.ccg'))
  await fs.ensureDir(join(installDir, '.ccg', 'prompts'))
  await fs.ensureDir(join(installDir, '.ccg', 'engine', 'strategies'))

  // Execute each install step
  await installCommandFiles(ctx, workflowIds)
  await installEngineFiles(ctx)
  await installHookScripts(ctx)
  await registerHooksInSettings(ctx)
  await installAgentFiles(ctx)
  await installPromptFiles(ctx)
  await installSkillFiles(ctx)
  await installSkillGeneratedCommands(ctx)
  await installRuleFiles(ctx)
  await installBinaryFile(ctx)

  // ── Post-flight: validate installation produced results ──
  // Catch the case where all sub-steps silently returned empty
  if (ctx.result.installedCommands.length === 0 && ctx.result.errors.length === 0) {
    ctx.result.errors.push(
      `No commands were installed (expected ${workflowIds.length}). `
      + `Template dir: ${ctx.templateDir}. `
      + `This may indicate a corrupted package or file permission issue.`,
    )
    ctx.result.success = false
  }

  if (ctx.result.errors.length > 0) ctx.result.success = false
  ctx.result.configPath = join(installDir, 'commands', 'ccg')
  return ctx.result
}

/**
 * Re-render the installed files whose content depends on which MCP servers
 * exist: templates with `ccg:if-mcp` blocks and the codegraph rule. Meant for
 * `ccg config mcp` after it adds or removes a server. Only files that are
 * already installed are rewritten; hooks, settings, skills and the binary are
 * not touched, so this is far cheaper and safer than a full reinstall.
 */
export async function refreshMcpDependentFiles(options: {
  installDir?: string
  config?: Awaited<ReturnType<typeof readCcgConfig>>
  mcpServers?: readonly string[]
} = {}): Promise<{ refreshed: string[], errors: string[] }> {
  const result = { refreshed: [] as string[], errors: [] as string[] }
  const config = options.config !== undefined ? options.config : await readCcgConfig()
  if (!config) return result // not installed through the CCG CLI
  const installDir = options.installDir ?? join(homedir(), '.claude')
  const templateDir = join(PACKAGE_ROOT, 'templates')
  const inject = {
    routing: config.routing as InstallConfig['routing'],
    liteMode: config.performance?.liteMode || false,
    mcpProvider: config.mcp?.provider || 'fast-context',
    mcpServers: options.mcpServers ?? await detectInstalledMcpServers(),
  }
  const legacyIds = new Set(getLegacyCommandIds())
  const targets: Array<[src: string, rel: string]> = []
  for (const id of getAllCommandIds()) {
    for (const cmd of getWorkflowById(id)?.commands ?? [])
      targets.push([join(templateDir, legacyIds.has(id) ? 'commands-legacy' : 'commands', `${cmd}.md`), `commands/ccg/${cmd}.md`])
  }
  const agentsSrc = join(templateDir, 'commands', 'agents')
  for (const file of await fs.pathExists(agentsSrc) ? await fs.readdir(agentsSrc) : [])
    if (file.endsWith('.md')) targets.push([join(agentsSrc, file), `agents/ccg/${file}`])

  for (const [src, rel] of targets) {
    const dest = join(installDir, rel)
    try {
      if (!(await fs.pathExists(src)) || !(await fs.pathExists(dest))) continue
      const template = await fs.readFile(src, 'utf-8')
      if (!template.includes('<!-- ccg:if-mcp ')) continue
      const content = replaceHomePathsInTemplate(injectConfigVariables(template, inject), installDir)
      if (content === await fs.readFile(dest, 'utf-8')) continue
      await fs.writeFile(dest, content, 'utf-8')
      result.refreshed.push(rel)
    }
    catch (error) {
      result.errors.push(`${rel}: ${error}`)
    }
  }
  try {
    const rule = await syncCodegraphRule(templateDir, installDir, inject.mcpServers, false)
    if (rule) result.refreshed.push(`rules/${CODEGRAPH_RULE} (${rule})`)
  }
  catch (error) {
    result.errors.push(`rules/${CODEGRAPH_RULE}: ${error}`)
  }
  return result
}

// ═══════════════════════════════════════════════════════
// Uninstall
// ═══════════════════════════════════════════════════════

export interface UninstallResult {
  success: boolean
  removedCommands: string[]
  removedPrompts: string[]
  removedAgents: string[]
  removedSkills: string[]
  removedRules: boolean
  removedHooks: boolean
  removedBin: boolean
  errors: string[]
}

/**
 * Uninstall workflows by removing their command files.
 * @param options.preserveBinary — when true, skip binary removal (used during update)
 */
export async function uninstallWorkflows(installDir: string, options?: { preserveBinary?: boolean }): Promise<UninstallResult> {
  const result: UninstallResult = {
    success: true,
    removedCommands: [],
    removedPrompts: [],
    removedAgents: [],
    removedSkills: [],
    removedRules: false,
    removedHooks: false,
    removedBin: false,
    errors: [],
  }

  try {
    const skillOptions = {
      target: 'claude' as const,
      nativeDir: join(installDir, 'skills'),
      storeDir: join(installDir, '.ccg-skills'),
    }
    const selected = await installedNames(skillOptions)
    if (selected.length) await removeSkills(selected, skillOptions)
    result.removedSkills.push(...selected.map(name => `ccg-${name}`))
  }
  catch (error) {
    result.errors.push(`Failed to remove managed native skills: ${error}`)
    result.success = false
  }

  const commandsDir = join(installDir, 'commands', 'ccg')
  const agentsDir = join(installDir, 'agents', 'ccg')
  const skillsDir = join(installDir, 'skills', 'ccg')
  const rulesDir = join(installDir, 'rules')
  const binDir = join(installDir, 'bin')
  const ccgConfigDir = join(installDir, '.ccg')

  // Remove CCG commands directory
  try {
    result.removedCommands = await removeDirCollectMdNames(commandsDir)
  }
  catch (error) {
    result.errors.push(`Failed to remove commands directory: ${error}`)
    result.success = false
  }

  // Remove CCG agents directory
  try {
    result.removedAgents = await removeDirCollectMdNames(agentsDir)
  }
  catch (error) {
    result.errors.push(`Failed to remove agents directory: ${error}`)
    result.success = false
  }

  // Remove CCG skills directory only (skills/ccg/) — preserves user's own skills
  if (await fs.pathExists(skillsDir)) {
    try {
      result.removedSkills.push(...await collectSkillNames(skillsDir))
      await fs.remove(skillsDir)
    }
    catch (error) {
      result.errors.push(`Failed to remove skills: ${error}`)
      result.success = false
    }
  }

  // Remove CCG rules files
  if (await fs.pathExists(rulesDir)) {
    try {
      for (const ruleFile of ['ccg-skills.md', 'ccg-grok-search.md', 'ccg-skill-routing.md', 'ccg-codegraph.md']) {
        const rulePath = join(rulesDir, ruleFile)
        if (await fs.pathExists(rulePath)) {
          await fs.remove(rulePath)
          result.removedRules = true
        }
      }
    }
    catch (error) {
      result.errors.push(`Failed to remove rules: ${error}`)
    }
  }

  // Remove codeagent-wrapper binary (skip during update to avoid unnecessary re-download)
  if (!options?.preserveBinary && await fs.pathExists(binDir)) {
    try {
      const wrapperName = process.platform === 'win32' ? 'codeagent-wrapper.exe' : 'codeagent-wrapper'
      const wrapperPath = join(binDir, wrapperName)
      if (await fs.pathExists(wrapperPath)) {
        await fs.remove(wrapperPath)
        result.removedBin = true
      }
    }
    catch (error) {
      result.errors.push(`Failed to remove binary: ${error}`)
      result.success = false
    }
  }

  // Remove .ccg config directory (engine, prompts, strategies all live here)
  if (await fs.pathExists(ccgConfigDir)) {
    try {
      // Keep .ccg/backups: it holds the snapshot taken right before this uninstall.
      for (const name of await fs.readdir(ccgConfigDir)) {
        if (name !== 'backups') await fs.remove(join(ccgConfigDir, name))
      }
      if ((await fs.readdir(ccgConfigDir)).length === 0) await fs.remove(ccgConfigDir)
      result.removedPrompts.push('ALL_PROMPTS_AND_CONFIGS')
    }
    catch (error) {
      result.errors.push(`Failed to remove .ccg directory: ${error}`)
    }
  }

  // Remove CCG hook scripts directory (hooks/ccg/) — added by the v3.0 engine.
  // Older uninstall logic predates the hook engine and left these behind.
  const hooksCcgDir = join(installDir, 'hooks', 'ccg')
  if (await fs.pathExists(hooksCcgDir)) {
    try {
      await fs.remove(hooksCcgDir)
      result.removedHooks = true
    }
    catch (error) {
      result.errors.push(`Failed to remove hooks directory: ${error}`)
      result.success = false
    }
  }

  // Deregister CCG hooks from settings.json — preserve the user's own hooks.
  // CCG hook entries are identified by a command path that points at hooks/ccg/.
  const settingsPath = join(installDir, 'settings.json')
  if (await fs.pathExists(settingsPath)) {
    try {
      const settings = JSON.parse(await fs.readFile(settingsPath, 'utf-8')) as Record<string, any>
      const hooks = settings.hooks as Record<string, any[]> | undefined
      if (hooks && typeof hooks === 'object') {
        let modified = false
        for (const event of Object.keys(hooks)) {
          const arr = Array.isArray(hooks[event]) ? hooks[event] : []
          const filtered = arr.filter(h => !isCcgHookEntry(h))
          if (filtered.length !== arr.length) {
            modified = true
            if (filtered.length === 0) delete hooks[event]
            else hooks[event] = filtered
          }
        }
        if (modified) {
          if (Object.keys(hooks).length === 0) delete settings.hooks
          await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf-8')
          result.removedHooks = true
        }
      }
    }
    catch (error) {
      result.errors.push(`Failed to deregister hooks from settings.json: ${error}`)
    }
  }

  return result
}
