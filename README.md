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
