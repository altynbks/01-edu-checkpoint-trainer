import { ArrowUpRight, Search } from "lucide-react";
import { Button } from "./affectui/button-clean";
import { SegmentedControl } from "./affectui/segmented-control";
import { useEffect, useRef, useState } from "react";
import { problems } from "../data/problems";
import { practiceTopics, practiceRules } from "../data/topics";
import { practiceHistoryKey, readPracticeHistory } from "../data/practiceHistory";
import type { PracticeHistory, PracticeTarget } from "../data/practiceHistory";
import Editor, { AttemptResult, CodeEditor } from "./Editor";
import ResultBox from "./ResultBox";
import TaskCard from "./TaskDescription";
import { TrainerHeader } from "./TrainerHeader";
import "./Checkpoint.css";
import "./Practice.css";

const verdicts = new Set(["Accepted", "Wrong Answer", "Compilation Error", "Restricted Code",
  "Runtime Error", "Time Limit Exceeded", "Memory Limit Exceeded", "Output Limit Exceeded"]);
const progressOptions = [
  { value: "all", label: "All tasks" },
  { value: "solved", label: "Solved" },
  { value: "unsolved", label: "Unsolved" },
];
const topics = Array.from(new Set(Object.values(practiceTopics))).sort();

const advice: Record<string, string> = {
  "Wrong Answer": "Check edge cases and exact output, including spaces and newlines.",
  "Compilation Error": "Review the compiler message and the required function signature.",
  "Restricted Code": "Check the task's allowed imports and functions.",
  "Runtime Error": "Check indexing, nil values and division by zero.",
  "Time Limit Exceeded": "Check loop termination and algorithm complexity.",
  "Memory Limit Exceeded": "Check allocations and data structure sizes.",
  "Output Limit Exceeded": "Check loops and avoid printing extra output.",
};

export default function Practice({ navigation, userId, target }: {
  navigation: React.ReactNode; userId?: string; token?: string; target?: PracticeTarget;
}) {
  const storageKey = practiceHistoryKey(userId);
  return <PracticeSession key={storageKey} navigation={navigation} storageKey={storageKey} target={target} />;
}

function PracticeSession({ navigation, storageKey, target }: { navigation: React.ReactNode; storageKey: string; target?: PracticeTarget }) {
  const [selected, setSelected] = useState<number | undefined>(() => problems.some(p => p.id === target?.id) ? target?.id : undefined);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState(target?.topic && topics.includes(target.topic) ? target.topic : "");
  const [filter, setFilter] = useState("all");
  const [history, setHistory] = useState<PracticeHistory>(() => readPracticeHistory(storageKey));
  const [result, setResult] = useState<AttemptResult>();
  const [submitted, setSubmitted] = useState(false);
  const editorRef = useRef<CodeEditor>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const taskHeading = useRef<HTMLHeadingElement>(null);
  const lastTask = useRef<number | undefined>(undefined);
  const taskButtons = useRef(new Map<number, HTMLButtonElement>());
  const problem = problems.find(p => p.id === selected);
  const solved = (id: number) => (history[id] || []).some(entry => entry.status === "Accepted");
  const solvedCount = problems.filter(p => solved(p.id)).length;
  const visible = problems.filter(p =>
    (!topic || practiceTopics[p.id] === topic) &&
    (!query || (p.title + " " + p.id).toLowerCase().includes(query.toLowerCase())) &&
    (filter === "all" || (filter === "solved" ? solved(p.id) : !solved(p.id))));
  useEffect(() => {
    if (selected !== undefined) taskHeading.current?.focus();
    else if (lastTask.current !== undefined) taskButtons.current.get(lastTask.current)?.focus();
  }, [selected]);

  function select(id?: number) {
    if (id !== undefined) lastTask.current = id;
    setSelected(id);
    setResult(undefined);
    setSubmitted(false);
  }
  function handleResult(attempt: AttemptResult, mode: "run" | "submit") {
    setResult(attempt);
    setSubmitted(mode === "submit");
    if (mode === "submit" && selected && verdicts.has(attempt.status)) {
      setHistory(previous => {
        const next = { ...previous, [selected]: [{ status: attempt.status, date: Date.now() }, ...(previous[selected] || [])].slice(0, 50) };
        try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* storage unavailable */ }
        return next;
      });
    }
    statusRef.current?.focus({ preventScroll: true });
  }
  function goToCode(line: number, column: number) {
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (!editor || !model) return;
    const target = model.validatePosition({ lineNumber: line, column });
    editor.revealPositionInCenter(target);
    editor.setPosition(target);
    editor.focus();
  }
  return <div className="checkpoint-container">
    <TrainerHeader navigation={navigation} />
    {problem ? <main className="practice-workspace">
      <TaskCard problem={problem} rules={practiceRules[problem.id]} topic={practiceTopics[problem.id]}
        headingRef={taskHeading} onBack={() => select()}>
        {!!history[problem.id]?.length && <section className="practice-history">
          <h2>Attempt history</h2>
          <ul>{history[problem.id].map((entry, i) => <li key={i}>
            <span>{entry.status}</span><time>{new Date(entry.date).toLocaleString()}</time>
          </li>)}</ul>
        </section>}
      </TaskCard>
      <section className="editor-section" aria-label="Go editor and results">
        <Editor key={problem.id} problem={problem} practice draftKey={"checkpoint.practice.draft." + storageKey + "." + problem.id}
          advancing={false} editorRef={editorRef} onResult={handleResult} />
        <ResultBox output={result} statusRef={statusRef} onGoTo={goToCode} />
        {result && submitted && advice[result.status] && <p className="practice-advice">{advice[result.status]}</p>}
      </section>
    </main> : <main className="practice-catalog">
      <header className="practice-heading">
        <div>
          <h1 className="title">Practice</h1>
          <p>Choose a Go exercise and practice at your own pace.</p>
        </div>
        <div className="practice-progress">
          <span><strong>{solvedCount}</strong> / {problems.length} solved</span>
          <progress aria-label="Practice tasks solved on this device" value={solvedCount} max={problems.length} />
          <small>On this device</small>
        </div>
      </header>
      <div className="practice-board">
        <div className="practice-filters">
          <label className="practice-search">Search tasks
            <span className="practice-search-input">
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Task name or number" />
            </span>
          </label>
          <label>Go topic<select value={topic} onChange={e => setTopic(e.target.value)}>
            <option value="">All topics</option>{topics.map(t => <option key={t}>{t}</option>)}
          </select></label>
          <div className="practice-filter-status">
            <span id="practice-filter-label">Progress</span>
            <SegmentedControl aria-labelledby="practice-filter-label" options={progressOptions}
              value={filter} onChange={setFilter} fullWidth />
          </div>
        </div>
        {visible.length ? <div className="practice-list">
          <ul aria-label="Go tasks">{visible.map(task => (
            <li key={task.id}>
              <button className="practice-row" type="button" onClick={() => select(task.id)} ref={button => {
                if (button) taskButtons.current.set(task.id, button);
                else taskButtons.current.delete(task.id);
              }}>
                <span className="practice-card-top">
                  <span className="practice-id">{String(task.id).padStart(2, "0")}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </span>
                <strong>{task.title}</strong>
                <span className="practice-card-bottom">
                  <span className="practice-topic">{practiceTopics[task.id]}</span>
                  <span className="practice-task-status" data-solved={solved(task.id) || undefined}>
                    {solved(task.id) ? "Solved" : history[task.id]?.length ? "Attempted" : "New"}
                  </span>
                </span>
              </button>
            </li>
          ))}</ul>
        </div> : <div className="practice-empty">
          <p role="status">No tasks match these filters</p>
          <Button className="trainer-action" variant="secondary" onClick={() => {
            setQuery(""); setTopic(""); setFilter("all");
          }}>Clear filters</Button>
        </div>}
      </div>
    </main>}
  </div>;
}
