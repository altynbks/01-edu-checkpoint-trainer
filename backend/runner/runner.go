package runner

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"

	"go-playground/judge"
	"go-playground/problems"
)

type Result struct {
	Status string `json:"status"`
	Output string `json:"output"`
}

const buildTimeout = 80 * time.Second

func setEnvVar(env []string, key, value string) []string {
	prefix := key + "="
	filtered := make([]string, 0, len(env)+1)
	for _, item := range env {
		if strings.HasPrefix(item, prefix) {
			continue
		}
		filtered = append(filtered, item)
	}
	return append(filtered, prefix+value)
}

func buildSandboxConfig(dir string) (string, []string, error) {
	cacheRoot := filepath.Join(os.TempDir(), "go-playground-cache")
	goCache := filepath.Join(cacheRoot, "gocache")
	goModCache := filepath.Join(cacheRoot, "gomodcache")
	if err := os.MkdirAll(goCache, 0755); err != nil {
		return "", nil, err
	}
	if err := os.MkdirAll(goModCache, 0755); err != nil {
		return "", nil, err
	}

	z01Dir := filepath.Join(dir, "z01")
	if err := os.MkdirAll(z01Dir, 0755); err != nil {
		return "", nil, err
	}
	z01Mod := `module github.com/01-edu/z01

go 1.25
`
	z01Code := `package z01

import "fmt"

func PrintRune(r rune) {
	fmt.Printf("%c", r)
}
`
	if err := os.WriteFile(filepath.Join(z01Dir, "go.mod"), []byte(z01Mod), 0644); err != nil {
		return "", nil, err
	}
	if err := os.WriteFile(filepath.Join(z01Dir, "z01.go"), []byte(z01Code), 0644); err != nil {
		return "", nil, err
	}

	env := os.Environ()
	env = setEnvVar(env, "GO111MODULE", "on")
	env = setEnvVar(env, "GOSUMDB", "off")
	env = setEnvVar(env, "GOPROXY", "off")
	env = setEnvVar(env, "GOCACHE", goCache)
	env = setEnvVar(env, "GOMODCACHE", goModCache)
	goModContent := `module sandbox

go 1.25

require github.com/01-edu/z01 v0.0.0

replace github.com/01-edu/z01 => ./z01
`
	return goModContent, env, nil
}

func splitArgs(call string) []string {
	var args []string
	var current strings.Builder
	inQuotes := false
	runes := []rune(call)
	for i := 0; i < len(runes); i++ {
		r := runes[i]
		if r == '"' {
			if inQuotes {
				args = append(args, current.String())
				current.Reset()
				inQuotes = false
			} else {
				inQuotes = true
			}
		} else if r == ' ' && !inQuotes {
			if current.Len() > 0 {
				args = append(args, current.String())
				current.Reset()
			}
		} else {
			current.WriteRune(r)
		}
	}
	if current.Len() > 0 {
		args = append(args, current.String())
	}
	return args
}

func RunGoCode(code string, problem problems.Problem, mode string) Result {
	standalone := mode == "run" || problem.Function == "main"
	filename, packageName := "main.go", "main"
	if !standalone {
		filename, packageName = "piscine/solution.go", "piscine"
	}
	var rules []string
	if mode == "submit" {
		rules = problem.Rules()
	}
	if status, diagnostic := judge.CheckSource(filename, code, packageName, rules); status != "" {
		return Result{Status: status, Output: diagnostic}
	}

	dir, err := os.MkdirTemp("", "checkpoint-")
	if err != nil {
		return Result{Status: "Go runner unavailable"}
	}
	defer os.RemoveAll(dir)
	goMod, env, err := buildSandboxConfig(dir)
	if err != nil {
		return Result{Status: "Go runner unavailable"}
	}
	files := map[string]string{"go.mod": goMod, filename: code}
	tests := problem.GradingTests()
	if mode == "run" {
		tests = []problems.Test{{}}
	}
	if !standalone {
		if err := os.Mkdir(filepath.Join(dir, "piscine"), 0700); err != nil {
			return Result{Status: "Go runner unavailable"}
		}
		files["main.go"] = functionHarness(problem, tests)
	}
	for name, content := range files {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(content), 0600); err != nil {
			return Result{Status: "Go runner unavailable"}
		}
	}

	buildCtx, cancel := context.WithTimeout(context.Background(), buildTimeout)
	defer cancel()
	binary := filepath.Join(dir, "solution.exe")
	build := exec.CommandContext(buildCtx, "go", "build", "-mod=readonly", "-o", binary, ".")
	build.Dir = dir
	build.Env = append(env, "CGO_ENABLED=0", "GOTOOLCHAIN=local", "GOFLAGS=", "GOWORK=off")
	if output, err := build.CombinedOutput(); err != nil {
		if buildCtx.Err() != nil {
			return Result{Status: "Time Limit Exceeded"}
		}
		diagnostic := string(output)
		if !standalone {
			diagnostic = solutionDiagnostics(diagnostic)
		}
		return Result{Status: "Compilation Error", Output: diagnostic}
	}

	for index, test := range tests {
		args := []string{fmt.Sprint(index)}
		if standalone {
			args = splitArgs(test.Call)
		}
		result := judge.Execute(context.Background(), dir, binary, args)
		if result.Status != "" {
			output := ""
			if mode == "run" && result.Status == "Runtime Error" {
				output = string(result.Stderr)
			}
			return Result{Status: result.Status, Output: output}
		}
		if mode == "run" {
			return Result{Status: "Run Finished", Output: string(result.Stdout)}
		}
		if !bytes.Equal(result.Stdout, []byte(test.Expected)) {
			return Result{Status: "Wrong Answer"}
		}
	}
	return Result{Status: "Accepted"}
}

func functionHarness(problem problems.Problem, tests []problems.Test) string {
	var source strings.Builder
	source.WriteString("package main\nimport \"os\"\nimport \"sandbox/piscine\"\n")
	if !problem.IsVoid {
		source.WriteString("import \"fmt\"\n")
	}
	source.WriteString("func main() { switch os.Args[1] {\n")
	for index, test := range tests {
		call := strings.Replace(test.Call, problem.Function, "piscine."+problem.Function, 1)
		if !problem.IsVoid {
			call = "fmt.Println(" + call + ")"
		}
		fmt.Fprintf(&source, "case %q: %s\n", fmt.Sprint(index), call)
	}
	source.WriteString("} }\n")
	return source.String()
}

func solutionDiagnostics(output string) string {
	var diagnostics []string
	for _, line := range strings.Split(output, "\n") {
		if strings.HasPrefix(line, "piscine/solution.go:") || strings.HasPrefix(line, "./piscine/solution.go:") {
			diagnostics = append(diagnostics, line)
		}
	}
	if len(diagnostics) == 0 {
		return "Check the required function name and signature."
	}
	return strings.Join(diagnostics, "\n")
}
