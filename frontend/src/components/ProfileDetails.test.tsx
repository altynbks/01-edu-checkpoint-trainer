import { fireEvent, render, screen, within } from "@testing-library/react";
import { ExamHistory, ProfileInsights } from "./ProfileDetails";
import type { Profile } from "./ProfileDetails";
import { practiceHistoryKey } from "../data/practiceHistory";
import Practice from "./Practice";

const profile: Profile = {
  bestLevel: 2, solved: 1, attempted: 2,
  topics: [{ name: "Console output", solved: 1, attempted: 2 }],
  history: [
    { id: "one", startedAt: 1000, status: "expired", level: 2, solved: 1, attempted: 2,
      tasks: [{ id: 1, solved: true }, { id: 2, solved: false }] },
    { id: "two", startedAt: 2000, status: "completed", level: 10, solved: 10, attempted: 10 },
  ],
};

beforeEach(() => localStorage.clear());

test("filters exam history and opens a task for practice", () => {
  const onPractice = jest.fn();
  render(<ExamHistory exams={profile.history} onExam={jest.fn()} onPractice={onPractice} />);
  fireEvent.change(screen.getByLabelText("Show"), { target: { value: "expired" } });
  expect(screen.queryByText("Completed", { selector: "small" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByText("Time expired", { selector: "small" }));
  const tasks = screen.getByText("onlya").closest("li")!;
  fireEvent.click(within(tasks).getByRole("button", { name: "Practice" }));
  expect(onPractice).toHaveBeenCalledWith({ id: 2 });
});

test("uses device practice history for milestones and recommendations", () => {
  localStorage.setItem(practiceHistoryKey("user"), JSON.stringify({ 1: [{ status: "Accepted", date: 1000 }] }));
  const onPractice = jest.fn();
  render(<ProfileInsights profile={profile} userId="user" onPractice={onPractice} />);
  expect(screen.getByText(/of 4 earned/)).toHaveTextContent("3 of 4 earned");
  expect(screen.getByRole("progressbar", { name: "Practice tasks solved on this device" })).toHaveValue(1);
  const recommended = screen.getByText("Recommended tasks").closest("section")!;
  fireEvent.click(within(recommended).getByRole("button", { name: /onlya/ }));
  expect(onPractice).toHaveBeenCalledWith({ id: 2 });
});

test("opens a requested practice topic", () => {
  render(<Practice navigation={null} target={{ topic: "Strings and runes" }} />);
  expect(screen.getByLabelText("Go topic")).toHaveValue("Strings and runes");
  expect(screen.queryByRole("button", { name: /only1/ })).not.toBeInTheDocument();
});
