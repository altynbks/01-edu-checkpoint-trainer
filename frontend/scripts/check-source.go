package main

import (
	"fmt"
	"go/parser"
	"go/token"
	"os"
	"slices"
	"strconv"
)

func main() {
	if len(os.Args) != 3 {
		os.Exit(2)
	}
	file, err := parser.ParseFile(token.NewFileSet(), os.Args[1], nil, parser.ImportsOnly)
	if err != nil {
		fail(err.Error())
	}
	if name := os.Args[2]; name != "" && file.Name.Name != name {
		fail("Task requires package " + name)
	}
	allowed := []string{"github.com/01-edu/z01", "os", "fmt", "strings", "strconv", "unicode", "time", "sort", "math", "bufio", "regexp"}
	for _, entry := range file.Imports {
		path, err := strconv.Unquote(entry.Path.Value)
		if err != nil || !slices.Contains(allowed, path) {
			fail("Import of " + entry.Path.Value + " is not allowed")
		}
	}
}

func fail(message string) {
	fmt.Fprintln(os.Stderr, message)
	os.Exit(1)
}
