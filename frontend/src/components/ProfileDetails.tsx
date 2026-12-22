import { useState } from "react";
import { ArrowUpRight, Award, BookOpen, Check, Target } from "lucide-react";
import { problems } from "../data/problems";
import { practiceTopics } from "../data/topics";
import { practiceHistoryKey, readPracticeHistory } from "../data/practiceHistory";
import type { PracticeTarget } from "../data/practiceHistory";

export type Exam = {
  id: string; startedAt: number; finishedAt?: number; level: number;
  status: "completed" | "expired" | "in-progress"; solved: number; attempted: number;
  tasks?: { id: number; solved: boolean }[];
};
export type Profile = {
  attempted: number; solved: number; bestLevel: number; history: Exam[];
  topics: { name: string; attempted: number; solved: number }[];
};
type OpenPractice = (target?: PracticeTarget) => void;
const statusLabels = { completed: "Completed", expired: "Time expired", "in-progress": "In progress" };
const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export function ExamHistory({ exams, onExam, onPractice }: {
  exams: Exam[]; onExam: () => void; onPractice: OpenPractice;
}) {
  const [filter, setFilter] = useState("all");
  const [limit, setLimit] = useState(5);
  const visible = exams.filter(exam => filter === "all" || exam.status === filter);
  return <section className="account-card account-detail-card">
    <header className="account-card-header history-header">
      <h2>Exam history</h2>
      {!!exams.length && <label>Show
        <select value={filter} onChange={event => { setFilter(event.target.value); setLimit(5); }}>
          <option value="all">All exams</option><option value="completed">Completed</option>
          <option value="expired">Time expired</option><option value="in-progress">In progress</option>
        </select>
      </label>}
    </header>
    {!exams.length ? <><p>No exams yet.</p><button className="trainer-action" type="button" onClick={onExam}>Start an exam</button></> :
      !visible.length ? <p>No exams match this filter.</p> :
      <ul className="exam-history">{visible.slice(0, limit).map(exam => <li key={exam.id}>
        <details>
          <summary>
            <span><strong>{date.format(exam.startedAt)}</strong><small>{statusLabels[exam.status]}</small></span>
            <span><strong>Level {exam.level}</strong><small>{exam.solved}/{exam.attempted} solved</small></span>
          </summary>
          {exam.finishedAt !== undefined && <p>Duration {Math.max(0, Math.round((exam.finishedAt - exam.startedAt) / 60000))} min</p>}
          {exam.tasks?.length ? <ul className="exam-task-list">{exam.tasks.map(task => {
            const problem = problems.find(p => p.id === task.id);
            return problem && <li key={task.id}>
              <span>{problem.title} <small>{task.solved ? "Solved" : "Unsolved"}</small></span>
              <button type="button" onClick={() => onPractice({ id: task.id })}>Practice <ArrowUpRight size={14} aria-hidden="true" /></button>
            </li>;
          })}</ul> : <p>No submitted tasks to review.</p>}
        </details>
      </li>)}</ul>}
    {visible.length > limit && <button type="button" className="profile-text-button" onClick={() => setLimit(n => n + 5)}>Show more exams</button>}
  </section>;
}

export function ProfileInsights({ profile, userId, onPractice }: {
  profile: Profile; userId: string; onPractice: OpenPractice;
}) {
  const history = readPracticeHistory(practiceHistoryKey(userId));
  const attempted = problems.filter(p => history[p.id]?.length);
  const solved = attempted.filter(p => history[p.id].some(entry => entry.status === "Accepted"));
  const solvedIds = new Set(solved.map(p => p.id));
  const recent = attempted.flatMap(p => history[p.id].map(entry => ({ ...entry, id: p.id, title: p.title })))
    .sort((a, b) => b.date - a.date).slice(0, 5);
  const weakTopics = [...profile.topics].filter(t => t.solved < t.attempted)
    .sort((a, b) => a.solved / a.attempted - b.solved / b.attempted).map(t => t.name);
  const examMisses = new Set(profile.history.flatMap(e => (e.tasks ?? []).filter(t => !t.solved).map(t => t.id)));
  const candidates = problems.filter(p => !solvedIds.has(p.id));
  const recommended: typeof candidates = [];
  for (const topic of Array.from(new Set([...weakTopics, ...Object.values(practiceTopics)]))) {
    const candidate = candidates.filter(p => practiceTopics[p.id] === topic && !recommended.includes(p))
      .sort((a, b) => Number(examMisses.has(b.id)) - Number(examMisses.has(a.id)))[0];
    if (candidate && !recommended.includes(candidate)) recommended.push(candidate);
    if (recommended.length === 3) break;
  }
  const milestones = [
    { title: "First exam solution", description: "Solve one exam task", earned: profile.solved > 0 },
    { title: "Exam finisher", description: "Complete an entire exam", earned: profile.history.some(e => e.status === "completed") },
    { title: "Practice starter", description: "Solve one practice task on this device", earned: solved.length > 0 },
    { title: "Practice regular", description: "Solve 10 practice tasks on this device", earned: solved.length >= 10 },
  ];
  return <>
    <div className="profile-insights-grid">
      <section className="account-card account-detail-card practice-insight">
        <header className="account-card-header"><h2><BookOpen size={19} aria-hidden="true" /> Practice</h2>
          <p>Progress saved on this device</p></header>
        <div className="practice-insight-count"><strong>{solved.length}</strong><span> / {problems.length} tasks solved</span></div>
        <progress aria-label="Practice tasks solved on this device" value={solved.length} max={problems.length} />
        <p>{attempted.length} tasks attempted</p>
        {recent.length > 0 && <ul className="recent-practice">{recent.map((entry, index) => <li key={entry.id + "-" + index}>
          <button type="button" onClick={() => onPractice({ id: entry.id })}>{entry.title}</button>
          <span>{entry.status} · {date.format(entry.date)}</span>
        </li>)}</ul>}
        <button type="button" className="profile-text-button" onClick={() => onPractice()}>Open practice <ArrowUpRight size={15} aria-hidden="true" /></button>
      </section>
      <section className="account-card account-detail-card">
        <header className="account-card-header"><h2><Target size={19} aria-hidden="true" /> Recommended tasks</h2>
          <p>Practice topics to review next</p></header>
        {recommended.length ? <ul className="recommended-tasks">{recommended.map(problem => <li key={problem.id}>
          <button type="button" onClick={() => onPractice({ id: problem.id })}>
            <span><strong>{problem.title}</strong><small>{practiceTopics[problem.id]}</small></span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </li>)}</ul> : <p>All practice tasks are solved on this device.</p>}
      </section>
    </div>
    <section className="account-card account-detail-card achievement-section">
      <header className="account-card-header"><h2><Award size={19} aria-hidden="true" /> Achievements</h2>
        <p>{milestones.filter(m => m.earned).length} of {milestones.length} earned</p></header>
      <ul className="achievement-list">{milestones.map(m => <li key={m.title} data-earned={m.earned || undefined}>
        <span className="achievement-icon">{m.earned ? <Check size={17} aria-hidden="true" /> : <Award size={17} aria-hidden="true" />}</span>
        <span><strong>{m.title}</strong><small>{m.description}</small><small>{m.earned ? "Earned" : "Locked"}</small></span>
      </li>)}</ul>
    </section>
  </>;
}
