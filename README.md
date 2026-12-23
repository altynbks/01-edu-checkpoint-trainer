<p align="center">
  <img src="docs/readme/hero.svg" alt="Checkpoint Go — Go programming trainer" width="100%" />
</p>

<p align="center">
  <a href="https://checkpoint-go.vercel.app/"><strong>Open the trainer ↗</strong></a>
  &nbsp;·&nbsp; <a href="#features">Features</a>
  &nbsp;·&nbsp; <a href="#local-development">Local development</a>
  &nbsp;·&nbsp; <a href="#deployment">Deployment</a>
</p>

<p align="center">
  <img alt="Go 1.25" src="https://img.shields.io/badge/Go-1.25-00ADD8?logo=go&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img alt="Supabase" src="https://img.shields.io/badge/Auth-Supabase-3ECF8E?logo=supabase&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white" />
</p>

## About

Checkpoint Go is a Go training app inspired by the 01 Edu checkpoint experience. Work through a ten-level exam, practice individual exercises, and keep track of your progress. You can start as a guest or sign in to keep an account history.

<p align="center">
  <img src="docs/readme/workflow.svg" alt="Read the task, run your solution, then submit to pass the checkpoint" width="100%" />
</p>

## Features

- **Checkpoint exams** — Complete the assigned exercises in order. An accepted submission unlocks the next level.
- **Practice** — Choose an exercise, experiment with code, and review your results independently of the exam.
- **Go judging** — Check restricted imports and built-ins, hidden test cases, execution limits, and exact stdout including whitespace.
- **Accounts** — Sign in with GitHub or an email code through Supabase Auth. Guest progress remains tied to the browser.
- **Profile** — View exam history, best level, success rate, and topic statistics. Manage your avatar and account settings.
- **Leaderboard** — Opt in with a nickname to appear on the public board.

## How judging works

**Run** executes a standalone Go program and leaves exam progress unchanged. **Submit** applies the exercise rules and checks the hidden tests. The result includes a verdict without revealing hidden inputs or expected output.

The production runner uses a fresh network-disabled Vercel Sandbox per attempt. Runtime limits include a 3-second deadline, a 128 MiB memory allocation limit, and a combined 16 KiB output limit. Tasks that specify `--allow-builtin` permit Go built-ins and conversions to built-in types.

## Local development

Requirements are Go 1.25 or later, Node.js, and npm.

```sh
cd frontend
npm ci
npm run build
cd ../backend
go run .
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080). For frontend development, run `npm start` from `frontend/` while the Go server is running.

The local Go server stores guest progress in `backend/.checkpoint-data/`. Set `CHECKPOINT_DATA_DIR` to change the directory and `CHECKPOINT_WEB_DIR` to change the built frontend location. Clearing the checkpoint cookie starts a new guest path.

**Local execution is for trusted code.** The local Go runner runs with the server process permissions. Use the isolated production runner for untrusted submissions.

### Account configuration

1. Enable GitHub and Email providers in Supabase Auth. Register the callback URL shown in the GitHub provider settings.
2. Configure SMTP and use `{{ .Token }}` in the signup confirmation and magic-link email templates.
3. Set the app URL and allowed redirect URLs in Supabase, including `http://127.0.0.1:8080/` for local use.
4. Set the variables below in the server environment and in `frontend/.env.local` for the React build, then rebuild.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL for the server |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key for the server |
| `REACT_APP_SUPABASE_URL` | Supabase project URL for the frontend |
| `REACT_APP_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key for the frontend |

See the Supabase guides for [GitHub OAuth](https://supabase.com/docs/guides/auth/social-sign-in/auth-github), [email templates](https://supabase.com/docs/guides/auth/auth-email-templates), and [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## Deployment

The Vercel project root is `frontend/`. Production uses Upstash Redis for progress and a Vercel Sandbox snapshot for the Go runner.

1. Configure the Supabase variables above and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel.
2. From `frontend/`, link the project with `npx vercel link` and pull local environment variables with `npx vercel env pull .env.local`.
3. Run `npm ci`, then `node --env-file=.env.local scripts/create-go-snapshot.mjs`.
4. Set the printed `CHECKPOINT_GO_SNAPSHOT_ID` in the Production environment and deploy.

Recreate the snapshot when changing the Go version or the checker in `backend/judge`. The snapshot must contain `/opt/checkpoint/checkpoint-judge`.

### Project layout

```text
frontend/src/       React interface and editor
frontend/api/       Vercel API routes
frontend/server/    Authentication, judging, storage and leaderboard
backend/problems/   Go exercise catalog and test cases
backend/judge/      Go submission checker
supabase/           Database migrations
docs/readme/        README banners
```

### Checks

```sh
cd frontend
npm test -- --watchAll=false --runInBand
node --test server/account-settings.test.mjs server/checkpoint.test.mjs server/practice.test.mjs server/judge.test.mjs
npm run build
```

The server-only `frontend/server/catalog.json` is generated from `backend/problems`. After changing the catalog or task restrictions, run this from `backend/`:

```sh
go run ./cmd/checkpoint-catalog > ../frontend/server/catalog.json
```
