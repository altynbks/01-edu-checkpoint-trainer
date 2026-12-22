package judge

import (
	"bytes"
	"context"
	"errors"
	"os/exec"
	"regexp"
	"sync"
	"time"
)

const (
	TimeLimit   = 3 * time.Second
	MemoryLimit = 128 * 1024 * 1024
	OutputLimit = 16 * 1024
)

type Execution struct {
	Status string
	Stdout []byte
	Stderr []byte
}

type outputBudget struct {
	mu       sync.Mutex
	left     int
	exceeded bool
	cancel   context.CancelFunc
}

type stream struct {
	buf    bytes.Buffer
	budget *outputBudget
}

func (s *stream) Write(p []byte) (int, error) {
	s.budget.mu.Lock()
	defer s.budget.mu.Unlock()
	if len(p) > s.budget.left {
		s.budget.exceeded = true
		s.budget.cancel()
		return 0, errors.New("output limit exceeded")
	}
	s.budget.left -= len(p)
	return s.buf.Write(p)
}

var outOfMemory = regexp.MustCompile(`(?m)^fatal error: (runtime: )?(out of memory|cannot allocate memory|failed to reserve page summary memory)`)

func Execute(parent context.Context, dir, binary string, args []string) Execution {
	ctx, cancel := context.WithCancel(parent)
	defer cancel()
	budget := outputBudget{left: OutputLimit, cancel: cancel}
	stdout, stderr := stream{budget: &budget}, stream{budget: &budget}
	cmd := limitedCommand(ctx, binary, args)
	cmd.Dir = dir
	cmd.Env = []string{"GOMAXPROCS=2", "GOTRACEBACK=none"}
	cmd.Stdout, cmd.Stderr = &stdout, &stderr
	cmd.WaitDelay = 200 * time.Millisecond

	var timer *time.Timer
	err := runLimited(cmd, func() { timer = time.AfterFunc(TimeLimit, cancel) })
	if timer != nil {
		timer.Stop()
	}
	result := Execution{Stdout: stdout.buf.Bytes(), Stderr: stderr.buf.Bytes()}
	var exit *exec.ExitError
	switch {
	case budget.exceeded:
		result.Status = "Output Limit Exceeded"
	case memoryExceeded(cmd, result.Stderr) || errors.As(err, &exit) && outOfMemory.Match(result.Stderr):
		result.Status = "Memory Limit Exceeded"
	case ctx.Err() != nil:
		result.Status = "Time Limit Exceeded"
	case errors.As(err, &exit):
		result.Status = "Runtime Error"
	case err != nil:
		result.Status = "Go runner unavailable"
	}
	return result
}
