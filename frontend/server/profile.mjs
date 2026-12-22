import { catalog } from "./catalog.mjs";

export const gradingVerdicts = new Set([
  "Accepted", "Wrong Answer", "Compilation Error", "Restricted Code",
  "Runtime Error", "Time Limit Exceeded", "Memory Limit Exceeded", "Output Limit Exceeded",
]);

export function examRecord(state, now = Date.now()) {
  const completed = state.index === state.path.length;
  const expired = !completed && state.expiresAt <= now;
  return {
    id: state.examId,
    startedAt: state.startedAt,
    finishedAt: completed ? state.completedAt : expired ? state.expiresAt : undefined,
    level: Math.min(state.index + 1, state.path.length),
    status: completed ? "completed" : expired ? "expired" : "in-progress",
    attempted: state.attempted ?? [],
    solved: state.path.slice(0, state.index),
  };
}

export function summarizeExams(exams) {
  const result = { bestLevel: 0, solved: 0, attempted: 0, topics: [], history: [] };
  const topics = new Map();
  for (const { attempted, solved, ...exam } of exams) {
    for (const id of attempted) {
      const name = catalog[id - 1].Topic;
      const topic = topics.get(name) ?? { name, attempted: 0, solved: 0 };
      topic.attempted++;
      if (solved.includes(id)) topic.solved++;
      topics.set(name, topic);
    }
    result.bestLevel = Math.max(result.bestLevel, exam.level);
    result.solved += solved.length;
    result.attempted += attempted.length;
    const solvedIds = new Set(solved);
    const taskIds = [...new Set([...solved, ...attempted])];
    result.history.push({ ...exam, solved: solved.length, attempted: attempted.length,
      tasks: taskIds.map(id => ({ id, solved: solvedIds.has(id) })) });
  }
  result.topics = [...topics.values()].sort((a, b) => a.name.localeCompare(b.name, "en"));
  return result;
}
