package handlers

import (
	"errors"
	"net/http"
	"os"
	"slices"
	"sort"
	"time"

	"github.com/gin-gonic/gin"
	"go-playground/problems"
)

type examRecord struct {
	ID         string `json:"id"`
	StartedAt  int64  `json:"startedAt"`
	FinishedAt int64  `json:"finishedAt,omitempty"`
	Level      int    `json:"level"`
	Status     string `json:"status"`
	Solved     []int  `json:"solved"`
	Attempted  []int  `json:"attempted"`
}

func (s savedCheckpoint) exam(now int64) examRecord {
	record := examRecord{
		ID: s.ExamID, StartedAt: s.StartedAt, Level: min(s.Index+1, len(s.Path)),
		Status: "in-progress", Solved: s.Path[:s.Index], Attempted: s.Attempted,
	}
	if s.Index == len(s.Path) {
		record.Status, record.FinishedAt = "completed", s.CompletedAt
	} else if s.ExpiresAt != 0 && now >= s.ExpiresAt {
		record.Status, record.FinishedAt = "expired", s.ExpiresAt
	}
	return record
}

type scores struct {
	Solved    int `json:"solved"`
	Attempted int `json:"attempted"`
}

type examScore struct {
	ID         string `json:"id"`
	StartedAt  int64  `json:"startedAt"`
	FinishedAt int64  `json:"finishedAt,omitempty"`
	Level      int    `json:"level"`
	Status     string `json:"status"`
	scores
}

type topicScore struct {
	Name string `json:"name"`
	scores
}

type profile struct {
	BestLevel int `json:"bestLevel"`
	scores
	History []examScore  `json:"history"`
	Topics  []topicScore `json:"topics"`
}

func summarizeExams(records []examRecord) profile {
	result := profile{History: []examScore{}, Topics: []topicScore{}}
	topics := map[string]scores{}
	for _, exam := range records {
		count := scores{}
		for _, id := range exam.Attempted {
			name := problems.Topic(id)
			topic := topics[name]
			topic.Attempted++
			count.Attempted++
			if slices.Contains(exam.Solved, id) {
				topic.Solved++
				count.Solved++
			}
			topics[name] = topic
		}
		result.Solved += count.Solved
		result.Attempted += count.Attempted
		result.BestLevel = max(result.BestLevel, exam.Level)
		result.History = append(result.History, examScore{exam.ID, exam.StartedAt, exam.FinishedAt, exam.Level, exam.Status, count})
	}
	for name, count := range topics {
		result.Topics = append(result.Topics, topicScore{name, count})
	}
	sort.Slice(result.Topics, func(i, j int) bool { return result.Topics[i].Name < result.Topics[j].Name })
	return result
}

func (h *Checkpoint) Profile(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	id, account, ok := checkpointOwner(c)
	if !ok {
		return
	}
	if !account {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "Sign in to view your profile"})
		return
	}
	h.mu.Lock()
	saved, err := h.load(id)
	h.mu.Unlock()
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		c.JSON(http.StatusInternalServerError, gin.H{"status": "Could not load your profile"})
		return
	}
	var records []examRecord
	if err == nil {
		records = append(records, saved.exam(time.Now().UnixMilli()))
		records = append(records, saved.History...)
	}
	c.JSON(http.StatusOK, summarizeExams(records))
}
