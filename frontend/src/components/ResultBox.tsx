import { RefObject } from "react";
import { AttemptResult } from "./Editor";

export default function ResultBox({
  output,
  statusRef,
}: {
  output?: AttemptResult;
  statusRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="result-container">
      <div className="result-header" role="status" tabIndex={-1} ref={statusRef}>
        {output?.status ?? "Results"}
      </div>
      {output?.output && <pre className="console-output" tabIndex={0}>{output.output}</pre>}
    </div>
  );
}
