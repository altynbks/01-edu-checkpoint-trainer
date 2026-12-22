//go:build windows || linux

package runner

import (
	"testing"

	"go-playground/problems"
)

func TestRunGoCode(t *testing.T) {
	for _, tc := range []struct {
		name               string
		id                 int
		mode, source, want string
	}{
		{"valid submission", 1, "submit", "package main; import \"github.com/01-edu/z01\"; func main() { z01.PrintRune('1') }", "Accepted"},
		{"extra newline", 1, "submit", "package main; import \"github.com/01-edu/z01\"; func main() { z01.PrintRune('1'); z01.PrintRune('\\n') }", "Wrong Answer"},
		{"wrong function signature", 6, "submit", "package piscine; func CheckNumber() bool { return false }", "Compilation Error"},
		{"private case rejects hardcoded result", 6, "submit", "package piscine; func CheckNumber(s string) bool { return s != \"Hello\" && s != \" \" }", "Wrong Answer"},
		{"function return", 6, "submit", "package piscine; func CheckNumber(s string) bool { for _, c := range s { if c >= '0' && c <= '9' { return true } }; return false }", "Accepted"},
		{"infinite loop", 1, "submit", "package main; func main() { for {} }", "Time Limit Exceeded"},
		{"memory cap", 1, "run", "package main; var data []byte; func main() { data = make([]byte, 256<<20); for i := 0; i < len(data); i += 4096 { data[i] = 1 } }", "Memory Limit Exceeded"},
		{"output cap", 1, "run", "package main; import \"fmt\"; func main() { for { fmt.Println(\"0123456789\") } }", "Output Limit Exceeded"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			result := RunGoCode(tc.source, problems.Problems[tc.id], tc.mode)
			if result.Status != tc.want {
				t.Fatalf("got %q (%s), want %q", result.Status, result.Output, tc.want)
			}
			if tc.mode == "submit" && tc.want == "Wrong Answer" && result.Output != "" {
				t.Fatalf("Submit disclosed a test result: %q", result.Output)
			}
		})
	}
}
