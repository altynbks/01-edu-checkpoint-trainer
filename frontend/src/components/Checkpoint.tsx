import { useEffect, useRef, useState } from "react";
import Editor, { AttemptResult, Position } from "./Editor";
import ResultBox from "./ResultBox";
import { problems } from "../data/problems";
import "./Checkpoint.css";

export default function Checkpoint() {
  const [position, setPosition] = useState<Position>();
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<AttemptResult>();
  const [next, setNext] = useState<Position>();
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const request = new AbortController();
    fetch("/api/checkpoint", { signal: request.signal })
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
        if (!request.signal.aborted) setPosition(data);
      })
      .catch(() => {
        if (!request.signal.aborted) setLoadError("Could not load your checkpoint.");
      });
    return () => request.abort();
  }, [reload]);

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
    const updated = attempt.checkpoint;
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

  const problem = problems.find((item) => item.id === position?.problemId);

  return (
    <div className="checkpoint-container">
      <header className="checkpoint-nav">
        <strong className="checkpoint-brand">Checkpoint Trainer</strong>
        {position && <span className="level-label">Level {String(position.level).padStart(2, "0")}</span>}
      </header>
      {position?.completed ? (
        <main className="checkpoint-message"><h1>All levels completed</h1></main>
      ) : problem ? (
        <main className="checkpoint-content">
          <section className="problem-section">
            <h1 className="title">{problem.title}</h1>
            <div className="task-sheet">
              {problem.description.split(/(```[\s\S]*?```)/g).map((part, index) => {
                if (part.startsWith("```")) {
                  const code = part.slice(3, -3).trim().replace(/^(console|go|bash)\n/, "");
                  return <pre key={index}><code>{code}</code></pre>;
                }
                return part.trim().split("\n").filter((line) => line.trim()).map((line, lineIndex) => {
                  const key = index + ":" + lineIndex;
                  if (line.startsWith("###")) return <h3 key={key}>{line.slice(3).trim()}</h3>;
                  if (line.startsWith("##")) return <h2 key={key}>{line.slice(2).trim()}</h2>;
                  return <p key={key}>{line}</p>;
                });
              })}
            </div>
          </section>
          <section className="editor-section" aria-label="Go editor and results">
            <Editor key={problem.id} problem={problem} advancing={Boolean(next)} onResult={handleResult} />
            <ResultBox output={result} statusRef={statusRef} />
          </section>
        </main>
      ) : (
        <main className="checkpoint-message">
          <p role="status">{loadError || "Loading checkpoint…"}</p>
          {loadError && (
            <button className="btn-action-minimal" type="button" onClick={() => {
              setLoadError("");
              setReload((value) => value + 1);
            }}>Retry</button>
          )}
        </main>
      )}
    </div>
  );
}
