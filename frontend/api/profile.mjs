import { profile } from "../server/checkpoint.mjs";

export function GET(request) {
  return profile(request);
}
