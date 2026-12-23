package judge

import (
	"fmt"
	"go/ast"
	"go/parser"
	"go/token"
	"go/types"
	"regexp"
	"slices"
	"strconv"
	"strings"
)

var runImports = []string{"github.com/01-edu/z01.PrintRune", "os.*", "fmt.*", "strings.*", "strconv.*", "unicode.*", "time.*", "sort.*", "math.*", "bufio.*", "regexp.*"}

func CheckSource(filename, code, packageName string, rules []string) (status, diagnostic string) {
	positions := token.NewFileSet()
	file, err := parser.ParseFile(positions, filename, code, parser.ParseComments)
	if err != nil {
		return "Compilation Error", err.Error()
	}
	if file.Name.Name != packageName {
		return "Compilation Error", fmt.Sprintf("%s: Task requires package %s", positions.Position(file.Name.Pos()), packageName)
	}

	freeRun := rules == nil
	if freeRun {
		rules = runImports
	}
	builtins := freeRun || slices.Contains(rules, "--allow-builtin")
	allowed := make(map[string]bool)
	var forbiddenLiteral *regexp.Regexp
	for _, rule := range rules {
		if pattern, ok := strings.CutPrefix(rule, "--no-lit="); ok {
			forbiddenLiteral = regexp.MustCompile(pattern)
			continue
		}
		allowed[rule] = true
	}
	reject := func(node ast.Node, format string, args ...any) {
		if diagnostic == "" {
			diagnostic = fmt.Sprintf("%s: %s", positions.Position(node.Pos()), fmt.Sprintf(format, args...))
		}
	}
	for _, group := range file.Comments {
		for _, comment := range group.List {
			if strings.HasPrefix(comment.Text, "//go:") || strings.HasPrefix(comment.Text, "//line ") || strings.HasPrefix(comment.Text, "/*line ") {
				reject(comment, "Compiler directives are not allowed")
			}
		}
	}

	imports := make(map[string]string)
	for _, spec := range file.Imports {
		path, _ := strconv.Unquote(spec.Path.Value)
		if !slices.ContainsFunc(rules, func(rule string) bool { return strings.HasPrefix(rule, path+".") }) {
			reject(spec, "Import of %q is not allowed for this task", path)
			continue
		}
		name := path[strings.LastIndexByte(path, '/')+1:]
		if spec.Name != nil {
			name = spec.Name.Name
			if name == "." || name == "_" {
				reject(spec, "Dot and blank imports are not allowed")
			}
		}
		imports[name] = path
	}

	ast.Inspect(file, func(node ast.Node) bool {
		if diagnostic != "" {
			return false
		}
		switch node := node.(type) {
		case *ast.SelectorExpr:
			name, ok := ast.Unparen(node.X).(*ast.Ident)
			if !ok || name.Obj != nil {
				break
			}
			path := imports[name.Name]
			if path == "" {
				break
			}
			symbol := path + "." + node.Sel.Name
			// Even os.* only grants access to process input and output.
			safeOS := path != "os" || slices.Contains([]string{"Args", "Stdin", "Stdout", "Stderr"}, node.Sel.Name)
			if !safeOS || (!allowed[symbol] && !allowed[path+".*"]) {
				reject(node, "Use of %s is not allowed for this task", symbol)
			}
		case *ast.CallExpr:
			if builtins {
				break
			}
			name, ok := ast.Unparen(node.Fun).(*ast.Ident)
			if !ok || name.Obj != nil || allowed[name.Name] {
				break
			}
			switch types.Universe.Lookup(name.Name).(type) {
			case *types.Builtin, *types.TypeName:
				reject(name, "Use of %s requires permission for this task", name.Name)
			}
		case *ast.BasicLit:
			if forbiddenLiteral != nil && (node.Kind == token.CHAR || node.Kind == token.STRING) {
				value, _ := strconv.Unquote(node.Value)
				if forbiddenLiteral.MatchString(value) {
					reject(node, "This literal is not allowed for this task")
				}
			}
		}
		return true
	})
	if diagnostic != "" {
		return "Restricted Code", diagnostic
	}
	return "", ""
}
