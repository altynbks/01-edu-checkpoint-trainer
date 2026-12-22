package judge

import (
	"bytes"
	"context"
	"os/exec"
	"strconv"
	"syscall"
)

func limitedCommand(ctx context.Context, binary string, args []string) *exec.Cmd {
	// Linux applies RLIMIT_DATA to the writable anonymous mappings used by Go.
	return exec.CommandContext(ctx, "/bin/sh", append([]string{"-c",
		`ulimit -d "$1" || exit 125; shift; exec "$@"`, "checkpoint-limit",
		strconv.Itoa(MemoryLimit / 1024), binary}, args...)...)
}

func runLimited(cmd *exec.Cmd, started func()) error {
	if err := cmd.Start(); err != nil {
		return err
	}
	started()
	return cmd.Wait()
}

func memoryExceeded(cmd *exec.Cmd, stderr []byte) bool {
	if cmd.ProcessState == nil {
		return false
	}
	usage, ok := cmd.ProcessState.SysUsage().(*syscall.Rusage)
	if ok && usage.Maxrss > MemoryLimit/1024 {
		return true
	}
	// The Green Tea collector can fault in a GC worker when Linux denies
	// its queue mapping under RLIMIT_DATA.
	return !cmd.ProcessState.Success() &&
		bytes.HasPrefix(stderr, []byte("SIGSEGV:")) &&
		bytes.Contains(stderr, []byte("runtime.(*spanQueue).tryDrain"))
}
