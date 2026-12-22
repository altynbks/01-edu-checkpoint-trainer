# 01 Edu Checkpoint Trainer

Write and run Go solutions through the original ten checkpoint levels. The server assigns one original exercise per level. It keeps your progress for this browser and unlocks the next level only when Submit passes the catalog and hidden tests. Run executes a standalone Go program and never advances the checkpoint.

## Start the application

Use Windows or Linux with Go 1.25 or later and Node.js with npm. From the repository root:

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

## Configure account sign-in

Guest exams work with the existing checkpoint storage. An account has its own exam and history. Signing out restores the guest checkpoint in this browser. The success rate counts tasks solved divided by distinct tasks submitted in each exam, summed over the account's exams. Retries and Run do not add to the denominator.

The trainer uses Supabase Auth to establish identity. Exam history stays in the application's Go data directory locally and in Upstash Redis on Vercel.

1. In Supabase, enable Email with confirmation and add the trainee site's URL to Authentication → URL Configuration. Allow the exact app origin with a trailing slash, including `http://127.0.0.1:8080/` for local testing.
2. Register a GitHub OAuth App using the callback URL shown in Supabase Authentication → Providers → GitHub, then enter its credentials there. Keep the GitHub secret in Supabase.
3. Configure custom SMTP in Supabase and use `{{ .Token }}` in the signup confirmation and magic-link email templates so both new and returning users receive a code.
4. In Vercel, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for the server. Set `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_PUBLISHABLE_KEY` to the same values for the React build. Use the publishable key. For local use, set the two server variables in the Go process environment and the two React variables in `frontend/.env.local`, then rebuild the frontend.
5. Verify that an account can sign in both ways, reload with the same exam, and see the previous guest exam after signing out. Use the same verified email to access the same Supabase account with GitHub and email.

[GitHub provider setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-github) · [Email templates](https://supabase.com/docs/guides/auth/auth-email-templates) · [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

## Deploy the frontend to Vercel

Use `frontend` as the Vercel project root, Node.js 24.x, and the Create React App preset. The frontend and checkpoint API use the same domain.

1. Connect a free Upstash Redis database to the Vercel project. Make `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` available to the Production deployment.
2. Link the Vercel project locally from `frontend` with `npx vercel link`, then run `npx vercel env pull .env.local` to obtain the project's local OIDC credentials. Run `npm ci` and `node --env-file=.env.local scripts/create-go-snapshot.mjs`.
3. Set the printed `CHECKPOINT_GO_SNAPSHOT_ID` in the Production environment, then deploy. Recreate the snapshot and redeploy when rotating the Go version or changing the checker in `backend/judge`. The current version requires a fresh snapshot that contains `/opt/checkpoint/checkpoint-judge`.

Each attempt creates a fresh sandbox from the Go snapshot with network access disabled. Redis stores progress outside the sandbox, and the API compares results against the test catalog outside the sandbox. The supported Vercel endpoints are `GET /api/checkpoint` and `POST /run`. After deployment, verify that the first endpoint returns JSON and that an accepted submission advances exactly one level, including after reloading.

Submit checks task-specific imports, package members and built-ins before compilation. A task with `--allow-builtin` permits Go built-ins and conversions to built-in types. Submit compares stdout byte for byte and returns a verdict without exposing hidden inputs, expected output, or solution output. Run executes a standalone program for experimentation under the same runtime limits. Each execution has a 3-second deadline, a 128 MiB memory allocation limit, and a combined 16 KiB output limit.

The server-only `frontend/server/catalog.json` is generated from `backend/problems`. Run `go run ./cmd/checkpoint-catalog > ../frontend/server/catalog.json` from `backend` whenever the tests or task restrictions change.
