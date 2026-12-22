import { Fragment, RefObject } from "react";
import { AttemptResult } from "./Editor";

export default function ResultBox({
  output,
  statusRef,
  onGoTo,
}: {
  output?: AttemptResult;
  statusRef: RefObject<HTMLDivElement | null>;
  onGoTo: (line: number, column: number) => void;
}) {
  const lines = output?.output?.split("\n");
  return (
    <div className="result-container">
      <div className="terminal-bar">
        <span className="terminal-label"><span aria-hidden="true">&gt;_</span> Terminal</span>
        <div className="result-header" role="status" tabIndex={-1} ref={statusRef}
          data-verdict={!output ? undefined : output.status === "Accepted" || output.status === "Run Finished" ? "ok" : "error"}>
          {output?.status ?? "Ready"}
        </div>
      </div>
      {output?.action && <p className="terminal-prompt" aria-hidden="true">
        <span>$</span> {output.action}
      </p>}
      {lines && <pre className="console-output" tabIndex={0}>{lines.map((line, index) => {
        const location = /^((?:.*[/\\])?(main\.go|solution\.go):([1-9]\d*)(?::([1-9]\d*))?):/.exec(line);
        return <Fragment key={index}>
          {location && output?.diagnosticFile === location[2] ? (
            <>
              <button type="button" className="diagnostic-location"
                onClick={() => onGoTo(Number(location[3]), Number(location[4] ?? 1))}>
                {location[1]}
              </button>
              {line.slice(location[1].length)}
            </>
          ) : line}
          {index < lines.length - 1 && "\n"}
        </Fragment>;
      })}</pre>}
    </div>
  );
}
