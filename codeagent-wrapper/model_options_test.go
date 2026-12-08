package main

import (
	"os"
	"strings"
	"testing"
)

func argsContainSeq(args []string, seq ...string) bool {
	for i := 0; i+len(seq) <= len(args); i++ {
		match := true
		for j, s := range seq {
			if args[i+j] != s {
				match = false
				break
			}
		}
		if match {
			return true
		}
	}
	return false
}

func clearModelEnv(t *testing.T) {
	t.Helper()
	for _, k := range []string{"CODEAGENT_MODEL", "CODEAGENT_EFFORT", "GEMINI_MODEL", "GROK_MODEL", "KIMI_MODEL", "OPENCODE_MODEL", "CODEAGENT_AGY_REQUIRE_APPROVAL", "CODEAGENT_AGY_SETTINGS"} {
		t.Setenv(k, "")
	}
}

func TestModelFlagMapping_PerBackend(t *testing.T) {
	clearModelEnv(t)
	cases := []struct {
		backend string
		build   func(*Config, string) []string
		model   []string
		effort  []string
	}{
		{"codex", buildCodexArgs, []string{"-m", "M"}, []string{"-c", "model_reasoning_effort=high"}},
		{"claude", buildClaudeArgs, []string{"--model", "M"}, []string{"--effort", "high"}},
		{"antigravity", buildAntigravityArgs, []string{"--model", "M"}, []string{"--effort", "high"}},
		{"grok", buildGrokArgs, []string{"-m", "M"}, []string{"--reasoning-effort", "high"}},
		{"opencode", buildOpencodeArgs, []string{"-m", "M"}, []string{"--variant", "high"}},
		{"gemini", buildGeminiArgs, []string{"-m", "M"}, nil},
		{"kimi", buildKimiArgs, []string{"-m", "M"}, nil},
	}
	for _, tc := range cases {
		t.Run(tc.backend, func(t *testing.T) {
			cfg := &Config{Mode: "new", WorkDir: "/w", Backend: tc.backend, Model: "M", Effort: "high"}
			args := tc.build(cfg, "task")
			if !argsContainSeq(args, tc.model...) {
				t.Fatalf("missing model args %v in %v", tc.model, args)
			}
			if tc.effort != nil && !argsContainSeq(args, tc.effort...) {
				t.Fatalf("missing effort args %v in %v", tc.effort, args)
			}
			if tc.effort == nil && strings.Contains(strings.Join(args, " "), "high") {
				t.Fatalf("%s has no effort flag, but effort leaked: %v", tc.backend, args)
			}
		})
	}
}

func TestModelFlagMapping_NothingByDefault(t *testing.T) {
	clearModelEnv(t)
	cfg := &Config{Mode: "new", WorkDir: "/w", Backend: "codex"}
	joined := strings.Join(buildCodexArgs(cfg, "task"), " ")
	if strings.Contains(joined, " -m ") || strings.Contains(joined, "model_reasoning_effort") {
		t.Fatalf("no model/effort configured, args must not carry them: %s", joined)
	}
}

func TestBuilders_DropInvalidEffortSilently(t *testing.T) {
	cfg := &Config{Mode: "new", WorkDir: "/w", Backend: "claude", Effort: "ultra"}
	if joined := strings.Join(buildClaudeArgs(cfg, "t"), " "); strings.Contains(joined, "--effort") {
		t.Fatalf("claude does not accept ultra; builder must drop it: %s", joined)
	}
}

func TestCodexResume_CarriesModelAndEffort(t *testing.T) {
	clearModelEnv(t)
	cfg := &Config{Mode: "resume", SessionID: "sid", Backend: "codex", Model: "gpt-6.2-astra", Effort: "xhigh"}
	args := buildCodexArgs(cfg, "go on")
	if !argsContainSeq(args, "-m", "gpt-6.2-astra") || !argsContainSeq(args, "-c", "model_reasoning_effort=xhigh") {
		t.Fatalf("resume args missing model/effort: %v", args)
	}
	resumeIdx := -1
	for i, a := range args {
		if a == "resume" {
			resumeIdx = i
		}
	}
	for i, a := range args {
		if a == "-m" && i > resumeIdx {
			t.Fatalf("-m must precede the resume subcommand: %v", args)
		}
	}
}

func TestParseScopedValue(t *testing.T) {
	cases := []struct{ in, scope, value string }{
		{"codex=gpt-6.2-sol", "codex", "gpt-6.2-sol"},
		{"agy=gemini-4-carbon-high", "antigravity", "gemini-4-carbon-high"},
		{"gpt-6.2-sol", "", "gpt-6.2-sol"},
		{"ollama/qwen3:8b", "", "ollama/qwen3:8b"},
		{"foo=bar", "", "foo=bar"},
	}
	for _, tc := range cases {
		scope, value := parseScopedValue(tc.in)
		if scope != tc.scope || value != tc.value {
			t.Fatalf("parseScopedValue(%q) = (%q,%q), want (%q,%q)", tc.in, scope, value, tc.scope, tc.value)
		}
	}
}

func TestResolveEffort_ValidationAndPrecedence(t *testing.T) {
	clearModelEnv(t)
	var opts ModelOptions
	_ = opts.Set(modelOptEffort, "medium")
	_ = opts.Set(modelOptEffort, "codex=HIGH")
	_ = opts.Set(modelOptReviewEffort, "codex=xhigh")

	if got := resolveEffort(opts, "codex", false); got != "high" {
		t.Fatalf("scoped effort should win and be lower-cased, got %q", got)
	}
	if got := resolveEffort(opts, "codex", true); got != "xhigh" {
		t.Fatalf("review effort should win for review tasks, got %q", got)
	}
	if got := resolveEffort(opts, "claude", true); got != "medium" {
		t.Fatalf("unscoped effort applies to other backends, got %q", got)
	}
	if got := resolveEffort(opts, "gemini", false); got != "" {
		t.Fatalf("gemini has no effort flag, got %q", got)
	}

	var bad ModelOptions
	_ = bad.Set(modelOptEffort, "turbo")
	if got := resolveEffort(bad, "grok", false); got != "" {
		t.Fatalf("unknown effort must be dropped, got %q", got)
	}

	t.Setenv("CODEAGENT_EFFORT", "low")
	if got := resolveEffort(ModelOptions{}, "antigravity", false); got != "low" {
		t.Fatalf("CODEAGENT_EFFORT fallback, got %q", got)
	}
}

func TestResolveModel_Precedence(t *testing.T) {
	clearModelEnv(t)
	t.Setenv("CODEAGENT_MODEL", "env-model")
	var opts ModelOptions
	if got := resolveModel(opts, "gemini", "legacy"); got != "legacy" {
		t.Fatalf("legacy flag beats CODEAGENT_MODEL, got %q", got)
	}
	if got := resolveModel(opts, "codex", ""); got != "env-model" {
		t.Fatalf("CODEAGENT_MODEL fallback, got %q", got)
	}
	_ = opts.Set(modelOptModel, "gemini=gemini-3.8-flash")
	if got := resolveModel(opts, "gemini", "legacy"); got != "gemini-3.8-flash" {
		t.Fatalf("scoped --model beats legacy, got %q", got)
	}
	if got := resolveModel(opts, "codex", ""); got != "env-model" {
		t.Fatalf("scoped value for another backend must not apply, got %q", got)
	}
}

func TestIsReviewTask(t *testing.T) {
	if !isReviewTask("ROLE_FILE: ~/.claude/.ccg/prompts/codex/reviewer.md\n<TASK>x</TASK>") {
		t.Fatal("reviewer.md should be a review task")
	}
	if !isReviewTask("intro\nROLE_FILE: C:\\Users\\u\\.claude\\.ccg\\prompts\\codex\\reviewer.md") {
		t.Fatal("windows path to reviewer.md should be a review task")
	}
	if isReviewTask("ROLE_FILE: ~/.claude/.ccg/prompts/codex/analyzer.md") || isReviewTask("please review this") {
		t.Fatal("non-reviewer role must not count as review")
	}
}

func TestParseArgs_ModelFlags(t *testing.T) {
	clearModelEnv(t)
	defer func(old []string) { os.Args = old }(os.Args)
	os.Args = []string{"codeagent-wrapper", "--backend", "codex", "--model", "codex=gpt-6.2-sol", "--model=antigravity=gemini-4-neon-high", "--effort", "codex=high", "--review-effort=codex=xhigh", "task"}
	cfg, err := parseArgs()
	if err != nil {
		t.Fatalf("parseArgs: %v", err)
	}
	if cfg.Task != "task" {
		t.Fatalf("model flags must not leak into the task, got %q", cfg.Task)
	}
	applyModelSelection(cfg, false)
	if cfg.Model != "gpt-6.2-sol" || cfg.Effort != "high" {
		t.Fatalf("resolved (%q,%q)", cfg.Model, cfg.Effort)
	}
	applyModelSelection(cfg, true)
	if cfg.Effort != "xhigh" {
		t.Fatalf("review effort, got %q", cfg.Effort)
	}

	os.Args = []string{"codeagent-wrapper", "--model"}
	if _, err := parseArgs(); err == nil {
		t.Fatal("--model without a value must error")
	}
}

func TestParallelConfig_TaskModelMeta(t *testing.T) {
	clearModelEnv(t)
	cfg, err := parseParallelConfig([]byte("---TASK---\nid: a\nbackend: grok\nmodel: grok-4.7\neffort: max\n---CONTENT---\ndo it"))
	if err != nil {
		t.Fatalf("parse: %v", err)
	}
	task := &cfg.Tasks[0]
	var opts ModelOptions
	_ = opts.Set(modelOptModel, "grok-4.6")
	applyTaskModelSelection(task, opts, false)
	if task.Model != "grok-4.7" || task.Effort != "max" {
		t.Fatalf("task meta must win: (%q,%q)", task.Model, task.Effort)
	}
}

// Single-task mode used to rebuild the backend Config from TaskSpec and drop
// fields (v3.2.0 --gemini-model bug). Model, Effort and SkipPermissions must
// all reach the args builder of the process that actually runs.
func TestRunTask_PropagatesModelEffortSkip(t *testing.T) {
	clearModelEnv(t)
	t.Setenv("CODEAGENT_AGY_REQUIRE_APPROVAL", "1")
	var got *Config
	backend := captureBackend{name: "antigravity", capture: func(cfg *Config) { got = cfg }}
	spec := TaskSpec{Task: "t", WorkDir: ".", Mode: "resume", SessionID: "conv-1", Backend: "antigravity", Model: "gemini-4-carbon-high", Effort: "max", SkipPermissions: true}
	_ = runCodexTaskWithContext(nil, spec, backend, nil, false, true, 1)
	if got == nil {
		t.Fatal("args builder was not called")
	}
	if got.Model != "gemini-4-carbon-high" || got.Effort != "max" || !got.SkipPermissions || got.Mode != "resume" {
		t.Fatalf("config lost fields: %+v", *got)
	}
	args := buildAntigravityArgs(got, "t")
	for _, seq := range [][]string{{"--model", "gemini-4-carbon-high"}, {"--effort", "max"}, {"--conversation", "conv-1"}, {"--dangerously-skip-permissions"}} {
		if !argsContainSeq(args, seq...) {
			t.Fatalf("agy args missing %v: %v", seq, args)
		}
	}
}

type captureBackend struct {
	name    string
	capture func(*Config)
}

func (b captureBackend) Name() string    { return b.name }
func (b captureBackend) Command() string { return "ccg-test-command-that-does-not-exist" }
func (b captureBackend) BuildArgs(cfg *Config, targetArg string) []string {
	b.capture(cfg)
	return []string{targetArg}
}

func TestAntigravityArgs_SkipPermissionsDefaultAndOptOut(t *testing.T) {
	clearModelEnv(t)
	cfg := &Config{Mode: "new", WorkDir: "/w", Backend: "antigravity"}
	if !argsContainSeq(buildAntigravityArgs(cfg, "t"), "--dangerously-skip-permissions") {
		t.Fatal("agy must skip permissions by default (#172)")
	}
	if strings.Contains(strings.Join(buildAntigravityArgs(cfg, "t"), " "), "--mode") {
		t.Fatal("--mode auto is the headless default already; it must not be passed")
	}
	t.Setenv("CODEAGENT_AGY_REQUIRE_APPROVAL", "1")
	if argsContainSeq(buildAntigravityArgs(cfg, "t"), "--dangerously-skip-permissions") {
		t.Fatal("CODEAGENT_AGY_REQUIRE_APPROVAL=1 must drop the flag")
	}
	cfg.SkipPermissions = true
	if !argsContainSeq(buildAntigravityArgs(cfg, "t"), "--dangerously-skip-permissions") {
		t.Fatal("explicit --skip-permissions still wins")
	}
}

func TestMatchLegacyModelFlag(t *testing.T) {
	b, v, next, ok := matchLegacyModelFlag([]string{"--grok-model", "grok-4.7", "-"}, 0)
	if !ok || b != "grok" || v != "grok-4.7" || next != 1 {
		t.Fatalf("got (%q,%q,%d,%t)", b, v, next, ok)
	}
	b, v, next, ok = matchLegacyModelFlag([]string{"--gemini-model", "--backend"}, 0)
	if !ok || b != "gemini" || v != "" || next != 0 {
		t.Fatalf("bare flag before another flag must not consume it: (%q,%q,%d,%t)", b, v, next, ok)
	}
}
