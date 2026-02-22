import React from "react";

export default function ResultBox({ output }: any) {
  const formatOutput = (value: unknown) => {
    if (typeof value !== "string") {
      return "(no output)";
    }
    if (value.length === 0) {
      return "(empty output)";
    }
    // Keep escapes visible for debugging: \n, \t, trailing spaces.
    return JSON.stringify(value);
  };

  let displayText = output
    ? output.output || output.status
    : `Hey :)

Here will be displayed your test output.`;

  if (output?.tests) {
    displayText = output.tests
      .map((t: any, i: number) => {
        const passed = t.status === "Pass" || t.status === "Accepted";
        const icon = passed ? "✓" : "✕";
        return `${icon} Test ${i + 1}: ${t.status}
  expected: ${formatOutput(t.expected)}
  actual:   ${formatOutput(t.actual)}`;
      })
      .join("\n");

    if (output.status === "Accepted") {
      displayText += "\n\n> STATUS: ACCEPTED";
    } else if (output.status === "Wrong Answer") {
      displayText += "\n\n> STATUS: WRONG ANSWER";
    } else {
      displayText += `\n\n> STATUS: ${(output.status || "UNKNOWN").toUpperCase()}`;
    }
  }

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div className="console-output">{displayText}</div>
    </div>
  );
}
