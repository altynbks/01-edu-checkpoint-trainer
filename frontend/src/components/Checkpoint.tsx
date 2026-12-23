import { Button } from "./affectui/button-clean";
import { useEffect, useRef, useState } from "react";
import Editor, { AttemptResult, CodeEditor, Position } from "./Editor";
import ResultBox from "./ResultBox";
import TaskCard from "./TaskDescription";
import { ExamClock, LevelProgress, TrainerHeader } from "./TrainerHeader";
import { problems } from "../data/problems";
import "./Checkpoint.css";

type ExamPosition = Position & { clientDeadline?: number };
const panelWidthKey = "checkpoint.problemPanelWidth";

function withDeadline(position: Position): ExamPosition {
  if (!position.expiresAt || !position.serverNow) return position;
  return { ...position, clientDeadline: performance.now() + position.expiresAt - position.serverNow };
}

export default function Checkpoint({ token, navigation }: { token?: string; navigation?: React.ReactNode }) {
  const [position, setPosition] = useState<ExamPosition>();
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<AttemptResult>();
  const [next, setNext] = useState<ExamPosition>();
  const [restarting, setRestarting] = useState(false);
  const [problemWidth, setProblemWidth] = useState(() => {
    try {
      const stored = Number(localStorage.getItem(panelWidthKey));
      if (Number.isInteger(stored) && stored >= 30 && stored <= 70) return stored;
    } catch {
      // Use the default layout when browser storage is unavailable.
    }
    return 50;
  });
  const [, updateClock] = useState(0);
  const statusRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<CodeEditor>(null);
  const deadline = position?.clientDeadline;
  const seconds = deadline === undefined ? undefined : Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
  const expired = !next && (position?.expired || seconds === 0);

  useEffect(() => {
    if (deadline === undefined || expired) return;
    const timer = window.setInterval(() => updateClock((value) => value + 1), 250);
    return () => window.clearInterval(timer);
  }, [deadline, expired]);

  useEffect(() => {
    const request = new AbortController();
    fetch("/api/checkpoint", { signal: request.signal, ...(token && { headers: { Authorization: "Bearer " + token } }) })
      .then(async (response) => {
        if (response.status === 404 || response.headers.get("content-type")?.includes("text/html")) {
          if (!request.signal.aborted) setLoadError("The checkpoint API is unavailable on this site.");
          return;
        }
        if (!response.ok) throw new Error("Checkpoint unavailable");
        const data: Position = await response.json();
        if (!data.completed && !problems.some((problem) => problem.id === data.problemId)) {
          throw new Error("Unknown task");
        }
        if (!request.signal.aborted) setPosition(withDeadline(data));
      })
      .catch(() => {
        if (!request.signal.aborted) setLoadError("Could not load your checkpoint.");
      });
    return () => request.abort();
  }, [reload, token]);

  useEffect(() => {
    if (!next) return;
    const timeout = setTimeout(() => {
      setPosition(next);
      setResult(undefined);
      setNext(undefined);
    }, 1200);
    return () => clearTimeout(timeout);
  }, [next]);

  useEffect(() => {
    if (result) {
      statusRef.current?.focus({ preventScroll: true });
      statusRef.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [result]);

  const handleResult = (attempt: AttemptResult) => {
    const updated = attempt.checkpoint && withDeadline(attempt.checkpoint);
    if (updated?.expired) setPosition(updated);
    if (updated && updated.level !== position?.level) {
      if (attempt.status === "Accepted") {
        setNext(updated);
      } else {
        setPosition(updated);
      }
    } else if (updated?.completed && !position?.completed) {
      setNext(updated);
    }
    setResult(attempt);
  };

  const restart = async () => {
    setRestarting(true);
    setLoadError("");
    try {
      const response = await fetch("/api/checkpoint", { method: "POST", ...(token && { headers: { Authorization: "Bearer " + token } }) });
      if (!response.ok && response.status !== 409) throw new Error("Could not start another exam");
      const data: Position = await response.json();
      setResult(undefined);
      setPosition(withDeadline(data));
    } catch {
      setLoadError("Could not start another exam. Try again.");
    } finally {
      setRestarting(false);
    }
  };

  const problem = problems.find((item) => item.id === position?.problemId);
  const draftKey = `checkpoint.draft.${position?.examId ?? position?.expiresAt ?? "legacy"}.${problem?.id}`;
  const resizePanels = (width: number) => {
    const bounded = Math.min(70, Math.max(30, width));
    setProblemWidth(bounded);
    try {
      localStorage.setItem(panelWidthKey, String(bounded));
    } catch {
      // Resizing still works when browser storage is unavailable.
    }
  };

  const goToCode = (lineNumber: number, column: number) => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (!editor || !model) return;
    const target = model.validatePosition({ lineNumber, column });
    editor.revealPositionInCenter(target);
    editor.setPosition(target);
    editor.focus();
    editor.getDomNode()?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="checkpoint-container">
      <TrainerHeader navigation={navigation}>
        {position && <LevelProgress level={position.level} completed={position.completed} />}
        <ExamClock seconds={position?.expired ? 0 : seconds} completed={position?.completed} />
      </TrainerHeader>
      {position?.completed || expired ? (
        <main className="checkpoint-message">
          <h1>{position?.completed ? "All levels completed" : "Time expired"}</h1>
          <Button className="trainer-action" size="lg" onClick={restart} disabled={restarting}>
            {restarting ? "Starting…" : "Start new exam"}
          </Button>
          {loadError && <p role="status">{loadError}</p>}
        </main>
      ) : problem ? (
        <main className="checkpoint-content" style={{
          gridTemplateColumns: `minmax(0, ${problemWidth}fr) 10px minmax(0, ${100 - problemWidth}fr)`,
        }}>
          <TaskCard id="problem-panel" problem={problem} rules={position?.rules} />
          <div className="panel-divider" role="separator" tabIndex={0}
            aria-label="Task panel width" aria-orientation="vertical" aria-controls="problem-panel"
            aria-valuemin={30} aria-valuemax={70} aria-valuenow={problemWidth}
            aria-valuetext={`${problemWidth}%`}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const bounds = event.currentTarget.parentElement?.getBoundingClientRect();
              if (bounds && bounds.width > 10) {
                resizePanels(Math.round(100 * (event.clientX - bounds.left - 5) / (bounds.width - 10)));
              }
            }}
            onKeyDown={(event) => {
              let width: number;
              switch (event.key) {
                case "ArrowLeft": width = problemWidth - 5; break;
                case "ArrowRight": width = problemWidth + 5; break;
                case "Home": width = 30; break;
                case "End": width = 70; break;
                default: return;
              }
              event.preventDefault();
              resizePanels(width);
            }}
          />
          <section className="editor-section" aria-label="Go editor and results">
            <Editor key={draftKey} draftKey={draftKey} problem={problem} advancing={Boolean(next)}
              editorRef={editorRef} onResult={handleResult} token={token} examId={position?.examId} />
            <ResultBox output={result} statusRef={statusRef} onGoTo={goToCode} />
          </section>
        </main>
      ) : (
        <main className="checkpoint-message">
          <p role="status">{loadError || "Loading checkpoint…"}</p>
          {loadError && (
            <Button className="trainer-action" variant="secondary" onClick={() => {
              setLoadError("");
              setReload((value) => value + 1);
            }}>Retry</Button>
          )}
        </main>
      )}
    </div>
  );
}
