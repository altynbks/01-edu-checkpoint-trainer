package runner

import (
	"bytes"
	"context"
	"fmt"
	"go/parser"
	"go/token"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"

	"go-playground/problems"
)

type Result struct {
	Status string       `json:"status"`
	Output string       `json:"output"`
	Tests  []TestResult `json:"tests,omitempty"`
}

type TestResult struct {
	Call     string `json:"call"`
	Expected string `json:"expected"`
	Actual   string `json:"actual"`
	Status   string `json:"status"`
}

const sandboxTimeout = 180 * time.Second

var allowedImports = map[string]bool{
	"github.com/01-edu/z01": true,
	"os":                    true,
	"fmt":                   true,
	"strings":               true,
	"strconv":               true,
	"unicode":               true,
	"time":                  true,
	"sort":                  true,
	"math":                  true,
	"bufio":                 true,
	"regexp":                true,
}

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

func classifyGoRunError(output string) string {
	lower := strings.ToLower(output)
	if strings.Contains(lower, "panic:") || strings.Contains(lower, "fatal error:") {
		return "Runtime Error"
	}
	return "Compilation Error"
}

func pickCommandErrorOutput(runErr error, outputs ...string) string {
	for _, out := range outputs {
		trimmed := strings.TrimSpace(out)
		if trimmed != "" {
			return trimmed
		}
	}
	if runErr != nil {
		return runErr.Error()
	}
	return "Unknown command error."
}

func timeoutResult() Result {
	return Result{
		Status: "Time Limit Exceeded",
		Output: fmt.Sprintf("Execution exceeded time limit (%ds).", int(sandboxTimeout.Seconds())),
	}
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

func validateImports(code string) error {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "src.go", code, parser.ImportsOnly)
	if err != nil {
		return nil
	}
	for _, spec := range f.Imports {
		pkg := strings.Trim(spec.Path.Value, `"`)
		if !allowedImports[pkg] && !strings.Contains(pkg, "sandbox") {
			return fmt.Errorf("Import of package '%s' is not allowed", pkg)
		}
	}
	return nil
}

func validatePackage(code string, isMainFunction bool) error {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "src.go", code, parser.PackageClauseOnly)
	if err != nil {
		return fmt.Errorf("Syntax error in package declaration")
	}
	pkgName := f.Name.Name
	if isMainFunction {
		if pkgName != "main" {
			return fmt.Errorf("Task requires 'package main', but found 'package %s'", pkgName)
		}
	} else {
		if pkgName == "main" {
			return fmt.Errorf("Task requires 'package piscine', but found 'package main'")
		}
		if pkgName != "piscine" {
			return fmt.Errorf("Task requires 'package piscine', but found 'package %s'", pkgName)
		}
	}
	return nil
}

func RunGoCode(code string, problem problems.Problem, mode string) Result {
	ctx, cancel := context.WithTimeout(context.Background(), sandboxTimeout)
	defer cancel()

	isMainProblem := (problem.Function == "main")

	if mode == "run" {
		if err := validateImports(code); err != nil {
			return Result{Status: "Security Error", Output: err.Error()}
		}
		return runFreeMode(ctx, code)
	}

	if mode == "submit" {
		if err := validatePackage(code, isMainProblem); err != nil {
			return Result{Status: "Compilation Error", Output: err.Error()}
		}
	}
	if err := validateImports(code); err != nil {
		return Result{Status: "Security Error", Output: err.Error()}
	}

	dir, tempErr := os.MkdirTemp("", "sandbox-*")
	if tempErr != nil {
		return Result{Status: "Error", Output: "Failed to create sandbox."}
	}
	defer os.RemoveAll(dir)

	// ОПТИМИЗАЦИЯ: Настройка окружения (без интернета и проверок сумм)

	// Динамическое определение пути к библиотеке z01 для переносимости

	// ОПТИМИЗАЦИЯ: Создаем go.mod мгновенно с директивой replace
	goModContent, env, err := buildSandboxConfig(dir)
	if err != nil {
		return Result{Status: "Error", Output: "Failed to initialize sandbox."}
	}
	if err := os.WriteFile(filepath.Join(dir, "go.mod"), []byte(goModContent), 0644); err != nil {
		return Result{Status: "Error", Output: "Failed to write sandbox go.mod."}
	}

	// Подготовка файлов
	if isMainProblem {
		if err := os.WriteFile(filepath.Join(dir, "main.go"), []byte(code), 0644); err != nil {
			return Result{Status: "Error", Output: "Failed to write sandbox main.go."}
		}
	} else {
		piscineDir := filepath.Join(dir, "piscine")
		if err := os.MkdirAll(piscineDir, 0755); err != nil {
			return Result{Status: "Error", Output: "Failed to create sandbox piscine directory."}
		}
		if err := os.WriteFile(filepath.Join(piscineDir, "solution.go"), []byte(code), 0644); err != nil {
			return Result{Status: "Error", Output: "Failed to write sandbox solution.go."}
		}
		wrapper := generateMainWrapper(problem)
		if err := os.WriteFile(filepath.Join(dir, "main.go"), []byte(wrapper), 0644); err != nil {
			return Result{Status: "Error", Output: "Failed to write sandbox wrapper main.go."}
		}
	}

	// КОМПИЛЯЦИЯ И ЗАПУСК
	if isMainProblem {
		exePath := filepath.Join(dir, "app.exe")
		buildCmd := exec.CommandContext(ctx, "go", "build", "-mod=readonly", "-o", exePath, ".")
		buildCmd.Dir = dir
		buildCmd.Env = env
		if out, err := buildCmd.CombinedOutput(); err != nil {
			if ctx.Err() == context.DeadlineExceeded {
				return timeoutResult()
			}
			return Result{Status: "Compilation Error", Output: pickCommandErrorOutput(err, string(out))}
		}

		var testResults []TestResult
		allPassed := true
		testsToRun := problem.Tests
		if mode == "run" && len(testsToRun) > 0 {
			testsToRun = testsToRun[:1]
		}

		for _, t := range testsToRun {
			args := splitArgs(t.Call)
			testCmd := exec.CommandContext(ctx, exePath, args...)
			var outB bytes.Buffer
			testCmd.Stderr = &outB
			testCmd.Stdout = &outB
			if err := testCmd.Run(); err != nil {
				if ctx.Err() == context.DeadlineExceeded {
					return timeoutResult()
				}
				return Result{Status: "Runtime Error", Output: pickCommandErrorOutput(err, outB.String())}
			}
			actual := outB.String()
			status := "Pass"
			if strings.TrimSpace(actual) != strings.TrimSpace(t.Expected) {
				allPassed = false
				status = "Fail"
			}
			testResults = append(testResults, TestResult{Call: t.Call, Expected: t.Expected, Actual: actual, Status: status})
		}
		status := "Accepted"
		if !allPassed {
			status = "Wrong Answer"
		}
		if mode == "run" {
			status = "Run Finished"
		}
		return Result{Status: status, Tests: testResults}
	}

	runCmd := exec.CommandContext(ctx, "go", "run", "-mod=readonly", "main.go")
	runCmd.Dir = dir
	runCmd.Env = env
	var stdoutB bytes.Buffer
	var stderrB bytes.Buffer
	runCmd.Stdout = &stdoutB
	runCmd.Stderr = &stderrB
	if err := runCmd.Run(); err != nil {
		if ctx.Err() == context.DeadlineExceeded {
			return timeoutResult()
		}
		errOutput := pickCommandErrorOutput(err, stderrB.String(), stdoutB.String())
		return Result{Status: classifyGoRunError(errOutput), Output: errOutput}
	}

	return parseOutput(stdoutB.String(), problem, mode)
}

func runFreeMode(ctx context.Context, code string) Result {
	dir, tempErr := os.MkdirTemp("", "sandbox-free-*")
	if tempErr != nil {
		return Result{Status: "Error", Output: "Failed to create sandbox."}
	}
	defer os.RemoveAll(dir)
	if err := os.WriteFile(filepath.Join(dir, "main.go"), []byte(code), 0644); err != nil {
		return Result{Status: "Error", Output: "Failed to write sandbox main.go."}
	}


	goModContent, env, err := buildSandboxConfig(dir)
	if err != nil {
		return Result{Status: "Error", Output: "Failed to initialize sandbox."}
	}
	if err := os.WriteFile(filepath.Join(dir, "go.mod"), []byte(goModContent), 0644); err != nil {
		return Result{Status: "Error", Output: "Failed to write sandbox go.mod."}
	}

	var stdoutB bytes.Buffer
	var stderrB bytes.Buffer
	cmdRun := exec.CommandContext(ctx, "go", "run", "-mod=readonly", "main.go")
	cmdRun.Dir = dir
	cmdRun.Env = env
	cmdRun.Stdout = &stdoutB
	cmdRun.Stderr = &stderrB
	if err := cmdRun.Run(); err != nil {
		if ctx.Err() == context.DeadlineExceeded {
			return timeoutResult()
		}
		errOutput := pickCommandErrorOutput(err, stderrB.String(), stdoutB.String())
		return Result{Status: classifyGoRunError(errOutput), Output: errOutput}
	}

	return Result{Status: "Run Finished", Output: stdoutB.String()}
}

func generateMainWrapper(problem problems.Problem) string {
	var bridge strings.Builder
	bridge.WriteString("package main\n\nimport (\n\t\"fmt\"\n\t\"sandbox/piscine\"\n)\n\nfunc main() {\n")
	for i, t := range problem.Tests {
		bridge.WriteString(fmt.Sprintf("\tfmt.Print(\"__SEP_%d__\")\n", i))
		call := strings.Replace(t.Call, problem.Function, "piscine."+problem.Function, 1)
		if problem.IsVoid {
			bridge.WriteString(fmt.Sprintf("\t%s\n", call))
		} else {
			bridge.WriteString(fmt.Sprintf("\tfmt.Println(%s)\n", call))
		}
	}
	bridge.WriteString("}\n")
	return bridge.String()
}

func parseOutput(output string, problem problems.Problem, mode string) Result {
	parts := strings.Split(output, "__SEP_")
	var testResults []TestResult
	allPassed := true
	for i, t := range problem.Tests {
		actual := ""
		prefix := fmt.Sprintf("%d__", i)
		for _, part := range parts {
			if strings.HasPrefix(part, prefix) {
				actual = strings.TrimPrefix(part, prefix)
				break
			}
		}
		status := "Pass"
		if strings.TrimSpace(actual) != strings.TrimSpace(t.Expected) {
			allPassed = false
			status = "Fail"
		}
		testResults = append(testResults, TestResult{Call: t.Call, Expected: t.Expected, Actual: actual, Status: status})
	}
	status := "Accepted"
	if !allPassed {
		status = "Wrong Answer"
	}
	if mode == "run" {
		status = "Run Finished"
	}
	return Result{Status: status, Tests: testResults}
}
