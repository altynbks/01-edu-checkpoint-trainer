import { fireEvent, render, screen, within } from "@testing-library/react";
import Practice from "./Practice";

jest.mock("./Editor", () => (props: any) => <div>
  <button onClick={() => props.onResult({ status: "Wrong Answer" }, "submit")}>Fail submission</button>
  <button onClick={() => props.onResult({ status: "Accepted" }, "submit")}>Pass submission</button>
</div>);
jest.mock("./ResultBox", () => (props: any) => <div>{props.output?.status}</div>);

beforeEach(() => localStorage.clear());

test("filters tasks and preserves practice attempts when reopening", () => {
  render(<Practice navigation={null} />);
  fireEvent.change(screen.getByLabelText("Search tasks"), { target: { value: "only1" } });
  fireEvent.click(screen.getByRole("button", { name: /only1/ }));
  fireEvent.click(screen.getByText("Fail submission"));
  expect(screen.getByText(/Check edge cases/)).toBeTruthy();
  fireEvent.click(screen.getByText("Pass submission"));
  fireEvent.click(screen.getByText("Back to tasks"));
  fireEvent.keyDown(screen.getByRole("radio", { name: "All tasks" }), { key: "ArrowRight" });
  expect(screen.getByRole("radio", { name: "Solved" })).toHaveAttribute("aria-checked", "true");
  expect(within(screen.getByRole("list", { name: "Go tasks" })).getByText("Solved")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /only1/ }));
  expect(screen.getByText("Attempt history")).toBeTruthy();
  expect(screen.getAllByText("Wrong Answer").length).toBeGreaterThan(0);
});
