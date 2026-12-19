import { attempt } from "../server/checkpoint.mjs";
import { judge } from "../server/judge.mjs";

export function POST(request) {
  return attempt(request, judge);
}
