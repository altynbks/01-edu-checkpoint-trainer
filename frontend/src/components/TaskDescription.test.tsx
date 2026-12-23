import { render, screen, within } from "@testing-library/react";
import TaskCard from "./TaskDescription";

test("renders task notes and keeps example whitespace", () => {
  const example = "  first line  \n\nlast line";
  const problem = {
    id: 1,
    title: "sample",
    description: "Read `input`.\n\n- First rule\n- Second rule\n\n### Usage\n\n```console\n" + example + "\n```",
  };
  render(<TaskCard problem={problem} rules={["--allow-builtin", "github.com/01-edu/z01.PrintRune"]} />);
  expect(screen.getByRole("heading", { name: "sample" })).toBeInTheDocument();
  const rules = screen.getByRole("complementary", { name: "Submit rules" });
  const [builtins, member] = within(rules).getAllByRole("listitem");
  expect(builtins).toHaveTextContent("--allow-builtin");
  expect(member).toHaveTextContent("github.com/01-edu/z01.PrintRune");
  expect(within(rules).queryByText("First rule")).not.toBeInTheDocument();
  expect(screen.getByText("Second rule")).toBeInTheDocument();
  expect(screen.getByLabelText("Console example").textContent).toBe(example);
});
