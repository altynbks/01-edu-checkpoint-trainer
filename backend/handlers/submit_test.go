package handlers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"

	"github.com/gin-gonic/gin"
	"go-playground/problems"
	"go-playground/runner"
)

func TestCheckpointProgression(t *testing.T) {
	gin.SetMode(gin.TestMode)
	dir := t.TempDir()
	handler, err := NewCheckpoint(dir)
	if err != nil {
		t.Fatal(err)
	}
	calls := 0
	handler.run = func(code string, _ problems.Problem, _ string) runner.Result {
		calls++
		return runner.Result{Status: code, Output: "test diagnostics"}
	}
	routes := gin.New()
	routes.GET("/api/checkpoint", handler.Status)
	routes.POST("/run", handler.Submit)
	routes.POST("/api/submit", handler.Submit)

	request := func(method, path string, cookie *http.Cookie, body attempt) *httptest.ResponseRecorder {
		t.Helper()
		payload, err := json.Marshal(body)
		if err != nil {
			t.Fatal(err)
		}
		r := httptest.NewRequest(method, path, bytes.NewReader(payload))
		r.Header.Set("Content-Type", "application/json")
		if cookie != nil {
			r.AddCookie(cookie)
		}
		w := httptest.NewRecorder()
		routes.ServeHTTP(w, r)
		return w
	}

	initial := request(http.MethodGet, "/api/checkpoint", nil, attempt{})
	var first position
	if err := json.Unmarshal(initial.Body.Bytes(), &first); err != nil {
		t.Fatal(err)
	}
	if first.Level != 1 || first.ProblemID < 1 || first.ProblemID > 5 || first.Completed ||
		first.Expired || first.ExpiresAt <= first.ServerNow {
		t.Fatalf("invalid starting position: %+v", first)
	}
	cookie := initial.Result().Cookies()[0]

	for _, path := range []string{"/run", "/api/submit"} {
		w := request(http.MethodPost, path, cookie, attempt{ProblemID: 6, Mode: "submit", Code: "Accepted"})
		if w.Code != http.StatusConflict || calls != 0 {
			t.Fatalf("%s executed a later task: %d %s", path, w.Code, w.Body.String())
		}
	}

	for _, scenario := range []struct{ mode, verdict string }{
		{"run", "Accepted"}, {"submit", "Wrong Answer"}, {"submit", "Compilation Error"},
	} {
		w := request(http.MethodPost, "/run", cookie, attempt{ProblemID: first.ProblemID, Code: scenario.verdict, Mode: scenario.mode})
		var response struct {
			Checkpoint position
			Tests      json.RawMessage
			Output     string
		}
		if err := json.Unmarshal(w.Body.Bytes(), &response); err != nil {
			t.Fatal(err)
		}
		// The response reports the current server time even when progress stays the same.
		response.Checkpoint.ServerNow = first.ServerNow
		if w.Code != http.StatusOK || !reflect.DeepEqual(response.Checkpoint, first) || response.Tests != nil {
			t.Fatalf("attempt changed progress or exposed tests: %s", w.Body.String())
		}
		if scenario.verdict == "Wrong Answer" && response.Output != "" {
			t.Fatalf("response exposed output from a hidden case: %s", w.Body.String())
		}
	}

	saved, err := handler.load(cookie.Value)
	if err != nil {
		t.Fatal(err)
	}
	for i, id := range saved.Path {
		w := request(http.MethodPost, "/run", cookie, attempt{ProblemID: id, Code: "Accepted", Mode: "submit"})
		if w.Code != http.StatusOK {
			t.Fatalf("level %d: %s", i+1, w.Body.String())
		}
		duplicate := request(http.MethodPost, "/run", cookie, attempt{ProblemID: id, Code: "Accepted", Mode: "submit"})
		if duplicate.Code != http.StatusConflict {
			t.Fatalf("level %d accepted a stale submission: %s", i+1, duplicate.Body.String())
		}
	}

	restarted, err := NewCheckpoint(dir)
	if err != nil {
		t.Fatal(err)
	}
	finished, err := restarted.load(cookie.Value)
	if err != nil || !finished.position().Completed || finished.Index != len(groups) {
		t.Fatalf("completion was not persisted: %+v %v", finished, err)
	}
}

func TestCheckpointRejectsConcurrentSubmission(t *testing.T) {
	gin.SetMode(gin.TestMode)
	handler, err := NewCheckpoint(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	started := make(chan struct{})
	release := make(chan struct{})
	handler.run = func(string, problems.Problem, string) runner.Result {
		close(started)
		<-release
		return runner.Result{Status: "Accepted"}
	}
	routes := gin.New()
	routes.GET("/api/checkpoint", handler.Status)
	routes.POST("/run", handler.Submit)
	initial := httptest.NewRecorder()
	routes.ServeHTTP(initial, httptest.NewRequest(http.MethodGet, "/api/checkpoint", nil))
	cookie := initial.Result().Cookies()[0]
	var first position
	if err := json.Unmarshal(initial.Body.Bytes(), &first); err != nil {
		t.Fatal(err)
	}

	submit := func() *httptest.ResponseRecorder {
		raw, _ := json.Marshal(attempt{ProblemID: first.ProblemID, Mode: "submit"})
		req := httptest.NewRequest(http.MethodPost, "/run", bytes.NewReader(raw))
		req.Header.Set("Content-Type", "application/json")
		req.AddCookie(cookie)
		w := httptest.NewRecorder()
		routes.ServeHTTP(w, req)
		return w
	}
	done := make(chan *httptest.ResponseRecorder, 1)
	go func() { done <- submit() }()
	<-started
	second := submit()
	close(release)
	if second.Code != http.StatusConflict || (<-done).Code != http.StatusOK {
		t.Fatal("concurrent submissions were not serialized")
	}
	saved, err := handler.load(cookie.Value)
	if err != nil || saved.Index != 1 {
		t.Fatalf("expected one advancement: %+v %v", saved, err)
	}
}
