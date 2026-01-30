import React, { useState, useEffect } from "react";

export default function ResultBox({ output }: any) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Авто-раскрытие первого проваленного теста
  useEffect(() => {
    if (output && output.tests) {
      const firstFailIndex = output.tests.findIndex((t: any) => t.status === "Fail");
      if (firstFailIndex !== -1) {
        setExpanded({ [firstFailIndex]: true });
      } else {
        setExpanded({}); 
      }
    }
  }, [output]);

  const toggle = (idx: string) => {
    setExpanded((s) => ({ ...s, [idx]: !s[idx] }));
  };

  if (!output) {
    return (
      <div className="result-box">
        <div className="result-header">TERMINAL</div>
        <div className="console-output" style={{ color: '#666', fontStyle: 'italic' }}>
          Ready to compile... <br/>
          Click "Run" to test your code.
        </div>
      </div>
    );
  }

  const isError = ["Compilation Error", "Security Error", "System Error", "Runtime Error", "Error"].includes(output.status);

  return (
    <div className="result-box">
      <div className="result-header">
        <span>Console</span>
        <span className={`status-badge ${output.status.replace(/\s+/g, '-').toLowerCase()}`}>
          {output.status}
        </span>
      </div>

      {isError ? (
        <div className="console-output" style={{ color: '#f44747' }}>
          {output.output}
        </div>
      ) : (
        <>
          {output.tests && output.tests.length > 0 ? (
            <div className="tests-list">
              {output.tests.map((t: any, idx: number) => (
                <div key={idx} className="test-item">
                  <div 
                    className={`test-header ${t.status.toLowerCase()}`} 
                    onClick={() => toggle(idx.toString())}
                  >
                    <span>Test {idx + 1}: {t.status}</span>
                    <span>{expanded[idx.toString()] ? "−" : "+"}</span>
                  </div>
                  
                  {expanded[idx.toString()] && (
                    <div className="test-details">
                      <div className="test-row">
                        <span className="label">Input:</span>
                        <span className="val">{t.call}</span>
                      </div>
                      <div className="test-row">
                        <span className="label">Expected:</span>
                        <span className="val ok">{t.expected}</span>
                      </div>
                      <div className="test-row">
                        <span className="label">Actual:</span>
                        <span className={`val ${t.status === "Fail" ? "err" : "ok"}`}>
                          {t.actual}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="console-output">
              {output.output}
            </div>
          )}
        </>
      )}
    </div>
  );
}