import { catalog } from "./catalog.mjs";

export async function practice(request, judge) {
  const reply = (data, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "POST") return reply({ status: "Method not allowed" }, 405);
  let data;
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new Error();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 128 * 1024) { await reader.cancel(); throw new Error(); }
      chunks.push(Buffer.from(value));
    }
    data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch { return reply({ status: "Invalid submission" }, 400); }
  if (!Number.isInteger(data?.problemId) || !catalog[data.problemId - 1] ||
      typeof data.code !== "string" || !["run", "submit"].includes(data.mode)) {
    return reply({ status: "Invalid submission" }, 400);
  }
  try {
    const result = await judge({ problemId: data.problemId, code: data.code, mode: data.mode });
    return reply(result);
  } catch {
    return reply({ status: "The Go runner is temporarily unavailable" }, 503);
  }
}
