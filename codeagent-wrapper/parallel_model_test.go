package main

import (
	"os"
	"strings"
	"sync"
	"testing"
)

// Parallel mode used to warn and drop every model flag. Each task must now
// get the model/effort scoped to its own backend, legacy flags included.
func TestParallel_PropagatesModelFlagsPerTask(t *testing.T) {
	defer resetTestHooks()
	clearModelEnv(t)
	cleanupLogsFn = func() (CleanupStats, error) { return CleanupStats{}, nil }

	var mu sync.Mutex
	got := map[string]TaskSpec{}
	runCodexTaskFn = func(task TaskSpec, timeout int) TaskResult {
		mu.Lock()
		got[task.ID] = task
		mu.Unlock()
		return TaskResult{TaskID: task.ID, ExitCode: 0, Message: "ok"}
	}
	stdinReader = strings.NewReader(`---TASK---
id: be
---CONTENT---
ROLE_FILE: /nonexistent/prompts/codex/reviewer.md
review it
---TASK---
id: fe
backend: agy
---CONTENT---
build it
---TASK---
id: gk
backend: grok
effort: max
---CONTENT---
x`)
	os.Args = []string{"codeagent-wrapper", "--progress", "--parallel", "--backend", "codex",
		"--model", "codex=gpt-6.2-sol", "--effort", "codex=medium", "--review-effort", "codex=xhigh",
		"--model", "antigravity=gemini-4-neon-high", "--effort=antigravity=high",
		"--grok-model", "grok-4.7-build-fast", "-", "/tmp/wd"}
	if code := run(); code != 0 {
		t.Fatalf("run exit = %d", code)
	}
	if be := got["be"]; be.Model != "gpt-6.2-sol" || be.Effort != "xhigh" || be.WorkDir != "/tmp/wd" {
		t.Fatalf("codex review task: %+v", be)
	}
	if fe := got["fe"]; fe.Model != "gemini-4-neon-high" || fe.Effort != "high" {
		t.Fatalf("agy task: model=%q effort=%q", fe.Model, fe.Effort)
	}
	if gk := got["gk"]; gk.Model != "grok-4.7-build-fast" || gk.Effort != "max" {
		t.Fatalf("grok task: model=%q effort=%q", gk.Model, gk.Effort)
	}
}
