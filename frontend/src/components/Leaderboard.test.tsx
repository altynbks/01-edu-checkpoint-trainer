import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Leaderboard } from "./Leaderboard";

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

test("shows leading results and preserves ranks for the remaining entries", async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ entries: [
    { nickname: "Ada", solved: 8, rank: 1 }, { nickname: "Lin", solved: 8, rank: 1 },
    { nickname: "Sam", solved: 5, rank: 3 }, { nickname: "Jo", solved: 3, rank: 4 },
  ] }) });
  const onAccount = jest.fn();
  render(<Leaderboard signedIn={false} onAccount={onAccount} />);
  const leaders = await screen.findByRole("list", { name: "Leading results" });
  expect(within(leaders).getAllByText("Rank 01")).toHaveLength(2);
  expect(within(leaders).getByText("Sam")).toBeInTheDocument();
  expect(within(screen.getByRole("table")).getByText("Jo")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Sign in to join" }));
  expect(onAccount).toHaveBeenCalledTimes(1);
});

test("retries a failed leaderboard request and shows the empty state", async () => {
  globalThis.fetch = jest.fn().mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ entries: [] }) });
  render(<Leaderboard signedIn onAccount={jest.fn()} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await waitFor(() => expect(screen.getByText("No ranked results yet")).toBeInTheDocument());
});
