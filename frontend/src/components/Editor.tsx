import React, { useState } from "react";
import MonacoEditor from "@monaco-editor/react";

export default function Editor({ problemId, starterCode, onResult }: any) {
  const [code, setCode] = useState(starterCode);
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = async (type: "run" | "submit") => {
    if (isLoading) return;

    // --- УДАЛИЛИ ВЕСЬ БЛОК ПРОВЕРКИ ИМПОРТОВ ОТСЮДА --- 
    // Мы доверяем серверу (runner.go) проверку безопасности.
    
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8080/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, code, mode: type }),
      });

      const data = await response.json();

      setTimeout(() => {
        onResult(data);
        setIsLoading(false);
      }, 600);

    } catch (error) {
      onResult({ status: "Error", output: "Server error (Check console)" });
      setIsLoading(false);
    }
  };

// Editor.tsx
  return (
    <div className="editor-wrapper" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="editor-frame" style={{ flex: 1, minHeight: '300px', position: 'relative' }}>
        <MonacoEditor
          height="100%"
          language="go"
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val || "")}
          options={{ 
            fontSize: 14, 
            minimap: { enabled: false },
            automaticLayout: true, // Это критично
          }}
        />
      </div>
      <div className="button-group" style={{ flexShrink: 0, height: '60px' }}>
        <button className="btn-run" onClick={() => handleAction("run")} disabled={isLoading}>
          {isLoading ? <div className="spinner"></div> : "Run"}
        </button>
        <button className="btn-submit" onClick={() => handleAction("submit")} disabled={isLoading}>
          Submit
        </button>
      </div>
    </div>
  );
}