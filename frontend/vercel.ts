export const config = {
  outputDirectory: "build",
  functions: { "api/attempt.mjs": { maxDuration: 120, includeFiles: "server/catalog.json" } },
  rewrites: [{ source: "/run", destination: "/api/attempt" }],
};
