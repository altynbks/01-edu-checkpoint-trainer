import React, { useState } from "react";
import MonacoEditor, { Monaco } from "@monaco-editor/react";

interface EditorProps {
  problemId: number;
  starterCode: string;
  onResult: (res: any) => void;
}

export default function Editor({ problemId, starterCode, onResult }: EditorProps) {
  const initialCode = starterCode && starterCode.trim() !== "" ? starterCode : "// Your code here";
  const [code, setCode] = useState(initialCode);
  const [loadingAction, setLoadingAction] = useState<"run" | "submit" | null>(null);
  const envApiUrl = process.env.REACT_APP_API_URL?.replace(/\/$/, "");
  const apiBaseUrl =
    envApiUrl ||
    (typeof window !== "undefined" && window.location.hostname === "localhost"
      ? "http://localhost:8080"
      : "");

  const editorOptions: any = {
    fontSize: 14,
    fontFamily: "'JetBrains Mono', 'Consolas', monospace",
    minimap: { enabled: false },
    automaticLayout: true,
    scrollBeyondLastLine: false,
    padding: { top: 16, bottom: 16 },
    renderLineHighlight: "none",
    lightbulb: { enabled: false },
    glyphMargin: false,
    folding: false,
    lineDecorationsWidth: 16,
    lineNumbersMinChars: 3,
    quickSuggestions: false,
    suggestOnTriggerCharacters: false,
    parameterHints: { enabled: false },
    acceptSuggestionOnEnter: "off",
    tabCompletion: "off",
    wordBasedSuggestions: "off",
    hover: { enabled: false },
    contextmenu: false,
  };

  const handleEditorWillMount = (monaco: Monaco) => {
    monaco.editor.defineTheme("custom-checkpoint-theme", {
      base: "vs-dark",
      inherit: true,
      rules: [{ token: "", foreground: "ddd9e4" }],
      colors: {
        "editor.background": "#201f23",
        "editorGutter.background": "#201f23",
        "editorLineNumber.foreground": "#a7a0b5",
        "editor.lineHighlightBackground": "#2d2c33",
        "editorCursor.foreground": "#d8d2e3",
      },
    });
  };

  const handleAction = async (type: "run" | "submit") => {
    if (loadingAction) return;
    setLoadingAction(type);
    try {
      const response = await fetch(`${apiBaseUrl}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, code, mode: type }),
      });
      const data = await response.json();
      setTimeout(() => {
        onResult(data);
        setLoadingAction(null);
      }, 500);
    } catch (error) {
      onResult({ status: "Error", output: "Failed to connect to server." });
      setLoadingAction(null);
    }
  };

  return (
    <div className="editor-inner-flex">
      <div className="monaco-frame">
        <MonacoEditor
          height="100%"
          language="go"
          theme="custom-checkpoint-theme"
          value={code}
          onChange={(val) => setCode(val || "")}
          options={editorOptions}
          beforeMount={handleEditorWillMount}
        />
      </div>

      <div className="editor-controls-panel">
        {/* Пустой div слева для flex-расположения кнопок справа, или можно убрать */}
        <div className="controls-left-label"></div> 
        
        <div className="controls-buttons">
          <button
            className="btn-action-minimal"
            onClick={() => handleAction("run")}
            disabled={loadingAction !== null}
          >
            {loadingAction === "run" ? <div className="spinner-small"></div> : "Run"}
          </button>
          <button
            className="btn-action-minimal primary"
            onClick={() => handleAction("submit")}
            disabled={loadingAction !== null}
          >
            {loadingAction === "submit" ? <div className="spinner-small"></div> : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
