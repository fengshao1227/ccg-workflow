#!/usr/bin/env node
// CCG Hook Shared Utilities
// Pure Node.js, zero external dependencies

const fs = require('fs');
const path = require('path');

function findProjectRoot(startDir) {
  let dir = startDir || process.cwd();
  for (let i = 0; i < 20; i++) {
    if (fs.existsSync(path.join(dir, '.ccg', 'tasks'))) return dir;
    if (fs.existsSync(path.join(dir, '.ccg'))) return dir;
    if (fs.existsSync(path.join(dir, '.git'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

// Terminal task statuses — a task in any of these is no longer active, so the
// hooks stop injecting its breadcrumb. Matched case-insensitively after trim,
// covering common synonyms the model may write (done/finished/closed/...) so a
// committed-and-finished task is never misjudged as still in progress. The
// canonical write-side value is "completed" (see go.md), but the read side must
// be forgiving because status is free-text written by the model.
const TERMINAL_STATUSES = new Set([
  'completed', 'complete', 'done', 'finished', 'finish',
  'archived', 'archive', 'cancelled', 'canceled', 'closed', 'resolved', 'abandoned'
]);

function isTerminalStatus(status) {
  return TERMINAL_STATUSES.has(String(status == null ? '' : status).trim().toLowerCase());
}

function getActiveTask(projectRoot) {
  const tasksDir = path.join(projectRoot, '.ccg', 'tasks');
  if (!fs.existsSync(tasksDir)) return null;

  try {
    const dirs = fs.readdirSync(tasksDir)
      .filter(d => {
        if (d === 'archive') return false;
        try {
          const full = path.join(tasksDir, d);
          return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, 'task.json'));
        } catch { return false; }
      })
      .sort()
      .reverse();

    for (const dir of dirs) {
      try {
        const taskPath = path.join(tasksDir, dir, 'task.json');
        if (!fs.existsSync(taskPath)) continue; // stale pointer detection
        const raw = fs.readFileSync(taskPath, 'utf-8');
        const task = JSON.parse(raw);
        if (!isTerminalStatus(task.status)) {
          return { dir: path.join(tasksDir, dir), ...task, _stale: false };
        }
      } catch { /* skip malformed */ }
    }
  } catch { /* silent */ }
  return null;
}

function readFileSafe(filePath) {
  try { return fs.readFileSync(filePath, 'utf-8'); } catch { return null; }
}

function readJsonSafe(filePath) {
  try { return JSON.parse(fs.readFileSync(filePath, 'utf-8')); } catch { return null; }
}

function readContextJsonl(taskDir) {
  const jsonlPath = path.join(taskDir, 'context.jsonl');
  if (!fs.existsSync(jsonlPath)) return [];
  try {
    return fs.readFileSync(jsonlPath, 'utf-8')
      .split('\n')
      .filter(line => line.trim())
      .map(line => { try { return JSON.parse(line); } catch { return null; } })
      .filter(entry => entry && entry.file);
  } catch { return []; }
}

function detectTechStack(projectRoot) {
  const indicators = [
    { file: 'package.json', stack: 'Node.js' },
    { file: 'go.mod', stack: 'Go' },
    { file: 'pyproject.toml', stack: 'Python' },
    { file: 'Cargo.toml', stack: 'Rust' },
    { file: 'pom.xml', stack: 'Java' },
    { file: 'build.gradle', stack: 'Java/Kotlin' },
  ];
  const found = [];
  for (const { file, stack } of indicators) {
    if (fs.existsSync(path.join(projectRoot, file))) found.push(stack);
  }
  return found.length > 0 ? found.join(' + ') : 'Unknown';
}

// Absolute path of `name`, taken only from the absolute entries on PATH.
// The current directory is never consulted: on Windows a bare program name is
// looked up in the cwd first, so a cloned repo shipping its own git.exe would
// run on every SessionStart. Empty/relative PATH entries mean "cwd" on POSIX,
// so they are skipped too. Windows: .exe/.com only (.cmd/.bat need a shell).
function resolveExecutable(name, env) {
  const isWin = process.platform === 'win32';
  const exts = isWin ? ['.exe', '.com'] : [''];
  const dirs = String((env || process.env).PATH || '').split(path.delimiter);
  for (const raw of dirs) {
    const dir = raw.trim().replace(/^"(.*)"$/, '$1');
    if (!dir || !path.isAbsolute(dir)) continue;
    for (const ext of exts) {
      const candidate = path.join(dir, name + ext);
      try {
        if (!fs.statSync(candidate).isFile()) continue;
        if (!isWin) fs.accessSync(candidate, fs.constants.X_OK);
        return candidate;
      } catch { /* try next */ }
    }
  }
  return null;
}

// Child environment that also tells cmd.exe / Windows not to search the cwd.
function childProcessEnv() {
  return { ...process.env, NoDefaultCurrentDirectoryInExePath: '1' };
}

// Run git without a shell, by absolute path. Throws on a missing git or a
// non-zero exit, as execSync did; callers keep their own error swallowing.
function runGit(cwd, args, timeout) {
  const { execFileSync } = require('child_process');
  const git = resolveExecutable('git');
  if (!git) throw new Error('git not found on PATH');
  return execFileSync(git, args, {
    cwd, env: childProcessEnv(), timeout: timeout || 5000, windowsHide: true, stdio: 'pipe',
  }).toString();
}

function getGitInfo(projectRoot) {
  try {
    const branch = runGit(projectRoot, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
    const status = runGit(projectRoot, ['status', '--porcelain']).trim();
    const dirtyCount = status ? status.split('\n').length : 0;
    return { branch, dirtyCount };
  } catch { return { branch: 'unknown', dirtyCount: 0 }; }
}

// outputHook(event, additionalContext)           → inject context into the CALLING session
// outputHook(event, null, { updatedInput, ... })  → rewrite the tool input before it runs
//   `extra` is merged into hookSpecificOutput, so it can carry updatedInput /
//   permissionDecision / permissionDecisionReason. Pass additionalContext = null
//   to omit it. Back-compatible: existing 2-arg calls behave exactly as before.
function outputHook(eventName, additionalContext, extra) {
  const hookSpecificOutput = { hookEventName: eventName };
  if (additionalContext != null && additionalContext !== '') {
    hookSpecificOutput.additionalContext = additionalContext;
  }
  if (extra && typeof extra === 'object') {
    Object.assign(hookSpecificOutput, extra);
  }
  console.log(JSON.stringify({ hookSpecificOutput }));
}

function archiveTask(taskDir, projectRoot) {
  try {
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const archiveDir = path.join(projectRoot, '.ccg', 'tasks', 'archive', month);
    if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true });
    const name = path.basename(taskDir);
    const dest = path.join(archiveDir, name);
    fs.renameSync(taskDir, dest);
    return dest;
  } catch { return null; }
}

function autoCommitTask(projectRoot, message) {
  try {
    runGit(projectRoot, ['add', '--', '.ccg/tasks/'], 10000);
    runGit(projectRoot, ['diff', '--cached', '--quiet'], 10000);
    return false; // nothing to commit
  } catch {
    try {
      // The message is one argv entry, never shell text.
      runGit(projectRoot, ['commit', '-m', String(message || 'chore: archive ccg task')], 30000);
      return true;
    } catch { return false; }
  }
}

function seedContextJsonl(taskDir, projectRoot) {
  const jsonlPath = path.join(taskDir, 'context.jsonl');
  if (fs.existsSync(jsonlPath)) return;
  const specDir = path.join(projectRoot, '.ccg', 'spec');
  const lines = ['{"_example": "Fill with {\\\"file\\\": \\\"path\\\", \\\"reason\\\": \\\"why\\\"}. One entry per line. Seed rows (with _example key) are skipped."}'];
  if (fs.existsSync(specDir)) {
    try {
      const walk = (dir, prefix) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const rel = prefix ? `${prefix}/${e.name}` : e.name;
          if (e.isDirectory()) walk(path.join(dir, e.name), rel);
          else if (e.name.endsWith('.md')) lines.push(JSON.stringify({ file: `.ccg/spec/${rel}`, reason: 'project spec' }));
        }
      };
      walk(specDir, '');
    } catch { /* silent */ }
  }
  try { fs.writeFileSync(jsonlPath, lines.join('\n') + '\n', 'utf-8'); } catch { /* silent */ }
}

function trackTurn(taskDir, phase, nextAction) {
  const turnsPath = path.join(taskDir, '.turns.json');
  let turns = [];
  try { turns = JSON.parse(fs.readFileSync(turnsPath, 'utf-8')); } catch { /* fresh */ }
  turns.push({ phase: phase || '', next: nextAction || '', ts: Date.now() });
  if (turns.length > 10) turns = turns.slice(-10);
  try { fs.writeFileSync(turnsPath, JSON.stringify(turns), 'utf-8'); } catch { /* silent */ }
  return turns;
}

function detectLoop(turns, threshold) {
  threshold = threshold || 3;
  if (turns.length < threshold) return null;
  const recent = turns.slice(-threshold);
  const key = `${recent[0].phase}|${recent[0].next}`;
  const allSame = recent.every(t => `${t.phase}|${t.next}` === key);
  if (!allSame) return null;
  const elapsed = (recent[recent.length - 1].ts - recent[0].ts) / 1000;
  return { phase: recent[0].phase, nextAction: recent[0].next, count: threshold, elapsedSec: Math.round(elapsed) };
}

module.exports = {
  findProjectRoot,
  getActiveTask,
  isTerminalStatus,
  readFileSafe,
  readJsonSafe,
  readContextJsonl,
  detectTechStack,
  getGitInfo,
  resolveExecutable,
  childProcessEnv,
  runGit,
  outputHook,
  archiveTask,
  autoCommitTask,
  seedContextJsonl,
  trackTurn,
  detectLoop
};
