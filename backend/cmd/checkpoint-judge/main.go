package main

import (
	"context"
	"encoding/json"
	"fmt"
	"os"

	"go-playground/judge"
)

func main() {
	if len(os.Args) < 3 {
		os.Exit(2)
	}
	switch os.Args[1] {
	case "check":
		if len(os.Args) < 4 {
			os.Exit(2)
		}
		path, name := os.Args[2], os.Args[3]
		code, err := os.ReadFile(path)
		if err != nil {
			os.Exit(2)
		}
		var rules []string
		if name != "run" {
			rules = os.Args[4:]
		} else {
			name = "main"
		}
		status, text := judge.CheckSource(path, string(code), name, rules)
		if status == "" {
			return
		}
		fmt.Fprintln(os.Stderr, text)
		if status == "Restricted Code" {
			os.Exit(3)
		}
		os.Exit(1)
	case "run":
		result := judge.Execute(context.Background(), "", os.Args[2], os.Args[3:])
		if err := json.NewEncoder(os.Stdout).Encode(result); err != nil {
			os.Exit(2)
		}
	default:
		os.Exit(2)
	}
}
