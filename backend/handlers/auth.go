package handlers

import (
	"encoding/json"
	"net/http"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

var accountIDPattern = regexp.MustCompile(`^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$`)
var authClient = &http.Client{
	Timeout:       5 * time.Second,
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}

func checkpointOwner(c *gin.Context) (id string, account, ok bool) {
	authorization := c.GetHeader("Authorization")
	if authorization == "" {
		id, _ = c.Cookie(sessionCookie)
		// A guest cookie can only address the guest namespace.
		if !guestID(id) {
			id = ""
		}
		return id, false, true
	}

	token, bearer := strings.CutPrefix(authorization, "Bearer ")
	if !bearer || token == "" || strings.ContainsAny(token, " \t") {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "Sign in again to continue"})
		return "", false, false
	}
	url := strings.TrimRight(os.Getenv("SUPABASE_URL"), "/")
	key := os.Getenv("SUPABASE_PUBLISHABLE_KEY")
	if url != "" && key != "" {
		request, err := http.NewRequestWithContext(c.Request.Context(), http.MethodGet, url+"/auth/v1/user", nil)
		if err == nil {
			request.Header.Set("apikey", key)
			request.Header.Set("Authorization", "Bearer "+token)
			response, err := authClient.Do(request)
			if err == nil {
				defer response.Body.Close()
				if response.StatusCode == http.StatusUnauthorized || response.StatusCode == http.StatusForbidden {
					c.JSON(http.StatusUnauthorized, gin.H{"status": "Sign in again to continue"})
					return "", false, false
				}
				var user struct {
					ID string `json:"id"`
				}
				if response.StatusCode == http.StatusOK && json.NewDecoder(response.Body).Decode(&user) == nil && accountIDPattern.MatchString(user.ID) {
					return "account-" + user.ID, true, true
				}
			}
		}
	}
	c.JSON(http.StatusServiceUnavailable, gin.H{"status": "Sign-in verification is temporarily unavailable"})
	return "", false, false
}
