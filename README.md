# AI Engineer Journey

A local-first, dark-first personal AI engineering learning-progress tracker grounded in `Track_A_Technical_AI_Curriculum 2.xlsx`:

- **12 Core Theory Modules (`T01`–`T12`)** (`96` concepts) — tracked at `/roadmap`
- **5 Progressive Practical Projects (`P01`–`P05`)** (`18` acceptance checks) — tracked independently at `/projects`
- **4 Optional Prerequisite Bridges (`B01`–`B04`)** (`19` concepts + Awareness-only note) — isolated refresher track at `/bridges`
- **Learning Dashboard** (`/`) — unweighted `1/17` overall core progress, independent Theory (`1/12`) & Practical (`1/5`) rings, Monday–Sunday weekly target pace (`4.0h` default), Continue Learning target, XP, achievements, and study streak
- **Authentic Gamification** (`/achievements`) — deterministic, reversible XP, levels (`1`–`10`), study streaks, and 12 traceable achievements with zero duplicate-XP inflation
- **Learning Analytics** (`/analytics`) — Recharts visualizations for Theory vs. Practical comparison, weekly/monthly activity, per-deliverable breakdowns, and filterable Learning History (zero fabricated history)
- **Data & Settings** (`/settings`) — configurable weekly target (`0.5`–`80` hours), versioned JSON export, schema-validated JSON import with pre-overwrite Import Preview, and confirmed Reset Progress

---

## Prerequisites

- **Node.js**: `v24+` (tested on `v24.18.0`)
- **npm**: `v11+`
- Modern evergreen browser with IndexedDB enabled (zero paid APIs, external AI calls, or cloud accounts required)

---

## Local Setup & Development

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Verification, Testing & Production Build

Run static typechecking and ESLint (including `jsx-a11y` rules):

```bash
npm run typecheck
npm run lint
```

Run unit, domain, storage, and component/accessibility integration tests (Vitest + Testing Library + `fake-indexeddb` + `axe-core`):

```bash
npm run test:unit
```

Build the production application:

```bash
npm run build
```

Run Playwright end-to-end browser tests (automatically starts the production server on `http://127.0.0.1:3100` via `playwright.config.ts` after `npm run build`):

```bash
npm run test:e2e
```

> If Playwright browsers are not yet installed on a fresh machine, run `npx playwright install chromium` first.

Start the production server locally:

```bash
npm run start
```

---

## Creating & Restoring Backups

All learner progress is persisted locally in browser IndexedDB (`ai-engineer-journey-db`).

1. **Create a Backup**: Navigate to **Data & Settings** (`/settings`) and click **Export JSON Backup** to download `ai-engineer-journey-backup-YYYY-MM-DD.json` (`schemaVersion: 1`).
2. **Restore a Backup**: On `/settings`, select or drag-and-drop your `.json` backup file. The application validates the file against `BackupEnvelope` v1 rules, displays an **Import Backup Preview** comparing your current local progress with the backup, and replaces local data only after explicit confirmation.
3. **Reset Progress**: On `/settings`, click **Reset Progress** and confirm inside the dialog to return to the clean `0%` initial state.
