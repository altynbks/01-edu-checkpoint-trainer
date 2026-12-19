package handlers

import (
	"crypto/rand"
	"encoding/json"
	"errors"
	randv2 "math/rand/v2"
	"net/http"
	"os"
	"path/filepath"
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
	Path      []int `json:"path"`
	Index     int   `json:"index"`
	ExpiresAt int64 `json:"expiresAt,omitempty"`
}

type position struct {
	Level     int   `json:"level"`
	ProblemID int   `json:"problemId,omitempty"`
	Completed bool  `json:"completed"`
	ExpiresAt int64 `json:"expiresAt,omitempty"`
	ServerNow int64 `json:"serverNow,omitempty"`
	Expired   bool  `json:"expired,omitempty"`
}

func (s savedCheckpoint) position() position {
	if s.Index == len(s.Path) {
		return position{Level: len(s.Path), Completed: true}
	}
	current := position{Level: s.Index + 1, ProblemID: s.Path[s.Index], ExpiresAt: s.ExpiresAt}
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

func (h *Checkpoint) load(id string) (savedCheckpoint, error) {
	var saved savedCheckpoint
	if len(id) != 26 || strings.ContainsFunc(id, func(r rune) bool {
		return !(r >= 'A' && r <= 'Z' || r >= '2' && r <= '7')
	}) {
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
	data, err := json.Marshal(saved)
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
	return os.Rename(temp.Name(), filepath.Join(h.dir, id+".json"))
}

func (h *Checkpoint) Status(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	h.mu.Lock()
	defer h.mu.Unlock()

	id, _ := c.Cookie(sessionCookie)
	saved, err := h.load(id)
	if err == nil && c.Request.Method == http.MethodPost {
		current := saved.position()
		if !current.Expired && !current.Completed {
			c.JSON(http.StatusConflict, current)
			return
		}
		saved = savedCheckpoint{}
		err = os.ErrNotExist
	}
	if errors.Is(err, os.ErrNotExist) {
		id = rand.Text()
		saved.ExpiresAt = time.Now().Add(2 * time.Hour).UnixMilli()
		for _, group := range groups {
			saved.Path = append(saved.Path, group[0]+randv2.IntN(group[1]-group[0]+1))
		}
		err = h.save(id, saved)
		if err == nil {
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
}

func (h *Checkpoint) Submit(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 128<<10)
	var req attempt
	if err := c.ShouldBindJSON(&req); err != nil || (req.Mode != "run" && req.Mode != "submit") {
		c.JSON(http.StatusBadRequest, gin.H{"status": "Invalid submission"})
		return
	}

	id, _ := c.Cookie(sessionCookie)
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
	if current.Completed || req.ProblemID != current.ProblemID {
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
	if req.Mode == "submit" && result.Status == "Accepted" {
		saved.Index++
		h.mu.Lock()
		err = h.save(id, saved)
		h.mu.Unlock()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"status": "Could not save your checkpoint. Submit again."})
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{
		"status": result.Status, "output": result.Output,
		"checkpoint": saved.position(),
	})
}
