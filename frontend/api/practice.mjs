import { practice } from "../server/practice.mjs";
import { judge } from "../server/judge.mjs";

export function POST(request) {
  return practice(request, judge);
}
