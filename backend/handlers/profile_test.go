package handlers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"go-playground/problems"
	"go-playground/runner"
)

func TestAccountProfile(t *testing.T) {
	gin.SetMode(gin.TestMode)
	const userID = "a1234567-1234-1234-1234-123456789abc"
	auth := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/auth/v1/user" || r.Header.Get("apikey") != "fixture" || r.Header.Get("Authorization") != "Bearer user" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		_ = json.NewEncoder(w).Encode(map[string]string{"id": userID})
	}))
	defer auth.Close()
	t.Setenv("SUPABASE_URL", auth.URL)
	t.Setenv("SUPABASE_PUBLISHABLE_KEY", "fixture")

	handler, err := NewCheckpoint(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	handler.run = func(code string, _ problems.Problem, _ string) runner.Result {
		return runner.Result{Status: code}
	}
	routes := gin.New()
	routes.GET("/api/profile", handler.Profile)
	routes.GET("/api/checkpoint", handler.Status)
	routes.POST("/api/checkpoint", handler.Status)
	routes.POST("/run", handler.Submit)

	request := func(method, path, token string, cookie *http.Cookie, body any, out any) *httptest.ResponseRecorder {
		t.Helper()
		data, _ := json.Marshal(body)
		req := httptest.NewRequest(method, path, bytes.NewReader(data))
		req.Header.Set("Content-Type", "application/json")
		if token != "" {
			req.Header.Set("Authorization", "Bearer "+token)
		}
		if cookie != nil {
			req.AddCookie(cookie)
		}
		w := httptest.NewRecorder()
		routes.ServeHTTP(w, req)
		if out != nil && json.Unmarshal(w.Body.Bytes(), out) != nil {
			t.Fatalf("%s returned %d %s", path, w.Code, w.Body)
		}
		return w
	}
	if got := request("GET", "/api/profile", "invalid", nil, nil, nil).Code; got != 401 {
		t.Fatalf("invalid token: %d", got)
	}
	guest := request("GET", "/api/checkpoint", "", nil, nil, nil).Result().Cookies()[0]
	var first position
	request("GET", "/api/checkpoint", "user", guest, nil, &first)
	if first.ExamID == "" || first.Level != 1 {
		t.Fatalf("invalid account exam: %+v", first)
	}
	submit := func(id string, mode, verdict string) *httptest.ResponseRecorder {
		return request("POST", "/run", "user", guest, attempt{ProblemID: first.ProblemID, Code: verdict, Mode: mode, ExamID: id}, nil)
	}
	if got := submit("stale", "submit", "Accepted").Code; got != 409 {
		t.Fatalf("stale exam: %d", got)
	}
	for _, run := range [][2]string{{"run", "Accepted"}, {"submit", "Wrong Answer"}, {"submit", "Wrong Answer"}, {"submit", "Accepted"}} {
		if result := submit(first.ExamID, run[0], run[1]); result.Code != 200 {
			t.Fatalf("unexpected result: %d %s", result.Code, result.Body)
		}
	}
	var stats profile
	request("GET", "/api/profile", "user", nil, nil, &stats)
	if stats.Attempted != 1 || stats.Solved != 1 || stats.BestLevel != 2 || len(stats.Topics) != 1 {
		t.Fatalf("invalid statistics: %+v", stats)
	}
	var guestPosition position
	request("GET", "/api/checkpoint", "", guest, nil, &guestPosition)
	if guestPosition.Level != 1 || guestPosition.ExamID != "" {
		t.Fatalf("account submission changed guest progress: %+v", guestPosition)
	}
	id := "account-" + userID
	old, err := handler.load(id)
	if err != nil {
		t.Fatal(err)
	}
	old.ExpiresAt = time.Now().Add(-time.Second).UnixMilli()
	if err := handler.save(id, old); err != nil {
		t.Fatal(err)
	}
	request("POST", "/api/checkpoint", "user", nil, nil, nil)
	request("GET", "/api/profile", "user", nil, nil, &stats)
	if len(stats.History) != 2 || stats.History[1].Status != "expired" || stats.History[1].Solved != 1 {
		t.Fatalf("missing archived exam: %+v", stats.History)
	}
}
