package main

import (
	"go-playground/handlers"
	"go-playground/problems"
	"go-playground/runner"
	"log"
	"os"
	"time"

	_ "github.com/01-edu/z01"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func warmupRunner() {
	startedAt := time.Now()

	if mainProblem, ok := problems.Problems[1]; ok {
		runner.RunGoCode("package main\n\nfunc main() {}\n", mainProblem, "run")
		runner.RunGoCode("package main\n\nimport \"github.com/01-edu/z01\"\n\nfunc main() { z01.PrintRune('1') }\n", mainProblem, "submit")
	}

	if funcProblem, ok := problems.Problems[6]; ok {
		runner.RunGoCode("package piscine\n\nfunc CheckNumber(arg string) bool { return false }\n", funcProblem, "submit")
	}

	log.Printf("Runner warm-up completed in %s", time.Since(startedAt))
}

func main() {
	r := gin.Default()

	// Конфигурация CORS (для фронтенда)
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type"}
	r.Use(cors.New(config))

	// Единый обработчик для RUN и SUBMIT
	r.POST("/api/submit", handlers.Submit)
	r.POST("/run", handlers.Submit)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	go warmupRunner()

	r.Run(":" + port)
}
