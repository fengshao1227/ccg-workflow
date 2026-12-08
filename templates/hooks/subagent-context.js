#!/usr/bin/env node
// CCG SubAgent Context Hook — PreToolUse (Bash|Agent matcher)
// Injects spec + task context when:
//   1. codeagent-wrapper is about to be called (Bash)
//   2. Agent Team member is about to be spawned (Agent)
// Supports role-based filtering: context.jsonl entries with "roles" field
// are only injected when the agent's detected role matches.
//
// Opt-in session guards (session-guards.js, see its header for CCG_GUARDS and
// friends) are evaluated first for Bash calls. With CCG_GUARDS unset that file
// is never loaded and the output is exactly what it was before guards existed.

'use strict';

const path = require('path');
const fs = require('fs');

const ROLE_FILE_MAP = {
  'reviewer': 'review',
  'analyzer': 'research',
  'debugger': 'debug',
  'tester': 'review',
  'architect': 'implement',
  'optimizer': 'implement',
  'frontend': 'implement'
};
const AGENT_NAME_PATTERNS = [
  { pattern: /dev|builder|fix|impl/i, role: 'implement' },
  { pattern: /review|check|audit/i, role: 'review' },
  { pattern: /research|scout|explore|analy/i, role: 'research' },
  { pattern: /debug|diagnos/i, role: 'debug' }
];

// Guard verdict, or null. Never throws: a broken guard must not block the user.
function guardVerdict(parsed) {
  if (!process.env.CCG_GUARDS) return null;
  try {
    return require('./session-guards.js').evaluatePreToolUse(parsed, process.env);
  } catch { return null; }
}

function detectRole(isCodeagentCall, command, agentName) {
  if (isCodeagentCall) {
    const roleMatch = command.match(/ROLE_FILE:.*\/(\w+)\.md/);
    return roleMatch ? (ROLE_FILE_MAP[roleMatch[1]] || 'implement') : 'implement';
  }
  if (agentName) {
    for (const { pattern, role } of AGENT_NAME_PATTERNS) {
      if (pattern.test(agentName)) return role;
    }
  }
  return 'implement'; // default
}

// Read context.jsonl with role-based filtering
function collectSpecs(utils, task, root, role) {
  const entries = utils.readContextJsonl(task.dir).filter(entry => {
    if (!entry.roles || !Array.isArray(entry.roles) || entry.roles.length === 0) {
      return true; // no roles field = inject to all
    }
    return entry.roles.includes(role) || entry.roles.includes('all');
  });
  const specContents = [];
  for (const entry of entries) {
    const filePath = path.isAbsolute(entry.file) ? entry.file : path.join(root, entry.file);
    const content = utils.readFileSafe(filePath);
    if (content) {
      specContents.push(`--- ${entry.file} (${entry.reason || 'context'}) ---\n${content}`);
    }
  }
  return specContents.length > 0 ? `<ccg-specs>\n${specContents.join('\n\n')}\n</ccg-specs>` : null;
}

// Read PRD and plan (always inject, role-independent)
function collectTaskContext(utils, task) {
  const prd = utils.readFileSafe(path.join(task.dir, 'requirements.md'));
  const plan = utils.readFileSafe(path.join(task.dir, 'plan.md'));
  if (!prd && !plan) return null;
  const taskContext = ['<ccg-task-context>'];
  if (prd) {
    const prdSummary = prd.length > 2000 ? prd.substring(0, 2000) + '\n...(truncated)' : prd;
    taskContext.push(`## Requirements\n${prdSummary}`);
  }
  if (plan) {
    const planSummary = plan.length > 3000 ? plan.substring(0, 3000) + '\n...(truncated)' : plan;
    taskContext.push(`## Plan\n${planSummary}`);
  }
  taskContext.push('</ccg-task-context>');
  return taskContext.join('\n');
}

// Read research files (only for research + implement roles)
function collectResearch(utils, task, role) {
  if (role !== 'research' && role !== 'implement') return null;
  const researchDir = path.join(task.dir, 'research');
  if (!fs.existsSync(researchDir)) return null;
  try {
    const researchContents = fs.readdirSync(researchDir).filter(f => f.endsWith('.md')).map(f => {
      const content = utils.readFileSafe(path.join(researchDir, f));
      return content ? `--- research/${f} ---\n${content.substring(0, 1500)}` : null;
    }).filter(Boolean);
    return researchContents.length > 0 ? `<ccg-research>\n${researchContents.join('\n\n')}\n</ccg-research>` : null;
  } catch { return null; /* silent */ }
}

// The <ccg-injected-context> block for this call, or null when there is none.
function buildInjection(utils, toolInput) {
  const command = toolInput.command || '';
  const isCodeagentCall = command.includes('codeagent-wrapper');
  const isTeamSpawn = !!(toolInput.team_name || '');
  if (!isCodeagentCall && !isTeamSpawn) return null;

  const root = utils.findProjectRoot(process.env.CLAUDE_PROJECT_DIR || process.cwd());
  const task = root ? utils.getActiveTask(root) : null;
  if (!task) return null;

  const role = detectRole(isCodeagentCall, command, toolInput.name || '');
  const contextParts = [];
  if (isTeamSpawn) {
    contextParts.push(`<ccg-active-task>
Active task: ${task.dir}
Task: ${task.title || task.id} (${task.status})
Strategy: ${task.strategy}
Phase: ${task.currentPhase}
Agent role: ${role}
</ccg-active-task>`);
  }
  for (const part of [collectSpecs(utils, task, root, role), collectTaskContext(utils, task), collectResearch(utils, task, role)]) {
    if (part) contextParts.push(part);
  }
  if (contextParts.length === 0) return null;
  return { isTeamSpawn, injected: `<ccg-injected-context>\n${contextParts.join('\n\n')}\n</ccg-injected-context>` };
}

function main() {
  const utils = require('./task-utils.js');
  let inputData = '';
  if (!process.stdin.isTTY) {
    inputData = fs.readFileSync(0, 'utf-8');
  }
  let parsed = null;
  try { parsed = JSON.parse(inputData); } catch { /* not JSON */ }
  const toolInput = parsed && typeof parsed === 'object' ? (parsed.tool_input || parsed.input || parsed) : {};

  const verdict = guardVerdict(parsed);
  if (verdict && verdict.decision === 'deny') {
    utils.outputHook('PreToolUse', null, { permissionDecision: 'deny', permissionDecisionReason: verdict.reason });
    return;
  }
  const warning = verdict ? verdict.reason : null;
  const result = buildInjection(utils, toolInput);
  if (!result) {
    if (warning) utils.outputHook('PreToolUse', warning);
    return;
  }

  // Agent/Team spawn: rewrite the spawned teammate's OWN prompt via updatedInput.
  // A PreToolUse hook's additionalContext only reaches the CALLING (lead) session,
  // which the not-yet-created subagent can never read. updatedInput replaces the
  // entire tool input, so we spread toolInput to keep subagent_type/name/team_name/
  // model intact and only prepend the spec to `prompt`. The teammate is born with
  // the spec already in its prompt. (Docs: PreToolUse → updatedInput.)
  if (result.isTeamSpawn && typeof toolInput.prompt === 'string') {
    utils.outputHook('PreToolUse', warning, {
      updatedInput: { ...toolInput, prompt: `${result.injected}\n\n---\n\n${toolInput.prompt}` }
    });
  } else {
    // Bash / codeagent-wrapper: the lead builds the HEREDOC task text itself, so the
    // spec belongs in the lead's context where it can be woven into the command.
    utils.outputHook('PreToolUse', warning ? `${warning}\n\n${result.injected}` : result.injected);
  }
}

try {
  main();
} catch {
  process.exit(0);
}
