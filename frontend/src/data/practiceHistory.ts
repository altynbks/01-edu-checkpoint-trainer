import { problems } from "./problems";

export type PracticeEntry = { status: string; date: number };
export type PracticeHistory = Record<number, PracticeEntry[]>;
export type PracticeTarget = { id?: number; topic?: string };

export const practiceHistoryKey = (userId?: string) => "checkpoint.practice.history." + (userId || "guest");

export function readPracticeHistory(key: string): PracticeHistory {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const history: PracticeHistory = {};
    for (const problem of problems) {
      const entries = parsed[problem.id];
      if (Array.isArray(entries)) history[problem.id] = entries.filter((entry: PracticeEntry) =>
        entry && typeof entry.status === "string" && Number.isFinite(entry.date));
    }
    return history;
  } catch { return {}; }
}
