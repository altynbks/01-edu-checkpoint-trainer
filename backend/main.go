package main

import (
	"go-playground/handlers"
	"go-playground/problems"
	"go-playground/runner"
	"log"
	"net"
	"net/http"
	"os"
	"time"

	_ "github.com/01-edu/z01"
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
	dataDir := os.Getenv("CHECKPOINT_DATA_DIR")
	if dataDir == "" {
		dataDir = ".checkpoint-data"
	}
	checkpoint, err := handlers.NewCheckpoint(dataDir)
	if err != nil {
		log.Fatal(err)
	}

	r := gin.Default()
	r.GET("/api/checkpoint", checkpoint.Status)
	r.GET("/api/profile", checkpoint.Profile)
	r.GET("/api/leaderboard", checkpoint.Leaderboard)
	r.PUT("/api/leaderboard", checkpoint.Leaderboard)
	r.DELETE("/api/leaderboard", checkpoint.Leaderboard)
	r.POST("/api/checkpoint", checkpoint.Status)
	r.POST("/run", checkpoint.Submit)
	r.POST("/api/submit", checkpoint.Submit)

	webDir := os.Getenv("CHECKPOINT_WEB_DIR")
	if webDir == "" {
		webDir = "../frontend/build"
	}
	files := http.FileServer(http.Dir(webDir))
	r.NoRoute(func(c *gin.Context) {
		if c.Request.Method == http.MethodGet || c.Request.Method == http.MethodHead {
			files.ServeHTTP(c.Writer, c.Request)
		}
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	host := os.Getenv("CHECKPOINT_HOST")
	if host == "" {
		host = "127.0.0.1"
	}
	go warmupRunner()
	log.Fatal(r.Run(net.JoinHostPort(host, port)))
}
