import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("@monaco-editor/react", () => ({
  __esModule: true,
  default: ({ onChange, value }: { onChange: (code: string) => void; value: string }) => (
    <textarea aria-label="Go code" value={value} onChange={(event) => onChange(event.target.value)} />
  ),
}));

const fetchFromBrowser = globalThis.fetch;

afterEach(() => {
  jest.useRealTimers();
  globalThis.fetch = fetchFromBrowser;
});

test("uses the server's current task and advances only after its Accepted result", async () => {
  jest.useFakeTimers();
  const response = (payload: unknown) => Promise.resolve({
    ok: true,
    headers: new Headers({ "Content-Type": "application/json" }),
    json: () => Promise.resolve(payload),
  } as Response);
  const first = { level: 1, problemId: 1, completed: false };
  const second = { level: 2, problemId: 6, completed: false };
  globalThis.fetch = jest.fn()
    .mockImplementationOnce(() => response(first))
    .mockImplementationOnce(() => response({ status: "Run Finished", checkpoint: first }))
    .mockImplementationOnce(() => response({ status: "Wrong Answer", checkpoint: first }))
    .mockImplementationOnce(() => response({ status: "Accepted", checkpoint: second }));

  localStorage.setItem("checkpoint.currentLevel", "9");
  try {
    render(<App />);
    await screen.findByText("Level 01");
    expect(screen.getByRole("textbox", { name: "Go code" })).toHaveValue("package main\n\nfunc main() {\n}\n");
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /review|demo/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Go code" }), { target: { value: "submission" } });

    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText("Run Finished");
    expect(screen.getByText("Level 01")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await screen.findByText("Wrong Answer");
    expect(screen.getByText("Level 01")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await screen.findByText("Accepted");
    act(() => jest.advanceTimersByTime(1200));
    expect(screen.getByText("Level 02")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "checknumber" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Go code" })).toHaveValue(
      'package piscine\n\nfunc CheckNumber(arg string) bool {\n\t// Write your code here\n}\n',
    );
    expect(globalThis.fetch).toHaveBeenLastCalledWith("/run", expect.objectContaining({
      body: JSON.stringify({ problemId: 1, code: "submission", mode: "submit" }),
    }));
    expect(localStorage.getItem("checkpoint.draft.legacy.1")).toBe("submission");
  } finally {
    localStorage.removeItem("checkpoint.currentLevel");
    localStorage.removeItem("checkpoint.draft.legacy.1");
  }
}, 20000);

test("reports a missing API when the host returns the frontend HTML", async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    headers: new Headers({ "Content-Type": "text/html; charset=utf-8" }),
  });

  render(<App />);
  await screen.findByText("The checkpoint API is unavailable on this site.");
  expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
});

test("restores a timed exam draft and can start a new exam after expiry", async () => {
  jest.useFakeTimers();
  const serverNow = Date.now();
  const first = { level: 1, problemId: 1, completed: false, serverNow, expiresAt: serverNow + 1000 };
  const fresh = { ...first, expiresAt: serverNow + 7200000 };
  const response = (position: typeof first) => Promise.resolve({
    ok: true,
    headers: new Headers({ "Content-Type": "application/json" }),
    json: () => Promise.resolve(position),
  } as Response);
  globalThis.fetch = jest.fn().mockImplementationOnce(() => response(first))
    .mockImplementationOnce(() => response(fresh));
  const draftKey = `checkpoint.draft.${first.expiresAt}.1`;
  localStorage.setItem(draftKey, "saved draft");
  try {
    render(<App />);
    expect(await screen.findByRole("textbox", { name: "Go code" })).toHaveValue("saved draft");
    act(() => jest.advanceTimersByTime(1250));
    expect(screen.getByRole("heading", { name: "Time expired" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Start new exam" }));
    expect(await screen.findByRole("textbox", { name: "Go code" })).toHaveValue("package main\n\nfunc main() {\n}\n");
    expect(globalThis.fetch).toHaveBeenLastCalledWith("/api/checkpoint", { method: "POST" });
  } finally {
    localStorage.removeItem(draftKey);
  }
});
