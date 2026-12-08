import type { BackupManifest, BackupOptions, RestoreChange } from '../utils/backup'
import ansis from 'ansis'
import inquirer from 'inquirer'
import { i18n } from '../i18n'
import { DEFAULT_BACKUP_KEEP, listBackups, loadBackup, planRestore, pruneBackups, restoreBackup } from '../utils/backup'

export interface BackupCliOptions {
  json?: boolean
  yes?: boolean
  keep?: string | number
}

function shortSha(sha?: string): string {
  return sha ? sha.slice(0, 8) : '-'
}

/** Paths and size/hash only — never file content (backups hold API keys). */
export function formatChange(change: RestoreChange): string {
  const { entry, before } = change
  if (change.action === 'create')
    return `  ${ansis.green('+')} ${change.display} ${ansis.gray(`(${entry.size} B, sha ${shortSha(entry.sha256)})`)}`
  if (change.action === 'delete')
    return `  ${ansis.red('-')} ${change.display} ${ansis.gray(`(${before?.size} B, sha ${shortSha(before?.sha256)})`)}`
  const mode = before && before.mode !== entry.mode ? `, mode ${before.mode.toString(8)} → ${entry.mode!.toString(8)}` : ''
  return `  ${ansis.yellow('~')} ${change.display} ${ansis.gray(`(${before?.size} → ${entry.size} B, sha ${shortSha(before?.sha256)} → ${shortSha(entry.sha256)}${mode})`)}`
}

function summarize(manifest: BackupManifest) {
  const files = manifest.entries.filter(e => e.kind === 'file')
  return {
    id: manifest.id,
    createdAt: manifest.createdAt,
    reason: manifest.reason,
    ccgVersion: manifest.ccgVersion,
    files: files.filter(e => e.existed).length,
    absent: files.filter(e => !e.existed).length,
  }
}

async function listCommand(options: BackupCliOptions, backupOptions: BackupOptions): Promise<number> {
  const backups = await listBackups(backupOptions)
  if (options.json) {
    console.log(JSON.stringify({ schemaVersion: 1, backups: backups.map(summarize) }, null, 2))
    return 0
  }
  if (backups.length === 0) {
    console.log(ansis.gray(i18n.t('backup:none')))
    return 0
  }
  for (const b of backups.map(summarize))
    console.log(`  ${ansis.cyan(b.id)}  ${ansis.gray(`${b.reason} · v${b.ccgVersion} · ${i18n.t('backup:fileCount', { count: b.files })}`)}`)
  console.log(ansis.gray(`\n  ${i18n.t('backup:restoreHint')}`))
  return 0
}

async function confirmRestore(options: BackupCliOptions): Promise<boolean | 'no-tty'> {
  if (options.yes) return true
  if (!process.stdin.isTTY) return 'no-tty'
  const { ok } = await inquirer.prompt([{ type: 'confirm', name: 'ok', message: i18n.t('backup:confirmRestore'), default: false }])
  return ok
}

async function restoreCommand(target: string | undefined, options: BackupCliOptions, backupOptions: BackupOptions): Promise<number> {
  if (!target) {
    console.error(ansis.red(`✗ ${i18n.t('backup:restoreUsage')}`))
    return 1
  }
  const manifest = await loadBackup(target, backupOptions)
  const { changes, missingDirs } = await planRestore(manifest, backupOptions)
  console.log(ansis.bold(i18n.t('backup:restorePlan', { id: manifest.id })))
  if (changes.length === 0) console.log(ansis.gray(`  ${i18n.t('backup:nothingToRestore')}`))
  for (const change of changes) console.log(formatChange(change))
  if (changes.length > 0) {
    const ok = await confirmRestore(options)
    if (ok === 'no-tty') {
      console.error(ansis.red(`✗ ${i18n.t('backup:needsYes')}`))
      return 1
    }
    if (!ok) {
      console.log(ansis.gray(i18n.t('backup:cancelled')))
      return 0
    }
    const result = await restoreBackup(manifest.id, backupOptions)
    console.log(ansis.green(`✓ ${i18n.t('backup:restored', { count: result.changes.length })}`))
    if (result.preRestoreId) console.log(ansis.gray(`  ${i18n.t('backup:undoHint', { id: result.preRestoreId })}`))
  }
  if (missingDirs.length > 0) console.log(ansis.yellow(`  ${i18n.t('backup:missingDirs', { dirs: missingDirs.join(', ') })}`))
  return 0
}

async function pruneCommand(options: BackupCliOptions, backupOptions: BackupOptions): Promise<number> {
  const keep = options.keep === undefined ? DEFAULT_BACKUP_KEEP : Number(options.keep)
  if (!Number.isInteger(keep) || keep < 0) {
    console.error(ansis.red(`✗ ${i18n.t('backup:invalidKeep')}`))
    return 1
  }
  const removed = await pruneBackups(keep, backupOptions)
  console.log(ansis.green(`✓ ${i18n.t('backup:pruned', { count: removed.length, keep })}`))
  return 0
}

/** `ccg backup <list|restore|prune>`; resolves to the process exit code. */
export async function backupCommand(action = 'list', target: string | undefined, options: BackupCliOptions = {}, backupOptions: BackupOptions = {}): Promise<number> {
  try {
    if (action === 'list') return await listCommand(options, backupOptions)
    if (action === 'restore') return await restoreCommand(target, options, backupOptions)
    if (action === 'prune') return await pruneCommand(options, backupOptions)
    console.error(ansis.red(`✗ ${i18n.t('backup:unknownAction', { action })}`))
    console.log(ansis.gray('  ccg backup <list|restore <id|latest>|prune> [--json] [--yes] [--keep N]'))
    return 1
  }
  catch (error) {
    console.error(ansis.red(`✗ ${error instanceof Error ? error.message : String(error)}`))
    return 1
  }
}

/** Menu entry: pick a backup, review the change list, confirm, restore. */
export async function backupMenu(): Promise<void> {
  const backups = await listBackups()
  if (backups.length === 0) {
    console.log(ansis.gray(i18n.t('backup:none')))
    return
  }
  const { id } = await inquirer.prompt([{
    type: 'select',
    name: 'id',
    message: i18n.t('backup:pickBackup'),
    pageSize: 15,
    choices: [
      ...backups.map(b => summarize(b)).map(b => ({ name: `${b.id} ${ansis.gray(`(${b.reason}, ${i18n.t('backup:fileCount', { count: b.files })})`)}`, value: b.id })),
      { name: ansis.gray(i18n.t('backup:back')), value: '' },
    ],
  }])
  if (id) await restoreCommand(id, {}, {})
}
