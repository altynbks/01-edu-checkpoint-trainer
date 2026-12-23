import { createRequire } from "node:module";

export const catalog = createRequire(import.meta.url)("./catalog.json");
