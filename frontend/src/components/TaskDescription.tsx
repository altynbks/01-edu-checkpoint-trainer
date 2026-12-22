import { Button } from "./affectui/button-clean";
import { Fragment, useId, type ReactNode, type Ref } from "react";
import { ArrowLeft } from "lucide-react";
import type { Problem } from "../data/problems";

function inlineText(line: string) {
  return line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function TaskRules({ rules }: { rules: string[] }) {
  const headingId = useId();
  return <aside className="task-rules" aria-labelledby={headingId}>
    <h2 id={headingId}>Submit rules</h2>
    {rules.length ? <ul>{rules.map(rule => <li key={rule}><code>{rule}</code></li>)}</ul>
      : <p>Your own functions only</p>}
  </aside>;
}

const codeLabels: Record<string, string> = { go: "Go", console: "Console", bash: "Shell" };

function TaskDescription({ description }: { description: string }) {
  return <div className="task-sheet">
    {description.split(/(```[\s\S]*?```)/g).map((part, index) => {
      if (part.startsWith("```")) {
        const fenced = part.slice(3, -3);
        const opening = /^(go|console|bash)?\r?\n/.exec(fenced);
        const code = fenced.slice(opening?.[0].length ?? 0).replace(/\r?\n$/, "");
        const language = opening?.[1];
        const label = language ? codeLabels[language] : undefined;
        return <figure className="task-example" key={index}>
          <pre tabIndex={0} aria-label={label ? label + " example" : "Example"}><code>{code}</code></pre>
        </figure>;
      }

      return part.trim().split(/((?:^[ \t]*[-*] +[^\r\n]+(?:\r?\n|$))+)/gm).map((block, blockIndex) => {
        const key = index + ":" + blockIndex;
        const lines = block.split(/\r?\n/).filter(line => line.trim());
        if (/^[ \t]*[-*] +/.test(block)) {
          return <ul key={key}>{lines.map((line, i) => <li key={i}>{inlineText(line.replace(/^[ \t]*[-*] +/, ""))}</li>)}</ul>;
        }
        return lines.map((line, i) => {
          const heading = /^#{2,3}\s+(.+)$/.exec(line);
          return heading ? <h2 key={key + ":" + i}>{inlineText(heading[1])}</h2>
            : <p key={key + ":" + i}>{inlineText(line)}</p>;
        });
      });
    })}
  </div>;
}

export default function TaskCard({ id, problem, rules, topic, onBack, headingRef, children }: {
  id?: string;
  problem: Problem;
  rules?: string[];
  topic?: string;
  onBack?: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
}) {
  const titleId = useId();
  return <section className="problem-section" id={id} aria-labelledby={titleId}>
    <header className="task-card-header">
      {onBack && <div className="task-card-context">
        <Button className="trainer-action task-back" variant="ghost" icon={<ArrowLeft />} onClick={onBack}>
          Back to tasks
        </Button>
        {topic && <p className="task-card-meta">{topic} <span aria-hidden="true">·</span> Task {problem.id}</p>}
      </div>}
      {!onBack && <p className="task-card-meta">Task {String(problem.id).padStart(2, "0")}</p>}
      <h1 className="title" id={titleId} ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{problem.title}</h1>
    </header>
    {rules && <TaskRules rules={rules} />}
    <div className="task-card-body">
      <TaskDescription description={problem.description} />
      {children}
    </div>
  </section>;
}
