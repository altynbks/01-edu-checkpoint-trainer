import { Problem } from "./problems";

export function starterCode(problem: Problem): string {
  const signature = problem.description.match(
    /### Expected function[\s\S]*?```go\s*\n\s*(func[^\n{]+)\{/i,
  )?.[1]?.trim();

  if (!signature) return "package main\n\nfunc main() {\n}\n";

  return `package piscine\n\n${signature} {\n\tpanic("not implemented")\n}\n`;
}
