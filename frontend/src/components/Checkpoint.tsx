import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import Editor from "./Editor";
import ResultBox from "./ResultBox";
import { levels } from "../data/levels";
import { problems } from "../data/problems";
import "./Checkpoint.css";

export default function Checkpoint() {
  const createRandomProblemPath = (previousPath?: number[]) => {
    const pick = () =>
      levels.map((level) => {
        const options = level.problemIds;
        return options[Math.floor(Math.random() * options.length)];
      });

    let nextPath = pick();
    if (!previousPath || previousPath.length !== levels.length) {
      return nextPath;
    }

    const canDiffer = levels.some((level) => level.problemIds.length > 1);
    if (!canDiffer) {
      return nextPath;
    }

    let attempts = 0;
    while (attempts < 20 && nextPath.every((id, index) => id === previousPath[index])) {
      nextPath = pick();
      attempts++;
    }
    return nextPath;
  };

  const isValidProblemPath = (value: unknown): value is number[] => {
    if (!Array.isArray(value) || value.length !== levels.length) return false;
    return value.every((id, index) => levels[index].problemIds.includes(id));
  };

  const getInitialLevel = () => {
    if (typeof window === "undefined") return 0;
    const saved = window.localStorage.getItem("checkpoint.currentLevel");
    const parsed = Number.parseInt(saved || "", 10);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed < levels.length) {
      return parsed;
    }
    return 0;
  };

  const getInitialProblemPath = () => {
    if (typeof window === "undefined") return createRandomProblemPath();
    const saved = window.localStorage.getItem("checkpoint.problemPath");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (isValidProblemPath(parsed)) {
          return parsed;
        }
      } catch {
        // Ignore invalid JSON and fallback to generating a new path.
      }
    }
    const generated = createRandomProblemPath();
    window.localStorage.setItem("checkpoint.problemPath", JSON.stringify(generated));
    return generated;
  };

  const [currentLevel, setCurrentLevel] = useState(getInitialLevel);
  const [problemPath, setProblemPath] = useState<number[]>(getInitialProblemPath);
  const [result, setResult] = useState<any>(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState<number | null>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const currentProblemId = problemPath[currentLevel];

  const selected = useMemo(() => {
    if (!currentProblemId) {
      return { id: 0, title: "Complete", description: "All levels completed!" };
    }
    return (
      problems.find((p) => p.id === currentProblemId) || {
        id: 0,
        title: "Error",
        description: "Problem not found",
      }
    );
  }, [currentProblemId]);

  const handleResult = (res: any) => {
    setResult(res);
    if (res.status === "Accepted") {
      if (currentLevel < levels.length - 1) {
        setTimeout(() => {
          setCurrentLevel((prev) => prev + 1);
          setResult(null);
        }, 1500);
      } else {
        setShowCompletionModal(true);
      }
    }
  };

  const handleRestart = () => {
    const nextProblemPath = createRandomProblemPath(problemPath);
    setProblemPath(nextProblemPath);
    setCurrentLevel(0);
    setResult(null);
    setShowCompletionModal(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("checkpoint.currentLevel", "0");
      window.localStorage.setItem("checkpoint.problemPath", JSON.stringify(nextProblemPath));
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("checkpoint.currentLevel", String(currentLevel));
  }, [currentLevel]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("checkpoint.problemPath", JSON.stringify(problemPath));
  }, [problemPath]);

  const startResizing = useCallback(
    (mouseDownEvent: React.MouseEvent) => {
      mouseDownEvent.preventDefault();

      const startX = mouseDownEvent.clientX;
      const startWidth = sidebarRef.current?.getBoundingClientRect().width ?? sidebarWidth ?? 420;

      const doDrag = (mouseMoveEvent: MouseEvent) => {
        const newWidth = startWidth + (mouseMoveEvent.clientX - startX);
        if (newWidth > 300 && newWidth < 800) {
          setSidebarWidth(newWidth);
        }
      };

      const stopDrag = () => {
        document.removeEventListener("mousemove", doDrag);
        document.removeEventListener("mouseup", stopDrag);
        document.body.style.cursor = "default";
        document.body.style.userSelect = "auto";
      };

      document.addEventListener("mousemove", doDrag);
      document.addEventListener("mouseup", stopDrag);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    },
    [sidebarWidth],
  );

  const renderDescription = (desc: string) => {
    if (!desc) return null;
    const parts = desc.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith("```")) {
        const codeContent = part.replace(/```/g, "").trim().replace(/^(console|go|bash)\n/, "");
        return (
          <pre key={index} className="description-pre">
            <code>{codeContent}</code>
          </pre>
        );
      }
      return (
        <div key={index} className="description-text-block">
          {part.split("\n").map((line, i) => {
            if (line.startsWith("###")) return <h3 key={i}>{line.replace(/###/g, "").trim()}</h3>;
            if (line.startsWith("##")) return <h2 key={i}>{line.replace(/##/g, "").trim()}</h2>;
            return line.trim() === "" ? <br key={i} /> : <p key={i}>{line}</p>;
          })}
        </div>
      );
    });
  };

  return (
    <div className="checkpoint-container">
      <nav className="checkpoint-nav">
        <span className="level-label">LEVEL {String(currentLevel + 1).padStart(2, "0")}</span>
      </nav>

      <main className="checkpoint-content">
        <section className="problem-section" style={{ width: sidebarWidth ?? "50%" }} ref={sidebarRef}>
          <h1 className="title">{selected.title}</h1>
          <div className="description-box">{renderDescription(selected.description)}</div>
        </section>

        <div className="resizer" onMouseDown={startResizing}></div>

        <section className="editor-section">
          <div className="editor-container-inner">
            <Editor key={selected.id} problemId={selected.id} starterCode="" onResult={handleResult} />
          </div>
          <div className="result-container-inner">
            <ResultBox output={result} />
          </div>
        </section>
      </main>

      {showCompletionModal && (
        <div className="completion-overlay" role="dialog" aria-modal="true">
          <div className="completion-modal">
            <h2 className="completion-title">All levels completed</h2>
            <p className="completion-text">Great run. You can start over with a new set of tasks.</p>
            <button className="btn-action-minimal primary completion-btn" onClick={handleRestart}>
              Start over
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
