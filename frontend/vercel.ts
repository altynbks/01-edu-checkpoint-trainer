export const config = {
  outputDirectory: "build",
  functions: {
    "api/practice.mjs": { maxDuration: 120, includeFiles: "server/catalog.json" },
    "api/attempt.mjs": { maxDuration: 120, includeFiles: "server/catalog.json" },
    "api/checkpoint.mjs": { includeFiles: "server/catalog.json" },
    "api/leaderboard.mjs": { maxDuration: 20 },
    "api/profile.mjs": { includeFiles: "server/catalog.json" },
  },
  rewrites: [{ source: "/run", destination: "/api/attempt" }],
};
