import { useEffect, useRef, useState } from "react";
import MonacoEditor, { Monaco } from "@monaco-editor/react";
import { Problem } from "../data/problems";
import { starterCode } from "../data/starterCode";

export interface Position {
  level: number;
  problemId?: number;
  completed: boolean;
  expiresAt?: number;
  serverNow?: number;
  expired?: boolean;
}

export interface AttemptResult {
  status: string;
  output?: string;
  checkpoint?: Position;
}

interface EditorProps {
  problem: Problem;
  advancing: boolean;
  draftKey: string;
  onResult: (result: AttemptResult) => void;
}

const editorOptions = {
  fontSize: 14,
  fontFamily: "'Roboto Mono', 'Consolas', monospace",
  minimap: { enabled: false },
  automaticLayout: true,
  scrollBeyondLastLine: false,
  padding: { top: 16, bottom: 16 },
  renderLineHighlight: "none",
  glyphMargin: false,
  folding: false,
  quickSuggestions: false,
  suggestOnTriggerCharacters: false,
  parameterHints: { enabled: false },
  acceptSuggestionOnEnter: "off",
  tabCompletion: "off",
  wordBasedSuggestions: "off",
  hover: { enabled: false },
  contextmenu: false,
} as const;

function defineTheme(monaco: Monaco) {
  monaco.editor.defineTheme("checkpoint", {
    base: "vs-dark",
    inherit: true,
    rules: [{ token: "", foreground: "ddd9e4" }],
    colors: {
      "editor.background": "#1b1b1e",
      "editorGutter.background": "#1b1b1e",
      "editorLineNumber.foreground": "#a9a1b2",
      "editorCursor.foreground": "#c5aaff",
    },
  });
}

export default function Editor({ problem, advancing, draftKey, onResult }: EditorProps) {
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(draftKey) ?? starterCode(problem);
    } catch {
      return starterCode(problem);
    }
  });
  const [loadingAction, setLoadingAction] = useState<"run" | "submit">();
  const activeRequest = useRef<AbortController | null>(null);
  useEffect(() => () => activeRequest.current?.abort(), []);

  const handleAction = async (mode: "run" | "submit") => {
    if (activeRequest.current || advancing) return;
    const request = new AbortController();
    activeRequest.current = request;
    setLoadingAction(mode);

    try {
      const response = await fetch("/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId: problem.id, code, mode }),
        signal: request.signal,
      });
      const result: AttemptResult = await response.json();
      if (typeof result?.status !== "string") throw new Error("Invalid result");
      if (!request.signal.aborted) onResult(result);
    } catch {
      if (!request.signal.aborted) onResult({ status: "Could not reach the Go runner" });
    } finally {
      activeRequest.current = null;
      if (!request.signal.aborted) setLoadingAction(undefined);
    }
  };

  return (
    <div className="editor-inner">
      <div className="monaco-frame">
        <MonacoEditor height="100%" language="go" theme="checkpoint" value={code}
          onChange={(value) => {
            const draft = value ?? "";
            setCode(draft);
            try {
              localStorage.setItem(draftKey, draft);
            } catch {
              // The editor remains usable when browser storage is unavailable.
            }
          }} options={editorOptions} beforeMount={defineTheme} />
      </div>
      <div className="editor-controls">
        <button className="btn-action-minimal" type="button" onClick={() => handleAction("run")}
          disabled={Boolean(loadingAction) || advancing}>{loadingAction === "run" ? "Running…" : "Run"}</button>
        <button className="btn-action-minimal primary" type="button" onClick={() => handleAction("submit")}
          disabled={Boolean(loadingAction) || advancing}>{loadingAction === "submit" ? "Submitting…" : "Submit"}</button>
      </div>
    </div>
  );
}
