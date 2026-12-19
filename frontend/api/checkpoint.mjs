import { checkpoint } from "../server/checkpoint.mjs";

export function GET(request) {
  return checkpoint(request);
}

export function POST(request) {
  return checkpoint(request, true);
}
