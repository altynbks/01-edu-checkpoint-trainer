package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"

	"github.com/gin-gonic/gin"
)

const leaderboardFile = "leaderboard.json"
const leaderboardLimit = 50

var nicknamePattern = regexp.MustCompile("^[\\p{L}\\p{N}_-]{3,20}$")

type leaderboardEntry struct {
	Nickname string `json:"nickname"`
	Solved   int    `json:"solved"`
	Rank     int    `json:"rank"`
}

func (h *Checkpoint) leaderboardNames() (map[string]string, error) {
	names := map[string]string{}
	data, err := os.ReadFile(filepath.Join(h.dir, leaderboardFile))
	if errors.Is(err, os.ErrNotExist) {
		return names, nil
	}
	if err != nil {
		return nil, err
	}
	return names, json.Unmarshal(data, &names)
}

func (h *Checkpoint) leaderboardRows(names map[string]string) ([]leaderboardEntry, error) {
	rows := []leaderboardEntry{}
	for id, nickname := range names {
		saved, err := h.load(id)
		if errors.Is(err, os.ErrNotExist) {
			continue
		}
		if err != nil {
			return nil, err
		}
		best := saved.Index
		for _, exam := range saved.History {
			best = max(best, len(exam.Solved))
		}
		if best > 0 {
			rows = append(rows, leaderboardEntry{Nickname: nickname, Solved: best})
		}
	}

	sort.Slice(rows, func(i, j int) bool {
		if rows[i].Solved == rows[j].Solved {
			return rows[i].Nickname < rows[j].Nickname
		}
		return rows[i].Solved > rows[j].Solved
	})
	rows = rows[:min(len(rows), leaderboardLimit)]
	rank := 0
	for i := range rows {
		if i == 0 || rows[i].Solved != rows[i-1].Solved {
			rank = i + 1
		}
		rows[i].Rank = rank
	}
	return rows, nil
}

func (h *Checkpoint) Leaderboard(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	unavailable := gin.H{"status": "The leaderboard is temporarily unavailable."}
	method := c.Request.Method
	if method == http.MethodGet && !c.Request.URL.Query().Has("settings") {
		h.mu.Lock()
		names, err := h.leaderboardNames()
		var rows []leaderboardEntry
		if err == nil {
			rows, err = h.leaderboardRows(names)
		}
		h.mu.Unlock()
		if err != nil {
			c.JSON(http.StatusInternalServerError, unavailable)
			return
		}
		c.JSON(http.StatusOK, gin.H{"entries": rows})
		return
	}

	id, account, ok := checkpointOwner(c)
	if !ok {
		return
	}
	if !account {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "Sign in to manage leaderboard participation"})
		return
	}
	var nickname string
	if method == http.MethodPut {
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 1024)
		var input struct{ Nickname string }
		decoder := json.NewDecoder(c.Request.Body)
		err := decoder.Decode(&input)
		nickname = strings.TrimSpace(input.Nickname)
		if err != nil || !nicknamePattern.MatchString(nickname) {
			c.JSON(http.StatusBadRequest, gin.H{"status": "Use 3–20 letters, numbers, hyphens or underscores."})
			return
		}
	}

	h.mu.Lock()
	defer h.mu.Unlock()
	names, err := h.leaderboardNames()
	if err != nil {
		c.JSON(http.StatusInternalServerError, unavailable)
		return
	}
	switch method {
	case http.MethodPut:
		for owner, name := range names {
			if owner != id && strings.EqualFold(nickname, name) {
				c.JSON(http.StatusConflict, gin.H{"status": "This nickname is already taken."})
				return
			}
		}
		names[id] = nickname
	case http.MethodDelete:
		delete(names, id)
	}
	if method != http.MethodGet && h.saveJSON(leaderboardFile, names) != nil {
		c.JSON(http.StatusInternalServerError, unavailable)
		return
	}
	var current any
	if name, exists := names[id]; exists {
		current = name
	}
	c.JSON(http.StatusOK, gin.H{"nickname": current})
}
