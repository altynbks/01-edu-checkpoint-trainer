package judge

import "testing"

func TestCheckSource(t *testing.T) {
	for _, tc := range []struct {
		name, code string
		rules      []string
		want       string
	}{
		{"restricted import", "import `fmt`\nfunc f() { fmt.Print(1) }", []string{}, "Restricted Code"},
		{"restricted alias", "import text \"strings\"\nvar f = text.TrimSpace", []string{"strings.Split"}, "Restricted Code"},
		{"allowed alias", "import text \"strings\"\nvar f = text.Split", []string{"strings.Split"}, ""},
		{"allowed named builtin", "func f(a string) int { return len(a) }", []string{"len"}, ""},
		{"parenthesized builtin", "func f(a string) int { return (len)(a) }", []string{}, "Restricted Code"},
		{"builtin conversion", "func f(a byte) rune { return rune(a) }", []string{}, "Restricted Code"},
		{"allow builtin", "func f(a string) int { return len(a) + int(a[0]) }", []string{"--allow-builtin"}, ""},
		{"shadowed builtin", "func len(s string) int { return 1 }; func f() int { return len(\"\") }", []string{}, ""},
		{"shadowed package name", "import s \"strings\"; var f = s.Split; func g(s struct{ TrimSpace int }) int { return s.TrimSpace }", []string{"strings.Split"}, ""},
		{"process escape API", "import o \"os\"; var f = o.StartProcess", []string{"os.*"}, "Restricted Code"},
		{"dot import", "import . \"strings\"; var f = Split", []string{"strings.Split"}, "Restricted Code"},
		{"compiler directive", "//go:linkname f runtime.someFunction\nfunc f()", []string{}, "Restricted Code"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			status, output := CheckSource("solution.go", "package piscine\n"+tc.code, "piscine", tc.rules)
			if status != tc.want {
				t.Fatalf("got %q (%s), want %q", status, output, tc.want)
			}
		})
	}
}
