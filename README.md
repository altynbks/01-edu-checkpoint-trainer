# 01 Edu Checkpoint Trainer

Write and run Go solutions through the original ten checkpoint levels. The server assigns one original exercise per level. It keeps your progress for this browser and unlocks the next level only when Submit passes the original tests. Run executes a standalone Go program and never advances the checkpoint.

## Start the application

Use Go 1.25 or later and Node.js with npm. From the repository root:

```sh
cd frontend
npm ci
npm run build
cd ../backend
go run .
```

Open [127.0.0.1:8080](http://127.0.0.1:8080). The Go server serves the production frontend and runs submissions. During frontend development you can use `npm start` in `frontend/`. The development server proxies requests to port 8080.

The server stores anonymous progress in `backend/.checkpoint-data/` by default. Set `CHECKPOINT_DATA_DIR` to use another durable directory and `CHECKPOINT_WEB_DIR` if the built frontend is stored elsewhere. Clearing the browser's checkpoint cookie starts a new path at level one. Legacy browser-only progress is not imported.

The server listens on loopback by default. The existing Go runner executes submitted code with its process permissions. Use it locally with trusted code. A public deployment requires an isolated runner for untrusted submissions and durable storage for the checkpoint server.

## Deploy the frontend to Vercel

Use `frontend` as the Vercel project root, Node.js 24.x, and the Create React App preset. The frontend and checkpoint API use the same domain.

1. Connect a free Upstash Redis database to the Vercel project. Make `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` available to the Production deployment.
2. Link the Vercel project locally from `frontend` with `npx vercel link`, then run `npx vercel env pull .env.local` to obtain the project's local OIDC credentials. Run `npm ci` and `node --env-file=.env.local scripts/create-go-snapshot.mjs`.
3. Set the printed `CHECKPOINT_GO_SNAPSHOT_ID` in the Production environment, then deploy. Recreate the snapshot and redeploy when rotating the Go version or changing `scripts/check-source.go`.

Each attempt creates a fresh sandbox from the Go snapshot with network access disabled. Redis stores progress outside the sandbox, and the API compares results against the test catalog outside the sandbox. The supported Vercel endpoints are `GET /api/checkpoint` and `POST /run`. After deployment, verify that the first endpoint returns JSON and that an accepted submission advances exactly one level, including after reloading.

The server-only `frontend/server/catalog.json` is generated from `backend/problems`. Run `go run ./cmd/checkpoint-catalog > ../frontend/server/catalog.json` from `backend` whenever the original tests change.
