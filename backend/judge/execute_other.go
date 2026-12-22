//go:build !linux && !windows

package judge

import (
	"context"
	"errors"
	"os/exec"
)

func limitedCommand(ctx context.Context, binary string, args []string) *exec.Cmd {
	return exec.CommandContext(ctx, binary, args...)
}

func runLimited(*exec.Cmd, func()) error {
	return errors.New("resource limits are unavailable on this platform")
}

func memoryExceeded(*exec.Cmd, []byte) bool { return false }
