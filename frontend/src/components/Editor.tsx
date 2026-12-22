import { Button } from "./affectui/button-clean";
import { Play, Check, FileCode2 } from "lucide-react";
import { RefObject, useEffect, useRef, useState } from "react";
import MonacoEditor, { Monaco, OnMount } from "@monaco-editor/react";
import { Problem } from "../data/problems";
import { starterCode } from "../data/starterCode";

export interface Position {
  level: number;
  problemId?: number;
  examId?: string;
  rules?: string[];
  completed: boolean;
  expiresAt?: number;
  serverNow?: number;
  expired?: boolean;
}

export interface AttemptResult {
  status: string;
  output?: string;
  checkpoint?: Position;
  action?: "run" | "submit";
  diagnosticFile?: "main.go" | "solution.go";
}

export type CodeEditor = Parameters<OnMount>[0];

interface EditorProps {
  problem: Problem;
  advancing: boolean;
  draftKey: string;
  editorRef: RefObject<CodeEditor | null>;
  token?: string;
  examId?: string;
  practice?: boolean;
  onResult: (result: AttemptResult, mode: "run" | "submit") => void;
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
    rules: [{ token: "", foreground: "e5e7e2" }],
    colors: {
      "editor.background": "#191c1e",
      "editorGutter.background": "#191c1e",
      "editorLineNumber.foreground": "#9da5a4",
      "editorCursor.foreground": "#e5e7e2",
    },
  });
}

export default function Editor({ problem, advancing, draftKey, editorRef, onResult, token, examId, practice }: EditorProps) {
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(draftKey) ?? starterCode(problem);
    } catch {
      return starterCode(problem);
    }
  });
  const [loadingAction, setLoadingAction] = useState<"run" | "submit">();
  const activeRequest = useRef<AbortController | null>(null);
  useEffect(() => () => {
    activeRequest.current?.abort();
    editorRef.current = null;
  }, [editorRef]);

  const handleAction = async (mode: "run" | "submit") => {
    if (activeRequest.current || advancing) return;
    const request = new AbortController();
    activeRequest.current = request;
    setLoadingAction(mode);

    try {
      const response = await fetch(practice ? "/api/practice" : "/run", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
        body: JSON.stringify({ problemId: problem.id, code, mode, examId }),
        signal: request.signal,
      });
      const result: AttemptResult = await response.json();
      if (typeof result?.status !== "string") throw new Error("Invalid result");
      if (result.status === "Compilation Error" || result.status === "Restricted Code") {
        result.diagnosticFile = mode === "submit" && starterCode(problem).startsWith("package piscine")
          ? "solution.go" : "main.go";
      }
      if (!request.signal.aborted) onResult({ ...result, action: mode }, mode);
    } catch {
      if (!request.signal.aborted) onResult({ status: "Could not reach the Go runner", action: mode }, mode);
    } finally {
      activeRequest.current = null;
      if (!request.signal.aborted) setLoadingAction(undefined);
    }
  };

  return (
    <div className="editor-inner">
      <header className="editor-toolbar">
        <div className="editor-file"><FileCode2 size={16} strokeWidth={1.75} aria-hidden="true" />
          {starterCode(problem).startsWith("package piscine") ? "solution.go" : "main.go"}
        </div>
        <div className="editor-controls">
          <Button className="trainer-action" variant="secondary" size="lg" icon={<Play />}
            onClick={() => handleAction("run")} loading={loadingAction === "run"}
            title="Run (Ctrl+Enter or ⌘+Enter)" aria-keyshortcuts="Control+Enter Meta+Enter"
            disabled={loadingAction === "submit" || advancing}>Run</Button>
          <Button className="trainer-action" size="lg" icon={<Check />}
            onClick={() => handleAction("submit")} loading={loadingAction === "submit"}
            disabled={loadingAction === "run" || advancing}>Submit</Button>
        </div>
      </header>
      <div className="monaco-frame" onKeyDownCapture={(event) => {
        if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey) ||
          event.shiftKey || event.altKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) void handleAction("run");
      }}>
        <MonacoEditor height="100%" language="go" theme="checkpoint" value={code}
          loading={<span className="editor-loading" role="status">Loading Go editor…</span>}
          onMount={(editor) => { editorRef.current = editor; }}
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
    </div>
  );
}
