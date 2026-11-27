# Implementation Plan: AI Engineer Journey — Baseline Learning-Progress Tracker

**Branch**: `001-ai-engineer-journey` | **Date**: 2026-11-25 | **Spec**: [spec.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/spec.md)

**Input**: Feature specification from `/specs/001-ai-engineer-journey/spec.md`

## Summary

Build **AI Engineer Journey**, a dark-first, responsive, local-first personal AI engineering learning-progress tracker grounded strictly in `Track_A_Technical_AI_Curriculum 2.xlsx` (`T01`–`T12` Core Theory, `B01`–`B04` Optional Prerequisite Bridges, and `P01`–`P05` Practical Projects). The technical approach uses **Next.js (App Router)** with **React** and **strict TypeScript** (`strict: true`, `noImplicitAny: true`), **Tailwind CSS** + **Lucide Icons**, **Recharts** for interactive analytics, **Zod** for `unknown` boundary validation, and an **IndexedDB** (`idb`) persistence repository backed by a pure, deterministic domain engine (`1/17` unweighted core deliverable progress, independent `1/12` Theory and `1/5` Practical metrics, strict anti-fabrication, reversible XP/achievements, and previewed JSON export/import).

---

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`) on Node.js `v24.18.0` / React 19 + Next.js (App Router)

**Primary Dependencies**: `next`, `react`, `react-dom`, `tailwindcss`, `lucide-react`, `recharts`, `idb` (~1.2 kB IndexedDB wrapper), `zod` (runtime schema validation for storage & JSON import)

**Storage**: Browser-local **IndexedDB** (`ai-engineer-journey-db` / store `learner_state`) abstracted behind a typed `ProgressRepository` interface + versioned JSON backup export/import (`BackupEnvelope` v1)

**Testing**: `vitest` + `@testing-library/react` + `@testing-library/user-event` + `fake-indexeddb` + `vitest-axe` (unit, domain, validation, component & a11y tests) and `playwright` (browser refresh durability, E2E journeys, mobile/desktop viewports)

**Target Platform**: Modern evergreen desktop and mobile web browsers (`>= 320px` viewport width), fully functional locally/offline after initial bundle load

**Project Type**: Single-project Next.js App Router web application (client-side local-first state boundary)

**Performance Goals**: Sub-second initial local paint (`< 1s`), instantaneous client-side calculations (`< 10ms` across 17 core + 4 bridge deliverables and hundreds of study sessions), `60 FPS` UI interactions and chart transitions

**Constraints**: Zero paid APIs or external AI calls; zero fabricated historical metrics; zero credentials or external personal data transmission; WCAG 2.1 AA contrast (`>= 4.5:1` normal text, `>= 3:1` large text/graphics) and full keyboard navigation

**Scale/Scope**: Single personal learner profile; `12` core theory modules (`96` concepts), `4` optional bridges (`19` concepts), `5` practical projects (`18` acceptance checks), `7` primary views (`/`, `/roadmap`, `/projects`, `/bridges`, `/analytics`, `/achievements`, `/settings`)

---

## Constitution Check

*GATE: Evaluated before Phase 0 research and re-checked after Phase 1 design against [constitution.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/.specify/memory/constitution.md) (v2.0.0).*

| Principle / Gate | Pre-Design & Post-Design Compliance Check | Status |
|---|---|---|
| **I. User Experience First** | Responsive Next.js App Router shell with collapsible desktop sidebar, mobile bottom/drawer navigation (`>= 320px`), clear visual hierarchy, and Continue Learning card. | PASS |
| **II. Accurate Progress (Anti-Fabrication)** | Clean initial state (`0%`, `0 XP`, `0h`), zero seed/demo history, practical projects never auto-completed by theory completions. | PASS |
| **III. Modular Architecture & Clean TypeScript** | Strict `tsconfig.json` (`strict: true`, `noImplicitAny: true`), zero `any`, clean separation of `curriculum/`, `domain/`, `storage/`, `state/`, and `components/`. | PASS |
| **IV. Learning-Focused Curriculum Separation** | Explicit separation of `T01`–`T12` (Theory), `P01`–`P05` (Practical), and `B01`–`B04` (Optional Bridges excluded from `1/17` core progress). | PASS |
| **V. Progress Transparency & Activity Traceability** | Pure selectors derive all percentages (`1/17`, `1/12`, `1/5`), weekly hours, and XP directly from persisted concepts, checks, and timestamped `StudySession` records. | PASS |
| **VI. Privacy First & Local-First Storage** | IndexedDB local persistence only; zero remote auth, telemetry, or external network calls; explicit Import Preview and Reset confirmation gates. | PASS |
| **VII. Testability & Automated Verification** | Vitest pure-domain tests, React Testing Library UI/integration tests with `fake-indexeddb`, and Playwright browser refresh persistence tests planned across every feature. | PASS |
| **VIII. Accessibility & Inclusive Design** | WCAG 2.1 AA contrast tokens, ARIA progressbars/landmarks, keyboard focus trapping in Import Preview & Reset modals, and `axe-core` test assertions. | PASS |
| **IX. Minimal Dependencies & Zero Paid AI/API Lock-In** | Minimal dependency set (`idb`, `zod`, `lucide-react`, `recharts`) with zero external AI SDKs or paid APIs; persistence sits behind `ProgressRepository`. | PASS |
| **X. Craftsmanship & Visual Quality** | Dark-first SaaS visual system, SVG progress rings, meaningful Recharts visualizations with honest empty states, consistent design tokens. | PASS |

**Gate Result**: **ALL PASS** (Pre-Design and Post-Design). Zero constitutional violations.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-ai-engineer-journey/
├── plan.md                         # This implementation plan
├── research.md                     # Phase 0 architectural & tooling decisions + risks
├── data-model.md                   # Phase 1 entity schemas, state transitions, math & XP rules
├── quickstart.md                   # Phase 1 end-to-end validation scenarios & verification commands
├── contracts/
│   ├── progress-engine.md          # Pure domain selectors & analytics/gamification contracts
│   ├── storage-repository.md       # IndexedDB repository & export/import/reset contracts
│   └── backup-schema.json          # JSON Schema for versioned BackupEnvelope v1
└── tasks.md                        # Phase 2 output (/speckit-tasks — NOT created by /speckit-plan)
```

### Source Code (repository root)

*Existing Workspace State*: Currently contains `Track_A_Technical_AI_Curriculum 2.xlsx`, `.specify/` (Spec Kit v1.4.4 `agy` PowerShell scripts/templates), `.agents/skills/`, and `specs/001-ai-engineer-journey/`. The following Next.js App Router structure will be created during implementation:

```text
src/
├── app/                            # Next.js App Router pages & layout shell
│   ├── layout.tsx                  # Root layout, dark-first theme, fonts, LearnerStateProvider
│   ├── page.tsx                    # Learning Dashboard (/)
│   ├── roadmap/page.tsx            # Core Theory Roadmap T01–T12 (/roadmap)
│   ├── projects/page.tsx           # Progressive Practical Projects P01–P05 (/projects)
│   ├── bridges/page.tsx            # Optional Prerequisite Bridges B01–B04 (/bridges)
│   ├── analytics/page.tsx          # Theory vs Practical & time-series analytics (/analytics)
│   ├── achievements/page.tsx       # XP, Levels & Achievement cards (/achievements)
│   └── settings/page.tsx           # JSON Export, Import Preview & Confirmed Reset (/settings)
├── components/
│   ├── layout/                     # Responsive Sidebar, MobileNav, PageHeader, StorageErrorBanner
│   ├── shared/                     # Reusable SessionLogger and ModuleCard shared across views
│   ├── dashboard/                  # ProgressRing, SummaryStatCard, WeeklyPaceCard, ContinueLearningCard
│   ├── roadmap/                    # ConceptChecklist, NotesEditor, ResourceManager
│   ├── projects/                   # ProjectJourneyCard, AcceptanceChecklist, EvidenceForm
│   ├── analytics/                  # TheoryVsPracticalChart, WeeklyActivityChart, MonthlyActivityChart, BreakdownCharts
│   ├── gamification/               # LevelProgressBanner, AchievementCard, MilestoneBadge
│   └── data-management/            # WeeklyTargetForm, BackupControls, ImportPreviewDialog, ResetConfirmDialog
├── lib/
│   ├── curriculum/                 # Strongly typed read-only catalog from Track_A_Technical_AI_Curriculum 2.xlsx
│   │   ├── types.ts                # ModuleId, ProjectId, TheoryModuleDefinition, PracticalProjectDefinition
│   │   ├── theory-modules.ts       # T01–T12 exact definitions (96 concepts)
│   │   ├── bridge-modules.ts       # B01–B04 exact definitions (19 concepts) + awareness note
│   │   ├── practical-projects.ts   # P01–P05 exact definitions (18 checks) + progression note
│   │   └── index.ts                # Unified CurriculumCatalog export & lookup maps
│   ├── models/                     # Mutable LearnerState types & Zod runtime schemas
│   │   ├── state.ts                # LearnerState, ModuleProgressRecord, ProjectProgressRecord, StudySession
│   │   ├── backup.ts               # BackupEnvelope v1 schema & validation helpers (unknown -> typed)
│   │   └── initial-state.ts        # Clean 0% / 0 XP / 4h initial state factory
│   ├── domain/                     # Pure, deterministic business logic (zero React/DOM/IDB imports)
│   │   ├── dates.ts                # Local YYYY-MM-DD calendar week (Mon–Sun) & month helpers
│   │   ├── progress.ts             # 1/17 overall, 1/12 theory, 1/5 practical, 1/4 bridges, status derivation
│   │   ├── gamification.ts         # Deterministic XP, level tiers, anti-duplication, reversible achievements
│   │   ├── analytics.ts            # Weekly/monthly aggregation & completion breakdowns (zero fabrication)
│   │   └── import-preview.ts       # Current vs. backup diff summary calculator
│   └── storage/                    # Persistence abstraction & IndexedDB adapter
│       ├── repository.ts           # ProgressRepository interface + InMemoryRepository (for tests)
│       └── indexeddb-repository.ts # idb-backed IndexedDB persistence + corruption recovery
└── state/
    └── learner-state-context.tsx   # Client-side state hydration, actions, optimistic persistence

tests/
├── unit/                           # Pure domain, curriculum parity, XP/reversal, date & backup validation tests
├── integration/                    # React Testing Library + fake-indexeddb + axe-core accessibility tests
└── e2e/                            # Playwright browser refresh persistence, responsive 320px/desktop & flow tests
```

**Structure Decision**: Single Next.js App Router project with strict layered boundaries (`curriculum/` → `models/` → `domain/` → `storage/` → `state/` → `components/` + `app/`). Pure domain math and validation live outside React and browser APIs so every calculation is directly unit-testable and reusable across Dashboard, Analytics, Gamification, and Import Preview.

---

## Incremental Development Phases

### Phase 1: Project Scaffold, Tooling & Dark-First Design System
- Initialize Next.js (App Router) + React + TypeScript (`strict: true`, `noImplicitAny: true`) + Tailwind CSS + ESLint (`jsx-a11y` enabled) + `lucide-react`, `recharts`, `idb`, `zod`, Vitest, Testing Library, `fake-indexeddb`, `vitest-axe`, and Playwright.
- Define dark-first Tailwind CSS design tokens (surface hierarchy, WCAG 2.1 AA text/accent contrast pairs, focus ring utilities) and responsive sidebar/mobile navigation shell.

### Phase 2: Strongly Typed Curriculum, Data Models & Pure Domain Engine
- Encode the exact curriculum from `Track_A_Technical_AI_Curriculum 2.xlsx` (`T01`–`T12`, `B01`–`B04`, `P01`–`P05`, awareness note, progression note) in `src/lib/curriculum/`.
- Implement `LearnerState` models, `BackupEnvelope` Zod validation (`unknown` → typed), `initial-state.ts`, and pure domain calculators in `src/lib/domain/` (progress `1/17`, `1/12`, `1/5`, `1/4`; Monday–Sunday local weekly hours; Continue Learning recommendation; deterministic reversible XP & achievements; import diff preview).
- Write comprehensive **Phase 2 Unit Tests** verifying curriculum parity, progress math, weekly clamping, anti-fabrication, and XP reversal before building UI views.

### Phase 3: IndexedDB Persistence Layer & Client State Provider
- Implement `ProgressRepository` (`InMemoryRepository` for tests and `IndexedDbRepository` via `idb` for browser) with atomic single-document writes and schema-validated loads (`empty` / `ok` / `corrupted`).
- Implement `LearnerStateProvider` managing hydration, concept/check toggling, notes/resources/GitHub link mutations, study session logging/deletion, JSON export/import replacement, and confirmed reset.
- Verify persistence, corruption handling, and schema validation with **Integration Tests (`fake-indexeddb`)**.

### Phase 4: Core Views — Learning Dashboard, Theory Roadmap, Practical Projects & Optional Bridges
- Build Learning Dashboard (`/`): SVG progress rings (Overall `1/17`, Core Theory `1/12`, Practical `1/5`), status counts (`Completed` / `In Progress` / `Not Started`), Weekly Target (`4.0h`) / Actual / Remaining (`>= 0`) card, Continue Learning card, and Next Milestone card.
- Build Theory Roadmap (`/roadmap`): searchable/filterable `T01`–`T12` cards/drawers with concept checkboxes, module progress bars, notes editor, validated resource links, and study session logger.
- Build Practical Projects (`/projects`): progressive `P01`–`P05` journey with progression note, independent acceptance checks, notes, evidence summary, validated GitHub URL, and study session logger (strictly independent from Theory completion).
- Build Optional Prerequisite Bridges (`/bridges`): `B01`–`B04` independent tracking + "Awareness only" curriculum note.

### Phase 5: Gamification, Interactive Analytics & Data Management
- Build Gamification view (`/achievements`): XP & Level banner, 12 traceable achievement cards with progress indicators, locked/unlocked states, timestamps, and reversal behavior.
- Build Analytics view (`/analytics`): Recharts visualizations for Theory vs. Practical comparison, weekly hours vs. `4h` target, monthly learning hours, and per-module/per-project completion breakdowns with honest empty states.
- Build Data Management view (`/settings`): `WeeklyTargetForm` (`0.5`–`80` hours, default `4.0h`), JSON export download, schema-validated JSON import dropzone with **Import Preview modal** (current vs. backup vs. replacement impact + explicit confirm), and **Reset Progress confirmation dialog**.

### Phase 6: End-to-End Verification, Accessibility Audit & Hardening
- Run full test matrix (`tsc --noEmit`, ESLint + `jsx-a11y`, Vitest unit + integration + `axe-core`, Next.js production `build`, Playwright E2E including browser refresh durability, `320px` mobile & `1280px` desktop viewports, and zero-console-error checks).

---

## Test Strategy Matrix

| Feature Area | Unit Tests (`Vitest`) | Component / Integration Tests (`RTL` + `fake-indexeddb`) | E2E Browser Tests (`Playwright`) |
|---|---|---|---|
| **Curriculum Fidelity (`FR-001`–`FR-003`)** | Verify exact count & IDs (`12` Core, `4` Bridges, `5` Projects, `96`/`19`/`18` sub-items) and `0%` clean initial state. | Verify UI renders exact IDs/topics/acceptance checks on initial mount. | Verify fresh browser launch displays `0%` progress, `0h`, `17 Not Started`. |
| **Progress Math (`FR-004`–`FR-006`)** | Verify `1/17` mean formula, `1/12` Theory, `1/5` Practical, `B01`–`B04` exclusion, weekly Mon–Sun clamping (`max(0, 4 - actual)`), Continue Learning priority. | Verify dashboard rings, counts, and cards update immediately upon concept/check/session mutations. | Verify progress updates survive full page reload (`page.reload()`). |
| **Theory & Bridges (`FR-007`–`FR-009`, `FR-013`–`FR-014`)** | Verify status transitions (`Not Started` ↔ `In Progress` ↔ `Completed`), URL/duration validation. | Verify filter tabs, concept toggling, note saving, resource add/delete, and Bridge isolation. | Complete `B01` in browser and assert Core Progress stays `0%` across reload. |
| **Practical Projects (`FR-010`–`FR-012`)** | Verify Theory `T01`–`T12` at `100%` leaves `P01`–`P05` at `0%` (`Not Started`). | Verify acceptance checks, GitHub URL validation, evidence saving. | Verify `P01` progress + GitHub link persist across reload. |
| **Gamification (`FR-015`–`FR-017`)** | Verify XP weights, level thresholds, 10x toggle idempotence, XP & achievement reversal on uncheck/session delete. | Verify achievement cards lock/unlock accurately with traceable progress bars. | Verify XP & achievements survive refresh and revert when unchecked. |
| **Analytics (`FR-018`–`FR-019`)** | Verify weekly/monthly local-date binning and zero-history empty outputs. | Verify empty state messaging vs. populated Recharts series containers. | Verify Analytics renders cleanly on `320px` mobile and `1280px` desktop. |
| **Backup & Reset (`FR-020`–`FR-022`)** | Verify Zod schema rejects bad IDs, negative minutes, bad URLs, wrong `schemaVersion`; verify import preview diff counts. | Verify Export serialization, Import Preview comparison & confirm/cancel, Reset confirm/cancel, corrupted IDB warning. | Verify Export → Confirmed Reset (`0%`) → Import Preview → Confirmed Restore → Reload preserves 100% state. |
| **Accessibility & UX (`FR-023`)** | N/A | Run `vitest-axe` across all views + modal focus-trap & Escape key tests. | Verify keyboard-only navigation, visible focus, zero horizontal overflow at `320px`. |

---

## Dependencies & Technical Risks

- **Package Dependencies**: `next`, `react`, `react-dom`, `lucide-react`, `recharts`, `idb`, `zod`, `tailwindcss` (runtime/build); `typescript`, `vitest`, `@testing-library/react`, `@testing-library/user-event`, `fake-indexeddb`, `vitest-axe`, `@playwright/test`, `eslint` (dev/test). Zero external APIs or paid services.
- **Key Technical Risks** (detailed with mitigations in [research.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/research.md)):
  1. Curriculum drift from `Track_A_Technical_AI_Curriculum 2.xlsx` → mitigated by canonical typed catalog + automated parity test.
  2. SSR vs. IndexedDB hydration mismatch → mitigated by client-only state hydration shell.
  3. Recharts zero-width container warnings on mobile/tests → mitigated by fixed-height `min-w-0` wrappers and mounted guards.
  4. Local timezone off-by-one week/month binning → mitigated by explicit `YYYY-MM-DD` local date helpers.
  5. Corrupted IndexedDB or invalid JSON import → mitigated by `zod` validation on `unknown` inputs + non-destructive error recovery.

## Complexity Tracking

No constitution violations exist. Separating `curriculum/`, `models/`, `domain/`, `storage/`, and `components/` satisfies Constitution Principle III ("Modular Architecture & Clean TypeScript") and Principle VII ("Testability") directly.
