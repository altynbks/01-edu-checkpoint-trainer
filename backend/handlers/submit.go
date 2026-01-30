package handlers

import (
	"go-playground/problems"
	"go-playground/runner"
	"net/http"

	"github.com/gin-gonic/gin"
)

type SubmitRequest struct {
	ProblemID int    `json:"problemId"`
	Code      string `json:"code"`
	Mode      string `json:"mode"`
}

func Submit(c *gin.Context) {
	var req SubmitRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "Error", "output": "Invalid request format"})
		return
	}

	problem, ok := problems.Problems[req.ProblemID]
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"status": "Error", "output": "Problem not found"})
		return
	}

	result := runner.RunGoCode(req.Code, problem, req.Mode)

	c.JSON(http.StatusOK, result)
}
