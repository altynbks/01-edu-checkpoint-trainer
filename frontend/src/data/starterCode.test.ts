import { problems } from "./problems";
import { starterCode } from "./starterCode";

test("provides a main program or the task's function signature", () => {
  expect(starterCode(problems[0])).toBe("package main\n\nfunc main() {\n}\n");
  expect(starterCode(problems[5])).toContain("package piscine\n\nfunc CheckNumber(arg string) bool {");

  for (const problem of problems) {
    const code = starterCode(problem);
    expect(code).not.toContain('panic("not implemented")');
    const expectedFunction = /### Expected function/i.test(problem.description);
    expect(code.startsWith(expectedFunction ? "package piscine\n" : "package main\n")).toBe(true);
    if (expectedFunction) {
      const signature = problem.description.match(/```go\s*\n\s*(func[^\n{]+)\{/i)?.[1]?.trim();
      expect(signature).toBeDefined();
      expect(code).toContain(signature + " {");
    }
  }
});
