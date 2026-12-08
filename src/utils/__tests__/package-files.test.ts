import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'pathe'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '..', '..', '..')
const files: string[] = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf-8')).files

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

const shipped = (path: string) => files.some(entry => entry.endsWith('/') ? path.startsWith(entry) : path === entry)

// Installed-at-runtime template trees must ship whole: a file added next to
// siblings that are listed one by one silently never reaches users (3.8.0
// almost shipped without prompts/gemini/builder.md this way).
describe('package.json files', () => {
  for (const tree of ['templates/prompts', 'templates/hooks', 'templates/commands', 'templates/engine', 'templates/rules']) {
    it(`ships every file under ${tree}`, () => {
      const missing = walk(join(ROOT, tree)).map(f => relative(ROOT, f)).filter(p => !shipped(p))
      expect(missing).toEqual([])
    })
  }
})
