# Fleet Management Application

A lightweight, automation-first Fleet Management Application: React/Vite/Tailwind frontend, an
Express/SQLite REST API, a Playwright test suite, and a Jira integration that lets Claude Code
drive development end-to-end from a Jira ticket to a passing test run or a filed bug.

## Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS (`frontend/`)
- **Backend**: Node.js + Express + TypeScript + better-sqlite3 (`backend/`)
- **Database**: SQLite file at `database/fleet.db` (created automatically on first run)
- **Tests**: Playwright (TypeScript), headless, HTML report, retry-once, screenshot-on-failure (`playwright/`)
- **Jira integration**: reusable REST API client/service (`jira/`)
- **Automation workflow**: orchestration script Claude Code drives (`scripts/workflow.js`)

## Project layout

```
backend/      Express REST API (vehicles, dashboard stats)
frontend/     React UI (CRUD, search, filter, dashboard)
database/     SQLite database file (gitignored)
playwright/   E2E test suite + HTML report config
jira/         Jira REST API client + bug/story service
scripts/      Claude-driven automation workflow
reports/      Generated Playwright HTML report (gitignored)
screenshots/  Failure screenshots captured by Playwright (gitignored)
docs/         Additional documentation
```

## Setup

1. Copy `.env.example` to `.env` and fill in your Jira credentials:

   ```
   JIRA_URL=https://your-domain.atlassian.net
   JIRA_PROJECT_KEY=KAN
   JIRA_USERNAME=you@example.com
   JIRA_API_TOKEN=your-jira-api-token
   ```

2. Install all dependencies:

   ```
   npm run install:all
   ```

   This installs `backend/`, `frontend/`, `playwright/`, `jira/`, and `scripts/` separately —
   each is its own Node project with its own `package.json`.

## Running the app

```
npm run dev:backend    # http://localhost:4000
npm run dev:frontend   # http://localhost:5173
```

The frontend reads `VITE_API_BASE_URL` from the root `.env` (defaults to
`http://localhost:4000/api`).

## Building

```
npm run build      # builds backend, frontend, and the jira service
npm run lint        # lints backend and frontend
```

## Running tests

```
npm test
```

Runs the Playwright suite headlessly against the backend and frontend (Playwright starts both
automatically via its `webServer` config if they aren't already running). Results:

- HTML report: `reports/html/index.html`
- Failure screenshots: `screenshots/`

Critical journeys covered: add/edit/delete vehicle, assign driver, update status, search, filter,
and data persistence after refresh.

## Vehicle data model

| Field               | Notes                                                  |
| -------------------- | ------------------------------------------------------- |
| id                   | UUID, server-generated                                  |
| name                 | required                                                 |
| registrationNumber   | required, unique                                         |
| vehicleType          | Truck / Van / Car / Bus / Motorcycle                     |
| assignedDriver       | nullable                                                 |
| status               | Available / In Service / Under Maintenance               |
| lastUpdated          | ISO timestamp, set automatically on create/update         |

## Jira integration (`jira/`)

`jira/src/jiraService.ts` exposes:

- `createBugTicket(input)` — creates `[AUTO][PLAYWRIGHT] Failed Scenario - <name>` issues with the
  required template (scenario, expected/actual result, error logs, screenshot path, execution
  time, environment), attaches the screenshot if present, links to a story/task via `linkedIssueKey`,
  and **prevents duplicates** by searching for an existing open ticket with the same scenario
  summary before creating a new one.
- `markStoryDone(issueKey)` — transitions an issue to its `Done` status.

This project's Jira instance has no native "Bug" issue type configured, so the service falls back
to "Task" automatically and logs a warning when that happens. If you add a "Bug" issue type to the
project later, no code changes are needed.

Credentials are read from the root `.env` (never committed) via `jira/src/config.ts`.

## Claude Code automation workflow (`scripts/workflow.js`)

This is the orchestration Claude Code drives per Jira ticket:

```
node scripts/workflow.js test
```

Runs the Playwright suite once. Exit code `0` = pass, `1` = fail. On failure it writes structured
details (scenario, error, stack trace, screenshot path, duration) to `reports/last-failure.json`.

```
node scripts/workflow.js report pass <STORY-KEY>
node scripts/workflow.js report fail <STORY-KEY>
```

After Claude's analyze-and-fix loop concludes, this reports the outcome to Jira: marks the story
`Done`, or files a deduplicated bug ticket linked to the story using the last captured failure.

The actual "analyze the issue and apply one fix" step is performed by Claude Code itself reading
`reports/last-failure.json` — a static script cannot understand or repair arbitrary application
bugs. The intended loop:

1. `node scripts/workflow.js test`
2. If it fails, Claude reads `reports/last-failure.json`, applies one fix, reruns step 1.
3. If it still fails: `node scripts/workflow.js report fail <STORY-KEY>`
   If it passes: `node scripts/workflow.js report pass <STORY-KEY>`

## Environment variables

See `.env.example` for the full list: Jira credentials, backend port, database path, and the
frontend's API base URL.
