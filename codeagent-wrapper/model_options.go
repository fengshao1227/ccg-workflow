package main

import (
	"fmt"
	"os"
	"path"
	"regexp"
	"strings"
)

// ModelOptions carries the generic --model / --effort / --review-effort flags.
// Each map is keyed by canonical backend name ("codex", "antigravity", ...);
// the "" key holds an unscoped value that applies to whichever backend runs.
//
// The scoped form `--model codex=gpt-6.2-sol` exists for template lines whose
// backend is only decided at runtime (`--backend <codex|antigravity>`): the
// installer emits every candidate's values and the wrapper keeps the one that
// matches the selected backend.
type ModelOptions struct {
	Model        map[string]string
	Effort       map[string]string
	ReviewEffort map[string]string
}

const (
	modelOptModel        = "model"
	modelOptEffort       = "effort"
	modelOptReviewEffort = "review-effort"
)

// Reasoning-effort values each backend CLI accepts (from its --help / binary):
//   - codex 0.170: ReasoningEffort enum, passed as -c model_reasoning_effort=
//   - claude 2.1.302 --effort, agy 1.5.25 --effort
//   - grok 1.0.70 --reasoning-effort (canonical levels)
//
// gemini 0.66 and kimi 0.42 have no effort flag; opencode's --variant is
// provider specific and only checked for shape.
var backendEfforts = map[string][]string{
	"codex":       {"none", "minimal", "low", "medium", "high", "xhigh", "max", "ultra"},
	"claude":      {"low", "medium", "high", "xhigh", "max"},
	"antigravity": {"low", "medium", "high", "xhigh", "max"},
	"grok":        {"none", "minimal", "low", "medium", "high", "xhigh", "max"},
}

var opencodeVariantRe = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*$`)

var roleFileLineRe = regexp.MustCompile(`(?m)^ROLE_FILE:\s*(.+)$`)

func canonicalBackendName(name string) string {
	key := strings.ToLower(strings.TrimSpace(name))
	if key == "agy" {
		return "antigravity"
	}
	return key
}

func isKnownBackend(name string) bool {
	_, ok := backendRegistry[strings.ToLower(strings.TrimSpace(name))]
	return ok
}

// parseScopedValue splits "codex=gpt-6.2-sol" into ("codex", "gpt-6.2-sol").
// A prefix that is not a backend name keeps the whole string as the value.
func parseScopedValue(raw string) (scope, value string) {
	raw = strings.TrimSpace(raw)
	if i := strings.Index(raw, "="); i > 0 && isKnownBackend(raw[:i]) {
		return canonicalBackendName(raw[:i]), strings.TrimSpace(raw[i+1:])
	}
	return "", raw
}

// Set records one --model/--effort/--review-effort value.
func (o *ModelOptions) Set(kind, raw string) error {
	scope, value := parseScopedValue(raw)
	if value == "" {
		return fmt.Errorf("--%s flag requires a non-empty value", kind)
	}
	target := o.mapFor(kind)
	if target == nil {
		return fmt.Errorf("unknown model option %q", kind)
	}
	(*target)[scope] = value
	return nil
}

func (o *ModelOptions) mapFor(kind string) *map[string]string {
	var m *map[string]string
	switch kind {
	case modelOptModel:
		m = &o.Model
	case modelOptEffort:
		m = &o.Effort
	case modelOptReviewEffort:
		m = &o.ReviewEffort
	default:
		return nil
	}
	if *m == nil {
		*m = make(map[string]string)
	}
	return m
}

func pickScoped(m map[string]string, backend string) string {
	if v := strings.TrimSpace(m[backend]); v != "" {
		return v
	}
	return strings.TrimSpace(m[""])
}

// matchModelFlag recognises --model/--effort/--review-effort in both the
// "--flag value" and "--flag=value" forms. ok is false for any other arg.
func matchModelFlag(args []string, i int) (kind, value string, next int, ok bool, err error) {
	arg := args[i]
	for _, k := range []string{modelOptModel, modelOptEffort, modelOptReviewEffort} {
		flag := "--" + k
		if arg == flag {
			if i+1 >= len(args) {
				return k, "", i, true, fmt.Errorf("%s flag requires a value", flag)
			}
			return k, args[i+1], i + 1, true, nil
		}
		if strings.HasPrefix(arg, flag+"=") {
			return k, strings.TrimPrefix(arg, flag+"="), i, true, nil
		}
	}
	return "", "", i, false, nil
}

// resolveModel: scoped/unscoped --model > legacy --<backend>-model flag or its
// env var > CODEAGENT_MODEL.
func resolveModel(opts ModelOptions, backend, legacy string) string {
	if v := pickScoped(opts.Model, backend); v != "" {
		return v
	}
	if v := strings.TrimSpace(legacy); v != "" {
		return v
	}
	return strings.TrimSpace(os.Getenv("CODEAGENT_MODEL"))
}

// resolveEffort: review effort (review tasks only) > --effort > CODEAGENT_EFFORT.
// The result is validated for the backend; an unusable value is dropped.
func resolveEffort(opts ModelOptions, backend string, review bool) string {
	raw := ""
	if review {
		raw = pickScoped(opts.ReviewEffort, backend)
	}
	if raw == "" {
		raw = pickScoped(opts.Effort, backend)
	}
	if raw == "" {
		raw = strings.TrimSpace(os.Getenv("CODEAGENT_EFFORT"))
	}
	return validateEffort(backend, raw)
}

func effortAllowed(backend, level string) bool {
	if level == "" {
		return false
	}
	if backend == "opencode" {
		return opencodeVariantRe.MatchString(level)
	}
	for _, allowed := range backendEfforts[backend] {
		if allowed == level {
			return true
		}
	}
	return false
}

// validateEffort never fails the call: an unknown level is logged and dropped.
func validateEffort(backend, raw string) string {
	level := strings.TrimSpace(raw)
	if level == "" {
		return ""
	}
	if backend != "opencode" {
		level = strings.ToLower(level)
	}
	if effortAllowed(backend, level) {
		return level
	}
	allowed, known := backendEfforts[backend]
	switch {
	case backend == "opencode":
		logWarn(fmt.Sprintf("Unsupported opencode variant %q (expected a simple token such as high); dropped", level))
	case !known:
		logInfo(fmt.Sprintf("%s has no reasoning-effort flag; ignoring effort %q", backend, level))
	default:
		logWarn(fmt.Sprintf("Unsupported effort %q for %s (allowed: %s); dropped", level, backend, strings.Join(allowed, ", ")))
	}
	return ""
}

func legacyModel(cfg *Config, backend string) string {
	switch backend {
	case "gemini":
		return cfg.GeminiModel
	case "grok":
		return cfg.GrokModel
	case "kimi":
		return cfg.KimiModel
	case "opencode":
		return cfg.OpencodeModel
	}
	return ""
}

// modelFor is what the arg builders pass to the CLI: the resolved model, or
// the legacy per-backend field when nothing resolved it (direct builder use).
func modelFor(cfg *Config, backend string) string {
	if m := strings.TrimSpace(cfg.Model); m != "" {
		return m
	}
	return strings.TrimSpace(legacyModel(cfg, backend))
}

// effortFor re-checks the level silently so a builder never forwards a value
// the CLI would reject at startup.
func effortFor(cfg *Config, backend string) string {
	level := strings.TrimSpace(cfg.Effort)
	if backend != "opencode" {
		level = strings.ToLower(level)
	}
	if effortAllowed(backend, level) {
		return level
	}
	return ""
}

// applyModelSelection resolves cfg.Model / cfg.Effort for cfg.Backend.
func applyModelSelection(cfg *Config, review bool) {
	backend := canonicalBackendName(cfg.Backend)
	cfg.Model = resolveModel(cfg.ModelOpts, backend, legacyModel(cfg, backend))
	cfg.Effort = resolveEffort(cfg.ModelOpts, backend, review)
	if cfg.Model != "" {
		logInfo(fmt.Sprintf("Using %s model: %s", backend, cfg.Model))
	}
	if cfg.Effort != "" {
		logInfo(fmt.Sprintf("Using %s effort: %s (review=%t)", backend, cfg.Effort, review))
	}
}

// applyTaskModelSelection resolves a parallel task. Per-task `model:` /
// `effort:` metadata wins over the command-line flags.
func applyTaskModelSelection(task *TaskSpec, opts ModelOptions, review bool) {
	backend := canonicalBackendName(task.Backend)
	cfg := &Config{GeminiModel: task.GeminiModel, GrokModel: task.GrokModel, KimiModel: task.KimiModel, OpencodeModel: task.OpencodeModel}
	if strings.TrimSpace(task.Model) == "" {
		task.Model = resolveModel(opts, backend, legacyModel(cfg, backend))
	}
	if strings.TrimSpace(task.Effort) != "" {
		task.Effort = validateEffort(backend, task.Effort)
	} else {
		task.Effort = resolveEffort(opts, backend, review)
	}
}

var legacyModelFlags = []struct{ flag, backend, env string }{
	{"--gemini-model", "gemini", "GEMINI_MODEL"},
	{"--grok-model", "grok", "GROK_MODEL"},
	{"--kimi-model", "kimi", "KIMI_MODEL"},
	{"--opencode-model", "opencode", "OPENCODE_MODEL"},
}

// legacyModelsFromEnv seeds the legacy per-backend models from their env vars.
func legacyModelsFromEnv() map[string]string {
	models := make(map[string]string, len(legacyModelFlags))
	for _, l := range legacyModelFlags {
		if v := strings.TrimSpace(os.Getenv(l.env)); v != "" {
			models[l.backend] = v
		}
	}
	return models
}

// matchLegacyModelFlag recognises --gemini-model & co. The bare form only
// consumes the next arg when it is not itself a flag (pre-5.17 behaviour).
func matchLegacyModelFlag(args []string, i int) (backend, value string, next int, ok bool) {
	arg := args[i]
	for _, l := range legacyModelFlags {
		if arg == l.flag {
			if i+1 < len(args) && !strings.HasPrefix(args[i+1], "-") {
				return l.backend, strings.TrimSpace(args[i+1]), i + 1, true
			}
			return l.backend, "", i, true
		}
		if strings.HasPrefix(arg, l.flag+"=") {
			return l.backend, strings.TrimSpace(strings.TrimPrefix(arg, l.flag+"=")), i, true
		}
	}
	return "", "", i, false
}

func applyLegacyModels(task *TaskSpec, models map[string]string) {
	task.GeminiModel = models["gemini"]
	task.GrokModel = models["grok"]
	task.KimiModel = models["kimi"]
	task.OpencodeModel = models["opencode"]
}

// isReviewTask reports whether the task text loads a reviewer role prompt
// (ROLE_FILE: .../reviewer.md). Must run before injectRoleFile replaces it.
func isReviewTask(text string) bool {
	for _, m := range roleFileLineRe.FindAllStringSubmatch(text, -1) {
		p := strings.ReplaceAll(strings.TrimSpace(m[1]), "\\", "/")
		if strings.HasPrefix(strings.ToLower(path.Base(p)), "review") {
			return true
		}
	}
	return false
}
