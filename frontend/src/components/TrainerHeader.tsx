import type { ReactNode } from "react";
import { Braces, Timer } from "lucide-react";

export function TrainerHeader({ navigation, children }: { navigation?: ReactNode; children?: ReactNode }) {
  return <header className="checkpoint-nav">
    <span className="trainer-mark" aria-hidden="true"><Braces size={22} strokeWidth={2} /></span>
    {navigation}
    {children && <div className="checkpoint-indicators">{children}</div>}
  </header>;
}

export function LevelProgress({ level, completed }: { level: number; completed: boolean }) {
  const total = 10;
  const solved = completed ? total : Math.min(total, Math.max(0, level - 1));
  return <div className="level-progress">
    <span className="level-label">Level {String(level).padStart(2, "0")}</span>
    <div className="level-track" role="progressbar" aria-label="Exam levels completed"
      aria-valuemin={0} aria-valuemax={total} aria-valuenow={solved}
      aria-valuetext={solved + " of " + total + " levels completed"}>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} data-state={index < solved ? "done" : index === solved ? "current" : undefined} />
      ))}
    </div>
  </div>;
}

export function ExamClock({ seconds, completed = false }: { seconds?: number; completed?: boolean }) {
  const time = seconds === undefined ? undefined :
    [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(part => String(part).padStart(2, "0")).join(":");
  const urgent = !completed && seconds !== undefined && seconds < 300;
  return <div className="exam-clock" data-urgent={urgent || undefined}>
    <Timer size={18} strokeWidth={1.75} aria-hidden="true" />
    <div className="exam-clock-reading">
      <span className="exam-clock-label">{completed ? "Exam status" : "Time remaining"}</span>
      {completed || time === undefined ? <span className="exam-clock-value">{completed ? "Complete" : "—"}</span> :
        <span className="exam-clock-value" role="timer" aria-label="Time remaining">{time}</span>}
    </div>
  </div>;
}
