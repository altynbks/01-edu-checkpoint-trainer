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
}

func validateImports(code string) error {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "solution.go", code, parser.ImportsOnly)
	if err != nil {
		return nil
	}

	for _, spec := range f.Imports {
		pkg := strings.Trim(spec.Path.Value, `"`)
		if !allowedImports[pkg] {
			return fmt.Errorf("package not allowed: %s", pkg)
		}
	}
	return nil
}

func RunGoCode(code string, problem problems.Problem, mode string) Result {
	if err := validateImports(code); err != nil {
		return Result{Status: "Security Error", Output: err.Error()}
	}

	dir, err := os.MkdirTemp("", "sandbox-*")
	if err != nil {
		return Result{Status: "System Error", Output: "Could not create sandbox"}
	}
	defer os.RemoveAll(dir)

	exec.Command("go", "mod", "init", "sandbox").Dir = dir
	userFilePath := filepath.Join(dir, "solution.go")
	if err := os.WriteFile(userFilePath, []byte(code), 0644); err != nil {
		return Result{Status: "System Error", Output: "Failed to write solution.go"}
	}

	isProgramTask := problem.Function == "main"
	var testResults []TestResult
	var globalOutput strings.Builder
	allPassed := true

	if isProgramTask {
		exec.Command("go", "mod", "tidy").Dir = dir

		exePath := filepath.Join(dir, "app")
		if _, err := os.Stat("C:\\"); err == nil {
			exePath += ".exe"
		}

		if !compile(dir, exePath) {
			out, _ := exec.Command("go", "build", "-o", exePath, ".").CombinedOutput()
			return Result{Status: "Compilation Error", Output: string(out)}
		}

		for _, t := range problem.Tests {
			args := parseArgs(t.Call)
			out, err := runBinary(exePath, dir, args, 2*time.Second)

			cleanOut := strings.TrimSuffix(out, "\n")
			cleanExp := strings.TrimSuffix(t.Expected, "\n")

			status := "Pass"
			if err != nil {
				cleanOut = "Runtime Error"
				status = "Fail"
				allPassed = false
			} else if cleanOut != cleanExp {
				status = "Fail"
				allPassed = false
			}

			testResults = append(testResults, TestResult{
				Call: t.Call, Expected: cleanExp, Actual: cleanOut, Status: status,
			})
			globalOutput.WriteString(fmt.Sprintf("Args: %v\nOutput:\n%s\n\n", args, cleanOut))
		}
	} else {
		var bridge strings.Builder
		bridge.WriteString("package main\n\nimport \"fmt\"\n")
		if strings.Contains(problem.Tests[0].Call, "z01.") {
			bridge.WriteString("import \"github.com/01-edu/z01\"\n")
		}

		bridge.WriteString("\nfunc main() {\n")
		for i, t := range problem.Tests {
			bridge.WriteString(fmt.Sprintf("\tfmt.Print(\"__SEP_%d__\")\n", i))
			if problem.IsVoid {
				bridge.WriteString(fmt.Sprintf("\t%s\n", t.Call))
			} else {
				bridge.WriteString(fmt.Sprintf("\tfmt.Print(%s)\n", t.Call))
			}
		}
		bridge.WriteString("}\n")

		if err := os.WriteFile(filepath.Join(dir, "main.go"), []byte(bridge.String()), 0644); err != nil {
			return Result{Status: "System Error", Output: "Failed to write bridge"}
		}
		exec.Command("go", "mod", "tidy").Dir = dir

		ctx, cancel := context.WithTimeout(context.Background(), 7*time.Second)
		defer cancel()

		cmd := exec.CommandContext(ctx, "go", "run", ".")
		cmd.Dir = dir
		var outBuf, errBuf bytes.Buffer
		cmd.Stdout = &outBuf
		cmd.Stderr = &errBuf

		if err := cmd.Run(); err != nil {
			return Result{Status: "Error", Output: errBuf.String()}
		}

		fullOutput := outBuf.String()
		parts := strings.Split(fullOutput, "__SEP_")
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
			cleanOut := strings.TrimSpace(actual)
			cleanExp := strings.TrimSpace(t.Expected)

			if cleanOut != cleanExp {
				status = "Fail"
				allPassed = false
			}

			testResults = append(testResults, TestResult{
				Call: t.Call, Expected: cleanExp, Actual: cleanOut, Status: status,
			})
			globalOutput.WriteString(fmt.Sprintf("Call: %s -> %s\n", t.Call, cleanOut))
		}
	}

	finalStatus := "Accepted"
	if !allPassed {
		finalStatus = "Wrong Answer"
	}
	if mode == "run" {
		finalStatus = "Run Finished"
	}

	return Result{
		Status: finalStatus,
		Output: globalOutput.String(),
		Tests:  testResults,
	}
}

func compile(dir, outPath string) bool {
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "go", "build", "-o", outPath, ".")
	cmd.Dir = dir
	return cmd.Run() == nil
}

func runBinary(path, dir string, args []string, timeout time.Duration) (string, error) {
	ctx, cancel := context.WithTimeout(context.Background(), timeout)
	defer cancel()
	cmd := exec.CommandContext(ctx, path, args...)
	cmd.Dir = dir
	var out bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &out
	err := cmd.Run()
	return out.String(), err
}

func parseArgs(input string) []string {
	return strings.Fields(input)
}
