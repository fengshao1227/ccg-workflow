import fs from 'fs-extra'
import { dirname, join, normalize, relative } from 'pathe'
import { describe, expect, it } from 'vitest'
import { getWorkflowConfigs } from '../installer-data'
import { collectInvocableSkills, collectNativeSkills } from '../skill-registry'

const ROOT = join(__dirname, '../../..')
const TEMPLATES_DIR = join(ROOT, 'templates')
const SKILLS_DIR = join(TEMPLATES_DIR, 'skills')
const PROMPTS_DIR = join(TEMPLATES_DIR, 'prompts')

/**
 * Templates point at each other in three ways that nothing else checks:
 * relative markdown links, slash commands they tell the user (or Claude) to run,
 * and role prompts under ~/.claude/.ccg/prompts/<model>/. All three have broken
 * silently before (#175, `/teach-impeccable`, `/ccg:spec:impl`, codex/frontend.md).
 *
 * Out of scope: `domains/security` (excluded from the npm tarball and from every
 * install path) and CLAUDE.md files (repository docs, never installed).
 */
function templateFiles(exts: RegExp): string[] {
  const out: string[] = []
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      const rel = relative(TEMPLATES_DIR, full)
      if (rel === 'skills/domains/security' || entry.name === 'node_modules' || entry.name === '__pycache__') continue
      if (entry.isDirectory()) walk(full)
      else if (exts.test(entry.name) && entry.name !== 'CLAUDE.md') out.push(full)
    }
  }
  walk(TEMPLATES_DIR)
  return out.sort()
}

const read = (file: string): string => fs.readFileSync(file, 'utf-8')
const rel = (file: string): string => relative(ROOT, file)

/** Code is not prose: regexes and URL patterns inside it look like links. */
function stripCode(text: string): string {
  return text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '')
}

describe('template references — relative markdown links', () => {
  it('every relative link resolves to a shipped file', () => {
    const broken: string[] = []
    for (const file of templateFiles(/\.md$/)) {
      for (const m of stripCode(read(file)).matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        const target = m[1]
        if (/^(?:[a-z]+:|#|\/|~)/i.test(target) || target.includes('{{')) continue
        const path = normalize(join(dirname(file), target.split('#')[0]))
        if (!fs.existsSync(path)) broken.push(`${rel(file)} → ${target}`)
      }
    }
    expect(broken).toEqual([])
  })
})

describe('template references — slash commands', () => {
  const commandNames = new Set(getWorkflowConfigs().flatMap(w => w.commands))
  for (const dir of ['commands', 'commands-legacy']) {
    for (const f of fs.readdirSync(join(TEMPLATES_DIR, dir))) {
      if (f.endsWith('.md')) commandNames.add(f.replace(/\.md$/, ''))
    }
  }
  for (const skill of collectInvocableSkills(SKILLS_DIR)) commandNames.add(skill.name)
  const nativeNames = new Set(collectNativeSkills(SKILLS_DIR).map(s => s.name))
  const mdFiles = templateFiles(/\.md$/)

  it('every /ccg:<name> is an installed command or user-invocable skill', () => {
    const unknown: string[] = []
    for (const file of mdFiles) {
      for (const m of read(file).matchAll(/\/ccg:([a-z0-9-]+(?::[a-z0-9-]+)*)/g)) {
        if (!commandNames.has(m[1])) unknown.push(`${rel(file)}: /ccg:${m[1]}`)
      }
    }
    expect(unknown).toEqual([])
  })

  it('every native /ccg-<name> is a native catalog skill', () => {
    const unknown: string[] = []
    for (const file of mdFiles) {
      for (const m of read(file).matchAll(/(?:^|[\s`(（，、"'])\/ccg-([a-z0-9-]+)(?![\w./-])/gm)) {
        if (!nativeNames.has(m[1])) unknown.push(`${rel(file)}: /ccg-${m[1]}`)
      }
    }
    expect(unknown).toEqual([])
  })

  it('no template tells anyone to run a known-dead command', () => {
    const dead = [
      /(?:^|[^\w/.:-])\/teach-impeccable\b/,
      /(?:^|[^\w/.:-])\/frontend-design\b/,
      /\/ccg:(?:spec:impl|dev|bugfix|think|code)(?![\w-])/,
    ]
    const hits: string[] = []
    for (const file of mdFiles) {
      read(file).split('\n').forEach((line, i) => {
        if (dead.some(re => re.test(line))) hits.push(`${rel(file)}:${i + 1}`)
      })
    }
    expect(hits).toEqual([])
  })

  it('impeccable playbooks are not presented as bare slash commands', () => {
    const playbooks = fs.readdirSync(join(SKILLS_DIR, 'impeccable'))
    const bare = new RegExp(`(?:^|[\\s\`(*])/(?:${playbooks.join('|')})(?![\\w/.-])`)
    const hits: string[] = []
    const scoped = mdFiles.filter(f => /templates\/skills\/(?:impeccable|domains\/frontend-design)\//.test(f))
    expect(scoped.length).toBeGreaterThan(20)
    for (const file of scoped) {
      read(file).split('\n').forEach((line, i) => {
        if (bare.test(line)) hits.push(`${rel(file)}:${i + 1}`)
      })
    }
    expect(hits).toEqual([])
  })
})

describe('template references — role prompts', () => {
  // Every model in ModelType can be routed to either slot (init offers all of them).
  const models = [...read(join(ROOT, 'src/types/index.ts'))
    .match(/export type ModelType = ([^\n]+)/)![1]
    .matchAll(/'([a-z]+)'/g)].map(m => m[1])

  it('ships a prompt directory for every routable model', () => {
    expect(models.length).toBeGreaterThanOrEqual(7)
    for (const model of models) expect(fs.existsSync(join(PROMPTS_DIR, model)), model).toBe(true)
  })

  it('every referenced prompts/<model>/<role>.md exists for each model that can fill that slot', () => {
    const agents = read(join(TEMPLATES_DIR, 'codex/AGENTS.md'))
    const roleLine = agents.match(/可用角色（\$ROLE）\s*\n([^\n]+)/)
    expect(roleLine, 'AGENTS.md lists the $ROLE values').not.toBeNull()
    const agentRoles = [...roleLine![1].matchAll(/`([a-z]+)`/g)].map(m => m[1])
    expect(agentRoles).toContain('builder')

    const missing = new Set<string>()
    let refs = 0
    for (const file of templateFiles(/\.(?:md|js|py|toml)$/)) {
      for (const m of read(file).matchAll(/prompts\/(\{\{(?:FRONTEND|BACKEND)_PRIMARY\}\}|[a-z]+)\/(\$ROLE|[a-z]+)\.md/g)) {
        refs++
        const targets = m[1].startsWith('{{') ? models : [m[1]]
        const roles = m[2] === '$ROLE' ? agentRoles : [m[2]]
        for (const model of targets) {
          for (const role of roles) {
            if (!fs.existsSync(join(PROMPTS_DIR, model, `${role}.md`))) missing.add(`${model}/${role}.md (${rel(file)})`)
          }
        }
      }
    }
    expect(refs).toBeGreaterThan(50)
    expect([...missing].sort()).toEqual([])
  })
})
