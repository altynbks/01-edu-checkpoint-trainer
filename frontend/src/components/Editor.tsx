import { useEffect, useRef, useState } from "react";
import MonacoEditor, { Monaco } from "@monaco-editor/react";

export interface Position {
  level: number;
  problemId?: number;
  completed: boolean;
}

export interface AttemptResult {
  status: string;
  output?: string;
  checkpoint?: Position;
}

interface EditorProps {
  problemId: number;
  advancing: boolean;
  onResult: (result: AttemptResult) => void;
}

const editorOptions = {
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Consolas', monospace",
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
      "editor.background": "#1f1d24",
      "editorGutter.background": "#1f1d24",
      "editorLineNumber.foreground": "#ada3b9",
      "editorCursor.foreground": "#cdb9ff",
    },
  });
}

export default function Editor({ problemId, advancing, onResult }: EditorProps) {
  const [code, setCode] = useState("");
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
        body: JSON.stringify({ problemId, code, mode }),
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
          onChange={(value) => setCode(value ?? "")} options={editorOptions} beforeMount={defineTheme} />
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
