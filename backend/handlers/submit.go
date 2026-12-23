package handlers

import (
	"crypto/rand"
	"encoding/json"
	"errors"
	randv2 "math/rand/v2"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"go-playground/problems"
	"go-playground/runner"
)

const sessionCookie = "checkpoint_session"

var groups = [][2]int{
	{1, 5}, {6, 12}, {13, 21}, {22, 32}, {33, 44},
	{45, 48}, {49, 52}, {53, 56}, {57, 58}, {59, 60},
}

type savedCheckpoint struct {
	ExamID      string       `json:"examId,omitempty"`
	StartedAt   int64        `json:"startedAt,omitempty"`
	CompletedAt int64        `json:"completedAt,omitempty"`
	Attempted   []int        `json:"attempted,omitempty"`
	History     []examRecord `json:"history,omitempty"`
	Path        []int        `json:"path"`
	Index       int          `json:"index"`
	ExpiresAt   int64        `json:"expiresAt,omitempty"`
}

type position struct {
	ExamID    string   `json:"examId,omitempty"`
	Rules     []string `json:"rules"`
	Level     int      `json:"level"`
	ProblemID int      `json:"problemId,omitempty"`
	Completed bool     `json:"completed"`
	ExpiresAt int64    `json:"expiresAt,omitempty"`
	ServerNow int64    `json:"serverNow,omitempty"`
	Expired   bool     `json:"expired,omitempty"`
}

func (s savedCheckpoint) position() position {
	if s.Index == len(s.Path) {
		return position{ExamID: s.ExamID, Level: len(s.Path), Completed: true}
	}
	id := s.Path[s.Index]
	current := position{ExamID: s.ExamID, Level: s.Index + 1, ProblemID: id, ExpiresAt: s.ExpiresAt, Rules: problems.Problems[id].Rules()}
	if s.ExpiresAt != 0 {
		current.ServerNow = time.Now().UnixMilli()
		current.Expired = current.ServerNow >= s.ExpiresAt
	}
	return current
}

type Checkpoint struct {
	dir    string
	mu     sync.Mutex
	active map[string]bool
	run    func(string, problems.Problem, string) runner.Result
}

func NewCheckpoint(dir string) (*Checkpoint, error) {
	if err := os.MkdirAll(dir, 0700); err != nil {
		return nil, err
	}
	return &Checkpoint{dir: dir, active: make(map[string]bool), run: runner.RunGoCode}, nil
}

func guestID(id string) bool {
	return len(id) == 26 && !strings.ContainsFunc(id, func(r rune) bool {
		return !(r >= 'A' && r <= 'Z' || r >= '2' && r <= '7')
	})
}

func (h *Checkpoint) load(id string) (savedCheckpoint, error) {
	var saved savedCheckpoint
	accountID, account := strings.CutPrefix(id, "account-")
	if !guestID(id) && !(account && accountIDPattern.MatchString(accountID)) {
		return saved, os.ErrNotExist
	}
	data, err := os.ReadFile(filepath.Join(h.dir, id+".json"))
	if err != nil {
		return saved, err
	}
	if err := json.Unmarshal(data, &saved); err != nil {
		return saved, err
	}
	if len(saved.Path) != len(groups) || saved.Index < 0 || saved.Index > len(groups) {
		return saved, errors.New("invalid checkpoint")
	}
	for i, id := range saved.Path {
		if id < groups[i][0] || id > groups[i][1] {
			return saved, errors.New("invalid checkpoint path")
		}
	}
	return saved, nil
}

func (h *Checkpoint) save(id string, saved savedCheckpoint) error {
	return h.saveJSON(id+".json", saved)
}

func (h *Checkpoint) saveJSON(filename string, value any) error {
	data, err := json.Marshal(value)
	if err != nil {
		return err
	}
	temp, err := os.CreateTemp(h.dir, ".checkpoint-*")
	if err != nil {
		return err
	}
	defer os.Remove(temp.Name())
	_, writeErr := temp.Write(data)
	if err := errors.Join(writeErr, temp.Close()); err != nil {
		return err
	}
	return os.Rename(temp.Name(), filepath.Join(h.dir, filename))
}

func (h *Checkpoint) Status(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	id, account, ok := checkpointOwner(c)
	if !ok {
		return
	}
	h.mu.Lock()
	defer h.mu.Unlock()

	saved, err := h.load(id)
	if err == nil && c.Request.Method == http.MethodPost {
		current := saved.position()
		if (!current.Expired && !current.Completed) || h.active[id] {
			c.JSON(http.StatusConflict, current)
			return
		}
		var history []examRecord
		if account {
			history = append([]examRecord{saved.exam(time.Now().UnixMilli())}, saved.History...)
		}
		saved = savedCheckpoint{History: history}
		err = os.ErrNotExist
	}
	if errors.Is(err, os.ErrNotExist) {
		if !account {
			id = rand.Text()
		} else {
			saved.ExamID = rand.Text()
		}
		now := time.Now()
		saved.StartedAt = now.UnixMilli()
		saved.ExpiresAt = now.Add(2 * time.Hour).UnixMilli()
		for _, group := range groups {
			saved.Path = append(saved.Path, group[0]+randv2.IntN(group[1]-group[0]+1))
		}
		err = h.save(id, saved)
		if err == nil && !account {
			http.SetCookie(c.Writer, &http.Cookie{
				Name: sessionCookie, Value: id, Path: "/", HttpOnly: true,
				MaxAge: 60 * 60 * 24 * 365, Secure: c.Request.TLS != nil,
				SameSite: http.SameSiteStrictMode,
			})
		}
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"status": "Could not load your checkpoint"})
		return
	}
	c.JSON(http.StatusOK, saved.position())
}

type attempt struct {
	ProblemID int    `json:"problemId"`
	Code      string `json:"code"`
	Mode      string `json:"mode"`
	ExamID    string `json:"examId,omitempty"`
}

func (h *Checkpoint) Submit(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 128<<10)
	var req attempt
	if err := c.ShouldBindJSON(&req); err != nil || (req.Mode != "run" && req.Mode != "submit") {
		c.JSON(http.StatusBadRequest, gin.H{"status": "Invalid submission"})
		return
	}

	id, account, ok := checkpointOwner(c)
	if !ok {
		return
	}
	h.mu.Lock()
	saved, err := h.load(id)
	if err != nil {
		h.mu.Unlock()
		if errors.Is(err, os.ErrNotExist) {
			c.JSON(http.StatusConflict, gin.H{"status": "Reload to resume your checkpoint"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"status": "Could not load your checkpoint"})
		}
		return
	}
	current := saved.position()
	if current.Expired {
		h.mu.Unlock()
		c.JSON(http.StatusConflict, gin.H{"status": "Time expired", "checkpoint": current})
		return
	}
	if current.Completed || req.ProblemID != current.ProblemID || (account && req.ExamID != current.ExamID) {
		h.mu.Unlock()
		c.JSON(http.StatusConflict, gin.H{"status": "Checkpoint changed", "checkpoint": current})
		return
	}
	if h.active[id] {
		h.mu.Unlock()
		c.JSON(http.StatusConflict, gin.H{"status": "A run is already in progress"})
		return
	}
	h.active[id] = true
	h.mu.Unlock()
	defer func() {
		h.mu.Lock()
		delete(h.active, id)
		h.mu.Unlock()
	}()

	result := h.run(req.Code, problems.Problems[current.ProblemID], req.Mode)
	if current = saved.position(); current.Expired {
		c.JSON(http.StatusConflict, gin.H{"status": "Time expired", "checkpoint": current})
		return
	}
	accepted := req.Mode == "submit" && result.Status == "Accepted"
	newAttempt := account && req.Mode == "submit" && gradingVerdict(result.Status) && !slices.Contains(saved.Attempted, req.ProblemID)
	if newAttempt {
		saved.Attempted = append(saved.Attempted, req.ProblemID)
	}
	if accepted {
		saved.Index++
		if account && saved.Index == len(saved.Path) {
			saved.CompletedAt = time.Now().UnixMilli()
		}
	}
	if accepted || newAttempt {
		h.mu.Lock()
		err = h.save(id, saved)
		h.mu.Unlock()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"status": "Could not save your checkpoint. Submit again."})
			return
		}
	}
	if req.Mode == "submit" && result.Status != "Compilation Error" && result.Status != "Restricted Code" {
		result.Output = ""
	}
	c.JSON(http.StatusOK, gin.H{
		"status": result.Status, "output": result.Output,
		"checkpoint": saved.position(),
	})
}

func gradingVerdict(status string) bool {
	switch status {
	case "Accepted", "Wrong Answer", "Compilation Error", "Restricted Code", "Runtime Error",
		"Time Limit Exceeded", "Memory Limit Exceeded", "Output Limit Exceeded":
		return true
	default:
		return false
	}
}
