package main

import (
	"go-playground/handlers"
	"os"

	_ "github.com/01-edu/z01"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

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

	r.Run(":" + port)
}
