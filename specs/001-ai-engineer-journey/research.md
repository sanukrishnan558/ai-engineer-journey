# Phase 0 Research & Architectural Decisions: AI Engineer Journey

**Feature**: `001-ai-engineer-journey` | **Date**: 2026-11-25 | **Spec**: [spec.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/spec.md)

## 1. Existing Workspace & Spec Kit Inspection

- **Repository State**: Greenfield project root containing `Track_A_Technical_AI_Curriculum 2.xlsx`, `.specify/` (Spec Kit v1.4.4 with `agy` PowerShell integration), `.agents/skills/`, and `specs/001-ai-engineer-journey/`. No `package.json`, source directory, or test runner is installed yet.
- **Host Runtime**: Node.js `v24.18.0` and npm `11.16.0` are available locally.
- **Governance & Constraints**: [constitution.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/.specify/memory/constitution.md) (v2.0.0) mandates strict TypeScript (`strict: true`, `noImplicitAny: true`, zero `any`), local-first privacy, anti-fabrication, zero paid/external AI APIs, WCAG 2.1 AA accessibility, and full unit/integration/UI test coverage.

---

## 2. Technology & Architecture Decisions

### Decision 1: Next.js App Router with Client-Side Local-First State Boundary
- **Decision**: Use Next.js (App Router) with static-friendly route shells (`/`, `/roadmap`, `/projects`, `/bridges`, `/analytics`, `/achievements`, `/settings`) backed by a Client Component workspace provider (`'use client'`) that hydrates exclusively from browser local storage (`IndexedDB`) after mount.
- **Rationale**: IndexedDB only exists in browser execution contexts. Keeping server routes/layouts free of user state prevents hydration mismatches (`0%` SSR vs. hydrated user progress) while preserving Next.js App Router routing, metadata, font optimization, and fast code splitting.
- **Alternatives Considered**:
  - *Server-side SQLite/API routes*: Rejected because local-first browser persistence requires zero backend server dependency and instant offline-capable persistence, and Constitution Principle VI specifies browser-local storage initially.
  - *Single monolithic page with client tabs only*: Rejected because App Router route segments give clean URL deep-linking, semantic page titles, and modular code splitting per major view while sharing one responsive sidebar shell.

### Decision 2: IndexedDB Primary Persistence via Typed Repository Wrapper (`idb`) + Corruption-Safe Fallback
- **Decision**: Abstract persistence behind a `ProgressRepository` interface with an `IndexedDB` implementation using the lightweight `idb` wrapper (`~1.2 kB` gzipped, zero transitive dependencies), storing a versioned root state document (`schemaVersion: 1`) plus atomic writes, and providing an in-memory repository implementation for deterministic unit/component tests.
- **Rationale**:
  - Raw `IDBRequest` event APIs are verbose and error-prone. `idb` provides clean Promise-based transactions with strict TypeScript generics and minimal dependency footprint (Constitution Principle IX).
  - Storing a single normalized, versioned state document inside an IndexedDB object store (`ai-engineer-journey-db` / store `learner_state` / key `active_profile`) guarantees atomic updates across module completions, study sessions, and backup import replacement—eliminating partial multi-store write skew.
  - Separating `ProgressRepository` behind an interface lets Vitest tests run against an in-memory adapter or `fake-indexeddb`, while Playwright tests verify real browser IndexedDB survival across full page reloads.
- **Alternatives Considered**:
  - *LocalStorage only*: Rejected as primary store because synchronous `localStorage` blocks the main thread on large JSON writes, has tighter ~5 MB quotas if users write extensive project notes/logs, and the technical preference favors IndexedDB.
  - *Dexie.js*: Rejected because `idb` is far smaller, has zero extra query-engine weight for a single-user profile, and respects minimal dependency hygiene.

### Decision 3: Runtime Schema Validation with `zod` for `unknown` Storage & JSON Import Payloads
- **Decision**: Use `zod` to validate every payload read from `IndexedDB` or uploaded via JSON Import (`unknown` → parsed `BackupEnvelope` / `LearnerState`), combined with explicit semantic checks (valid curriculum IDs `T01`–`T12`, `B01`–`B04`, `P01`–`P05`; non-negative study durations; valid `http`/`https` resource & GitHub URLs; no future-dated/negative durations).
- **Rationale**: Constitution Principle II/III forbids `any` and requires `unknown` + runtime schema validation at untrusted boundaries (imported JSON files, corrupted browser storage). `zod` produces deterministic field-level error messages that drive accessible inline validation and safe import-rejection UX (`FR-021`).
- **Alternatives Considered**:
  - *Hand-written type guards only*: Rejected due to higher boilerplate and higher risk of missing nested field validations in versioned backup envelopes.

### Decision 4: Dark-First Tailwind CSS Design Tokens & Accessible Components
- **Decision**: Configure Tailwind CSS with a dark-first semantic palette (deep slate/obsidian surfaces, high-contrast neutral foregrounds meeting `>= 4.5:1` contrast, crisp cyan/emerald/amber semantic accents for Theory, Practical, and Optional Bridges), `lucide-react` icons, and custom SVG/ARIA-labeled progress rings (`role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`).
- **Rationale**: Tailwind utility classes + CSS custom properties keep bundle size lean, enforce consistent spacing/typography tokens (`Principle X`), and avoid heavy UI component library lock-in while letting us build accessible dialogs (confirmations for Reset and Import Preview with focus trapping and Escape handling).
- **Alternatives Considered**:
  - *Heavy component suites (MUI/Ant Design)*: Rejected due to bundle bloat and styling friction against a custom dark-first SaaS aesthetic.

### Decision 5: Recharts Integration in Responsive, Hydration-Safe Client Containers
- **Decision**: Render Recharts charts (`ResponsiveContainer`, `BarChart`, `PieChart`/`RadialBarChart`, `ComposedChart`) inside dedicated client chart components with fixed minimum container heights, accessible summary tables/captions for screen readers, and explicit empty-state UI when `studySessions.length === 0` and all deliverables are `0%`.
- **Rationale**: Recharts depends on DOM measurements (`ResizeObserver` / `getBoundingClientRect`), which can trigger zero-width warnings during initial SSR or non-measured renders. Wrapping charts in mounted client containers with explicit height classes prevents layout shift and ensures clean rendering on both `320px` mobile and desktop viewports.
- **Alternatives Considered**:
  - *Chart.js / D3 from scratch*: Rejected because Recharts was explicitly requested and integrates naturally with React declarative props and TypeScript.

### Decision 6: Deterministic XP, Leveling & Achievement Engine (Pure Function)
- **Decision**: Derive `totalXp`, `currentLevel`, and `achievements[]` purely from the current verified `LearnerState` via a deterministic evaluator function (`evaluateGamification(curriculum, state)`), rather than mutating an append-only XP counter on UI clicks.
- **Rationale**:
  - Directly satisfies `Q2: A` (`FR-016`): toggling the same checkbox 10 times can never grant duplicate XP, and unchecking a concept/acceptance criterion or deleting a study session automatically reverses its XP and revokes any achievement whose criteria are no longer satisfied.
  - Eliminates any possibility of state drift between dashboard completion counts and XP/achievements.
  - Note on `unlockedAt` timestamps: Each time a pure evaluation detects an achievement newly satisfied (or already satisfied and recorded in `achievementUnlockTimestamps`), it preserves the earliest qualifying timestamp while satisfied and clears it if the condition reverts to unsatisfied (`SC-004`).
- **Alternatives Considered**:
  - *Event-sourced XP ledger with compensating negative transactions*: Unnecessarily complex and prone to edge-case bugs during JSON import or partial edits compared to pure state derivation.

### Decision 7: Multi-Layer Testing Strategy (Unit, Component/Integration, A11y, & Browser E2E)
- **Decision**:
  - **Unit & Domain Tests**: `Vitest` covering 100% of pure progress math (`1/17`, `1/12`, `1/5`, `B01`–`B04` isolation, weekly clamping), XP/level/achievement derivation and reversal, curriculum integrity against `Track_A_Technical_AI_Curriculum 2.xlsx`, and `zod` backup import/export validation.
  - **Component & Integration Tests**: `Vitest` + `@testing-library/react` + `@testing-library/user-event` + `fake-indexeddb` + `vitest-axe` (or `axe-core`) testing interactive flows, import preview/confirmation, reset cancellation/confirmation, keyboard focus, and WCAG 2.1 AA checks.
  - **End-to-End Browser Persistence Tests**: `Playwright` running against the built Next.js app in Chromium to verify real `IndexedDB` persistence across full page refreshes, responsive `320px` mobile vs. `1280px` desktop layouts, Recharts rendering, and JSON export/import round-trips.
- **Rationale**: Satisfies all testing requirements (`Vitest` provides instant feedback for pure TypeScript & React; `Playwright` proves real browser refresh durability in IndexedDB and real viewport responsiveness).
- **Alternatives Considered**:
  - *Jest*: Rejected in favor of `Vitest` for native ESM/TypeScript speed and seamless React Testing Library support with Node 24.

---

## 3. Identified Dependencies & Technical Risks

| Risk / Dependency | Impact | Mitigation |
|---|---|---|
| **Curriculum Fidelity Drift** | Module IDs, concept counts, or acceptance checks could diverge from `Track_A_Technical_AI_Curriculum 2.xlsx`. | Store a canonical TypeScript curriculum catalog derived directly from the workbook plus a build/test parity check verifying exact IDs (`T01`–`T12`, `B01`–`B04`, `P01`–`P05`), titles, concept lists, and acceptance checks. |
| **Next.js App Router + IndexedDB Hydration Flash** | Rendering `0%` on SSR then jumping to saved progress causes visual flicker or hydration warnings. | Render a lightweight skeleton/loading shell until the client `LearnerStateProvider` resolves the initial IndexedDB read (`<50ms` locally), ensuring zero React hydration mismatches. |
| **Recharts SSR / Mobile Width Collapse** | Recharts emits console warnings or collapses to `0px` inside flex/grid items on mobile (`320px`). | Always give chart wrappers `min-w-0 w-full` and explicit responsive heights (`h-64 sm:h-72`), render charts only after client mount, and mock `ResizeObserver` cleanly in JSDOM tests. |
| **Timezone Boundary Bugs in Weekly/Monthly Analytics** | UTC vs. local date parsing (`new Date("2026-11-25")`) shifts dates backward in negative UTC offsets. | Store session dates as local ISO date strings (`YYYY-MM-DD`) and perform all Monday–Sunday week and `YYYY-MM` month calculations using explicit local calendar arithmetic (no UTC midnight coercion). |
| **Corrupted IndexedDB / Malformed JSON Import** | Manual tampering or bad JSON files could crash the app or erase existing progress. | Validate both storage reads and JSON imports through strict `zod` schemas before state replacement; recover gracefully with an explicit error banner and never overwrite unparseable storage without user action. |
| **WCAG 2.1 AA Contrast & Accessible Dialogs** | Custom dark-mode themes often fail muted-text contrast or focus trapping in confirmation modals. | Enforce explicit Tailwind contrast-checked color pairs (`>= 4.5:1` for body/muted text, `>= 3:1` for graphics/focus rings), native `<dialog>` or ARIA-compliant modal focus traps, and `axe-core` assertions in UI tests. |
