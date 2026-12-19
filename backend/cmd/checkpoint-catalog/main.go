package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"maps"
	"slices"

	"go-playground/problems"
)

func main() {
	var row bytes.Buffer
	encoder := json.NewEncoder(&row)
	encoder.SetEscapeHTML(false)
	fmt.Println("[")
	for index, id := range slices.Sorted(maps.Keys(problems.Problems)) {
		if index > 0 {
			fmt.Println(",")
		}
		row.Reset()
		if err := encoder.Encode(problems.Problems[id]); err != nil {
			log.Fatal(err)
		}
		fmt.Printf("  %s", bytes.TrimSpace(row.Bytes()))
	}
	fmt.Println("\n]")
}
