# Tasks: AI Engineer Journey — Baseline Learning-Progress Tracker

**Input**: Design documents from `/specs/001-ai-engineer-journey/`
**Prerequisites**: [plan.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/plan.md), [spec.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/spec.md), [research.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/research.md), [data-model.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/data-model.md), [quickstart.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/quickstart.md), `contracts/`

**Tests**: Automated unit, integration/accessibility, and browser E2E tests are explicitly required by [constitution.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/.specify/memory/constitution.md) (Principles IV & VII) and [plan.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/plan.md). Test tasks are placed before implementation tasks within each user story phase.

**Organization**: Tasks are grouped by user story in priority order (`P1` stories first: US1, US2, US3, US7; followed by `P2` stories: US4, US5, US6) so each slice is independently implementable and testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story label (`[US1]`–`[US7]`, omitted in Setup, Foundational, and Polish phases)
- Every task includes exact file paths and cites `data-model.md` / `contracts/` where applicable.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Next.js App Router, strict TypeScript, Tailwind CSS dark-first tokens, and test tooling.

- [x] T001 Initialize Next.js App Router + React + strict TypeScript (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`) + Tailwind CSS project configuration in `package.json`, `tsconfig.json`, `next.config.ts`, and `tailwind.config.ts`
- [x] T002 Install core runtime dependencies (`lucide-react`, `recharts`, `idb`, `zod`) in `package.json` (depends on T001)
- [x] T003 Configure ESLint (`jsx-a11y`), Vitest (`vitest.config.ts`, `tests/setup.ts` with Testing Library, `fake-indexeddb`, `vitest-axe`), and Playwright (`playwright.config.ts`) and test/lint scripts in `package.json` (depends on T002)
- [x] T004 [P] Define dark-first Tailwind CSS design tokens, WCAG 2.1 AA contrast-checked semantic palette variables, and focus-visible utilities in `src/app/globals.css` (can run in parallel with T002–T003 after T001)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Strongly typed curriculum catalog, domain models, Zod validation, pure progress calculation engine, IndexedDB persistence layer, and responsive app shell.

**⚠️ CRITICAL**: No user story phase can begin until this phase is complete.

- [x] T005 [P] Define static curriculum TypeScript types (`TheoryModuleDefinition.id`, `TheoryModuleDefinition.path`, `TheoryModuleDefinition.order`, `TheoryModuleDefinition.topic`, `TheoryModuleDefinition.concepts`, `TheoryModuleDefinition.tools`, `PracticalProjectDefinition.id`, `PracticalProjectDefinition.order`, `PracticalProjectDefinition.title`, `PracticalProjectDefinition.sampleBuild`, `PracticalProjectDefinition.acceptanceChecks`, `PracticalProjectDefinition.relatedTheoryIds` per `data-model.md`) in `src/lib/curriculum/types.ts`
- [x] T006 [P] Encode all 12 core theory modules (`T01`–`T12`, 96 concepts) preserving exact workbook IDs, topics, concepts, and tools from `Track_A_Technical_AI_Curriculum 2.xlsx` in `src/lib/curriculum/theory-modules.ts`
- [x] T007 [P] Encode all 4 optional prerequisite bridge modules (`B01`–`B04`, 19 concepts) and the Awareness-only note from `Track_A_Technical_AI_Curriculum 2.xlsx` in `src/lib/curriculum/bridge-modules.ts`
- [x] T008 [P] Encode all 5 progressive practical projects (`P01`–`P05`, 18 acceptance checks) and the progression note from `Track_A_Technical_AI_Curriculum 2.xlsx` in `src/lib/curriculum/practical-projects.ts`
- [x] T009 Create unified `CurriculumCatalog` export and typed ID lookup maps in `src/lib/curriculum/index.ts` (depends on T005, T006, T007, T008)
- [x] T010 Define mutable learner state types and Zod schemas (`LearnerState.schemaVersion`, `LearnerState.settings`, `LearnerState.moduleProgress`, `LearnerState.projectProgress`, `LearnerState.studySessions`, `LearnerState.achievementUnlockTimestamps`, `LearnerState.lastUpdatedAt`; `ModuleProgressRecord.moduleId`, `ModuleProgressRecord.completedConceptIds`, `ModuleProgressRecord.notes`, `ModuleProgressRecord.resources`, `ModuleProgressRecord.updatedAt`; `ProjectProgressRecord.projectId`, `ProjectProgressRecord.verifiedCheckIds`, `ProjectProgressRecord.notes`, `ProjectProgressRecord.evidenceSummary`, `ProjectProgressRecord.githubUrl`, `ProjectProgressRecord.updatedAt`; `ResourceLink.id`, `ResourceLink.title`, `ResourceLink.url`, `ResourceLink.createdAt`; `StudySession.id`, `StudySession.targetType`, `StudySession.targetId`, `StudySession.date` with `.superRefine` rejecting `date > localToday()`, `StudySession.durationMinutes`, `StudySession.summaryNote`, `StudySession.createdAt`; `LearnerSettings.weeklyTargetHours` per `data-model.md`) in `src/lib/models/state.ts` (depends on T012)
- [x] T011 [P] Implement clean initial `LearnerState` factory (`0%` progress, `0` XP, `0` sessions, `weeklyTargetHours: 4`) in `src/lib/models/initial-state.ts`
- [x] T012 [P] Implement local timezone `YYYY-MM-DD` `localToday()`, Monday–Sunday calendar week, and `YYYY-MM` month utilities in `src/lib/domain/dates.ts`
- [x] T013 Implement pure progress & status derivation engine (`computeDashboardSummary`, `getModuleSnapshot`, `getProjectSnapshot`, `1/17` unweighted core deliverable average, `1/12` Theory, `1/5` Practical, `1/4` Bridges, weekly hour clamping, Continue Learning selector, and foundational curriculum `nextMilestone` selector independent of `US5` per `data-model.md` and `contracts/progress-engine.md`) in `src/lib/domain/progress.ts` (depends on T009, T010, T012)
- [x] T014 [P] Define `ProgressRepository` interface and `InMemoryRepository` test adapter per `contracts/storage-repository.md` in `src/lib/storage/repository.ts`
- [x] T015 Implement `idb`-backed `IndexedDbRepository` (`ai-engineer-journey-db`, atomic profile writes, `empty`/`ok`/`corrupted` validation recovery per `contracts/storage-repository.md`) in `src/lib/storage/indexeddb-repository.ts` (depends on T010, T011, T014)
- [x] T016 Implement `LearnerStateProvider` client context hydrating from `ProgressRepository` and exposing typed state mutations (including `updateWeeklyTargetHours`) in `src/state/learner-state-context.tsx` (depends on T013, T015)
- [x] T017 Build dark-first responsive navigation shell (`Sidebar`, `MobileNav`, `StorageErrorBanner`) and root layout wiring in `src/components/layout/AppShell.tsx` and `src/app/layout.tsx` (depends on T016)
- [x] T018 [P] Write foundational unit & integration tests verifying workbook parity (`T01`–`T12`, `B01`–`B04`, `P01`–`P05`), local date calculations, and `IndexedDbRepository` persistence/corruption recovery (`fake-indexeddb`) in `tests/unit/curriculum.test.ts` and `tests/integration/storage-repository.test.ts` (depends on T009, T012, T015; runs in parallel with T016–T017)

**Checkpoint**: Foundation ready — user story implementation can now begin in priority order.

---

## Phase 3: User Story 1 - View Learning Dashboard & Weekly Pace (Priority: P1) 🎯 MVP

**Goal**: Provide a dark-first, responsive Learning Dashboard displaying overall core progress (`1/17`), independent Theory (`1/12`) and Practical (`1/5`) progress, core status counts, `4.0h` weekly target vs. actual/remaining hours, Continue Learning card, and next milestone.

**Independent Test**: Open `/` with clean initial state (`0%`, `0.0h`, `17 Not Started`, Continue Learning pointing to `T01`) and after logging `2.5h` + partial progress in `T01`/`P01`; verify all rings, counts, clamped weekly hours, and keyboard/mobile layout pass without fabricated data.

### Tests for User Story 1

- [x] T019 [P] [US1] Write unit tests for `computeDashboardSummary` (`1/17` unweighted mean, `1/12` Theory, `1/5` Practical, `17`-item status counts, `max(0, weeklyTargetHours - actualWeeklyHours)` clamping, Continue Learning priority, and foundational curriculum `nextMilestone` selection) in `tests/unit/progress.test.ts`
- [x] T020 [P] [US1] Write component integration & `vitest-axe` accessibility tests for Dashboard clean initial state and active weekly pace rendering in `tests/integration/dashboard.test.tsx`

### Implementation for User Story 1

- [x] T021 [P] [US1] Build accessible SVG `ProgressRing` (`role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`) and `SummaryStatCard` components in `src/components/dashboard/ProgressRing.tsx` and `src/components/dashboard/SummaryStatCard.tsx`
- [x] T022 [P] [US1] Build `WeeklyPaceCard` (target, actual, non-negative remaining hours) and `ContinueLearningCard` (active/next deliverable & foundational curriculum `nextMilestone` independent of `US5`) in `src/components/dashboard/WeeklyPaceCard.tsx` and `src/components/dashboard/ContinueLearningCard.tsx`
- [x] T023 [US1] Implement Learning Dashboard page wiring `computeDashboardSummary` and dashboard cards in `src/app/page.tsx` (depends on T021, T022)

**Checkpoint**: User Story 1 (MVP Dashboard) is functional and independently testable.

---

## Phase 4: User Story 2 - Track Core Theory Roadmap (`T01`–`T12`) (Priority: P1)

**Goal**: Enable browsing all 12 core theory modules (`T01`–`T12`), filtering by status, checking off individual concepts, and saving per-module notes, resource links, and dated study time sessions.

**Independent Test**: Open `/roadmap`, verify `T01`–`T12` workbook data, toggle concepts in `T01` (`Not Started` → `In Progress` → `Completed`), save a note, resource URL, and study session, reload, and verify state persistence without affecting `P01`–`P05`.

### Tests for User Story 2

- [x] T024 [P] [US2] Write unit tests for module status transitions (`Not Started` ↔ `In Progress` ↔ `Completed`), `ResourceLink.url` validation, and `StudySession.durationMinutes` / `StudySession.date` validation (including rejecting future dates `> localToday()`) in `tests/unit/theory-roadmap.test.ts`
- [x] T025 [P] [US2] Write integration & `vitest-axe` accessibility tests for `/roadmap` search/status filtering, concept toggling, notes, resource add/delete, and session logging in `tests/integration/roadmap.test.tsx`

### Implementation for User Story 2

- [x] T026 [P] [US2] Build `ConceptChecklist` (`ModuleProgressRecord.completedConceptIds` per `data-model.md`) and `NotesEditor` (`ModuleProgressRecord.notes` per `data-model.md`) in `src/components/roadmap/ConceptChecklist.tsx` and `src/components/roadmap/NotesEditor.tsx`
- [x] T027 [P] [US2] Build `ResourceManager` (`ResourceLink.title`, `ResourceLink.url` per `data-model.md`) in `src/components/roadmap/ResourceManager.tsx` and shared `SessionLogger` (`StudySession.targetType`, `StudySession.targetId`, `StudySession.date`, `StudySession.durationMinutes`, `StudySession.summaryNote` per `data-model.md`) in `src/components/shared/SessionLogger.tsx`
- [x] T028 [US2] Build shared expandable `ModuleCard` component displaying ID, topic, concepts, tools, status badge, progress bar, and sub-panels in `src/components/shared/ModuleCard.tsx` (depends on T026, T027)
- [x] T029 [US2] Implement Core Theory Roadmap page (`/roadmap`) with status filter tabs (`All`, `Not Started`, `In Progress`, `Completed`) and search in `src/app/roadmap/page.tsx` (depends on T028)

**Checkpoint**: User Stories 1 and 2 work together and independently.

---

## Phase 5: User Story 3 - Track Progressive Practical Projects (`P01`–`P05`) (Priority: P1)

**Goal**: Present `P01`–`P05` as a progressive 5-step project journey where each acceptance check is verified independently alongside project notes, evidence summary, GitHub link, and study time—never auto-completed by Theory modules.

**Independent Test**: Mark `T01`–`T12` 100% complete and assert `P01`–`P05` remain `Not Started` (`0%`); then verify `2/3` checks on `P01`, save a GitHub URL and evidence summary, and confirm independent project progress and persistence.

### Tests for User Story 3

- [ ] T030 [P] [US3] Write unit tests verifying `T01`–`T12` completion never advances `P01`–`P05`, proportional acceptance-check progress, and `ProjectProgressRecord.githubUrl` validation in `tests/unit/practical-projects.test.ts`
- [ ] T031 [P] [US3] Write integration & `vitest-axe` accessibility tests for `/projects` progression view, acceptance-check toggling, GitHub link/evidence saving, and session logging in `tests/integration/projects.test.tsx`

### Implementation for User Story 3

- [ ] T032 [P] [US3] Build `AcceptanceChecklist` (`ProjectProgressRecord.verifiedCheckIds` per `data-model.md`) and `EvidenceForm` (`ProjectProgressRecord.notes`, `ProjectProgressRecord.evidenceSummary`, `ProjectProgressRecord.githubUrl` per `data-model.md`) in `src/components/projects/AcceptanceChecklist.tsx` and `src/components/projects/EvidenceForm.tsx`
- [ ] T033 [US3] Build `ProjectJourneyCard` combining sample build details, `AcceptanceChecklist`, `EvidenceForm`, and shared `SessionLogger` (`src/components/shared/SessionLogger.tsx`, `targetType: "project"`) in `src/components/projects/ProjectJourneyCard.tsx` (depends on T027, T032)
- [ ] T034 [US3] Implement Practical Projects page (`/projects`) displaying `P01`–`P05` and the workbook progression note in `src/app/projects/page.tsx` (depends on T033)

**Checkpoint**: All P1 curriculum tracking stories (Dashboard, Theory Roadmap, Practical Projects) are complete.

---

## Phase 6: User Story 7 - Manage Local Data via JSON Export, Import & Confirmed Reset (Priority: P1)

**Goal**: Provide versioned JSON export, schema-validated JSON import with a pre-overwrite Import Preview modal (comparing current vs. backup progress and impact + explicit confirm), and explicit-confirmation Reset Progress.

**Independent Test**: Record progress, export JSON, trigger Reset and cancel (data unchanged), trigger Reset and confirm (0% clean state), import the exported JSON, verify Import Preview metrics and cancel/confirm paths, and test malformed JSON rejection.

### Tests for User Story 7

- [ ] T035 [P] [US7] Write unit tests for `BackupEnvelope` v1 validation against `contracts/backup-schema.json`, malformed/unknown-ID rejection, future `StudySession.date > localToday()` rejection, `LearnerSettings.weeklyTargetHours` range (`0.5..80`) validation, and `computeImportPreview` diff summary in `tests/unit/backup-validation.test.ts`
- [ ] T036 [P] [US7] Write integration & `vitest-axe` accessibility tests for `WeeklyTargetForm` (`0.5..80` validation + Dashboard sync), JSON Export, Import Preview modal (cancel vs. explicit confirm), and Reset confirmation dialog in `tests/integration/data-management.test.tsx`

### Implementation for User Story 7

- [ ] T037 [P] [US7] Implement `BackupEnvelope` serialization and Zod validation (`unknown` input → validated `LearnerState` matching `contracts/backup-schema.json`, plus `.superRefine` rejecting `StudySession.date > localToday()` using `src/lib/domain/dates.ts`) in `src/lib/models/backup.ts`
- [ ] T038 [P] [US7] Implement pure `computeImportPreview` diff selector (`contracts/progress-engine.md`) in `src/lib/domain/import-preview.ts`
- [ ] T039 [P] [US7] Build accessible `ImportPreviewDialog` (current vs. backup vs. replacement impact summary) and `ResetConfirmDialog` modals with focus trap and Escape handling in `src/components/data-management/ImportPreviewDialog.tsx` and `src/components/data-management/ResetConfirmDialog.tsx`
- [ ] T040 [US7] Build `WeeklyTargetForm` (`LearnerSettings.weeklyTargetHours` per `data-model.md`, default `4.0`, range `0.5..80`) and `BackupControls` (Export JSON, Import file dropzone, Reset button) and implement `/settings` in `src/components/data-management/WeeklyTargetForm.tsx`, `src/components/data-management/BackupControls.tsx`, and `src/app/settings/page.tsx` (depends on T037, T038, T039)

**Checkpoint**: All P1 core requirements (including local-first data safety) are complete.

---

## Phase 7: User Story 4 - Track Optional Prerequisite Bridges (`B01`–`B04`) Independently (Priority: P2)

**Goal**: Provide a dedicated Optional Prerequisite Bridges section (`B01`–`B04`) plus the "Awareness only" curriculum note, completely isolated from Core Theory (`1/12`), Practical Projects (`1/5`), and Overall Core Progress (`1/17`).

**Independent Test**: Complete 100% of `B01` without logging hours and verify Bridges progress updates (`25%`) while Core Theory, Practical Projects, and Overall Core Progress remain `0%`.

### Tests for User Story 4

- [ ] T041 [P] [US4] Write unit and integration tests verifying `B01`–`B04` independent completion, Awareness-only note visibility, and zero impact on `1/17` Overall Core Progress in `tests/integration/bridges.test.tsx`

### Implementation for User Story 4

- [ ] T042 [US4] Implement Optional Prerequisite Bridges page (`/bridges`) reusing shared `ModuleCard` (`src/components/shared/ModuleCard.tsx`) for `B01`–`B04` with optional-track badge and Awareness-only callout in `src/app/bridges/page.tsx` (depends on T028)

**Checkpoint**: Optional Prerequisite Bridges track independently without distorting core metrics.

---

## Phase 8: User Story 5 - Earn Authentic Gamification XP, Levels & Achievements (Priority: P2)

**Goal**: Award XP, compute learner levels, and unlock 12 traceable achievements strictly from genuine activity, preventing duplicate XP on repeated toggles and reversing XP/achievements whenever qualifying items are unchecked or deleted.

**Independent Test**: Check `T01.c1`, toggle it 5 times (verify single XP award), uncheck it (verify XP deducted and `First Spark` reverts to locked), and verify level progression updates live.

### Tests for User Story 5

- [ ] T043 [P] [US5] Write unit tests for `evaluateGamification` (XP weights, level thresholds, 10x toggle idempotency, XP & achievement reversal on uncheck/session deletion per `data-model.md`) in `tests/unit/gamification.test.ts`
- [ ] T044 [P] [US5] Write integration & `vitest-axe` accessibility tests for `/achievements` level progress banner, locked/unlocked cards, and live reversal on undo in `tests/integration/achievements.test.tsx`

### Implementation for User Story 5

- [ ] T045 [US5] Implement pure `evaluateGamification` engine (XP calculation, level tiers, 12 traceable achievements per `data-model.md` and `contracts/progress-engine.md`) in `src/lib/domain/gamification.ts`
- [ ] T046 [US5] Synchronize deterministic `achievementUnlockTimestamps` updates (setting timestamp on unlock, clearing when unmet) inside `LearnerStateProvider` in `src/state/learner-state-context.tsx` (depends on T045)
- [ ] T047 [P] [US5] Build `LevelProgressBanner` and `AchievementCard` components (criteria, progress indicator, earned timestamp) in `src/components/gamification/LevelProgressBanner.tsx` and `src/components/gamification/AchievementCard.tsx`
- [ ] T048 [US5] Implement Gamification & Achievements page (`/achievements`) in `src/app/achievements/page.tsx` (depends on T046, T047)

**Checkpoint**: Authentic, non-duplicable, reversible gamification is live.

---

## Phase 9: User Story 6 - Inspect Learning Analytics Without Fabricated History (Priority: P2)

**Goal**: Provide interactive Recharts analytics comparing Theory vs. Practical progress, weekly hours vs. `4h` target, monthly learning activity, and module/project completion breakdowns—rendering honest empty states when no sessions exist.

**Independent Test**: Open `/analytics` with empty history (confirm zero simulated bars/weeks), log dated sessions for `T01` and `P01`, and verify chart datasets and screen-reader summaries match exact logged values.

### Tests for User Story 6

- [ ] T049 [P] [US6] Write unit tests for `computeAnalyticsSummary` (Theory vs. Practical split, Monday–Sunday weekly binning, `YYYY-MM` monthly binning, zero-history empty outputs per `contracts/progress-engine.md`) in `tests/unit/analytics.test.ts`
- [ ] T050 [P] [US6] Write integration & `vitest-axe` accessibility tests for `/analytics` honest empty states and Recharts visualization containers in `tests/integration/analytics.test.tsx`

### Implementation for User Story 6

- [ ] T051 [US6] Implement pure `computeAnalyticsSummary` aggregator (`contracts/progress-engine.md`) in `src/lib/domain/analytics.ts`
- [ ] T052 [P] [US6] Build responsive Recharts components (`TheoryVsPracticalChart`, `WeeklyActivityChart`, `MonthlyActivityChart`, `BreakdownCharts` with `min-w-0`, fixed heights, zero-state panels, and accessible summary captions) in `src/components/analytics/AnalyticsCharts.tsx`
- [ ] T053 [US6] Implement Analytics page (`/analytics`) wiring `computeAnalyticsSummary` and chart components in `src/app/analytics/page.tsx` (depends on T051, T052)

**Checkpoint**: All 7 user stories are implemented and independently tested.

---

## Phase 10: Polish & Cross-Cutting Verification

**Purpose**: Real browser persistence durability tests, responsive `320px`/desktop layout checks, and full Spec Kit quality gate execution.

- [ ] T054 [P] Write Playwright E2E suite verifying initial clean state, theory/practical independence, XP anti-duplication/reversal, JSON Export → Confirmed Reset → Import Preview → Restore, and IndexedDB durability across browser refresh in `tests/e2e/learning-journey.spec.ts`
- [ ] T055 [P] Write Playwright E2E responsive (`320px` mobile and `1280px` desktop) and keyboard-navigation / zero-horizontal-overflow test suite in `tests/e2e/responsive-a11y.spec.ts`
- [ ] T056 Run full verification gates (`npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run build`, `npm run test:e2e`) and validate all scenarios in `specs/001-ai-engineer-journey/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: `T001` → `T002` → `T003` sequentially (shared `package.json`); `T004` runs in parallel after `T001`.
- **Foundational (Phase 2)**: Depends on Phase 1 completion — **BLOCKS** all user story phases (`US1`–`US7`). Within Phase 2, `T010` depends on `T012` (`localToday()`); `T018` depends on `T009`, `T012`, and `T015` and runs in parallel with `T016`–`T017`.
- **P1 Stories (Phases 3–6)**:
  - **US1 (Dashboard)** and **US7 (Data Management)** depend only on Phase 2 (`nextMilestone` in `US1` is computed by foundational `progress.ts`, independent of `US5`).
  - **US2 (Theory Roadmap)** depends only on Phase 2 and produces shared `SessionLogger` (`T027`) and `ModuleCard` (`T028`).
  - **US3 (Practical Projects)** depends on Phase 2 and reuses shared `SessionLogger` (`T027` from `US2`) in `T033`.
- **P2 Stories (Phases 7–9)**:
  - **US4 (Optional Bridges)** depends on shared `ModuleCard` (`T028` from `US2`) in `T042`.
  - **US5 (Gamification)** depends on Phase 2 and hooks `evaluateGamification` into `LearnerStateProvider` (`T046`).
  - **US6 (Analytics)** depends on Phase 2 (`computeAnalyticsSummary` uses `StudySession` + curriculum catalogs).
- **Polish (Phase 10)**: Depends on completion of Phases 3–9.

### Parallel Opportunities

- **Phase 1**: `T004` runs in parallel with `T002`–`T003` after `T001`; `T002` and `T003` run sequentially to avoid `package.json` conflicts.
- **Phase 2**: `T005`, `T006`, `T007`, `T008`, `T011`, `T012`, `T014` run in parallel; `T018` runs in parallel with `T016`–`T017` once `T009`, `T012`, and `T015` finish.
- **Within every Story Phase**: Unit/integration tests (`[P]`) and independent leaf components (`[P]`) execute in parallel before page assembly.

---

## Parallel Example: User Story 1 (MVP)

```text
# Tests in parallel:
T019 [P] [US1] Unit tests in tests/unit/progress.test.ts
T020 [P] [US1] Integration & a11y tests in tests/integration/dashboard.test.tsx

# UI components in parallel:
T021 [P] [US1] ProgressRing + SummaryStatCard in src/components/dashboard/
T022 [P] [US1] WeeklyPaceCard + ContinueLearningCard in src/components/dashboard/
```

---

## Implementation Strategy

### MVP First (Phase 1 + Phase 2 + User Story 1)
1. Complete **Phase 1 (Setup)** and **Phase 2 (Foundational)** so curriculum data (`T01`–`T12`, `B01`–`B04`, `P01`–`P05`), pure `1/17` progress math, and IndexedDB persistence are solid and unit-tested.
2. Complete **Phase 3 (US1 Dashboard)** and validate the clean `0%` initial state, weekly `4.0h` pace, and Continue Learning card (`T01`).
3. Incrementally layer **US2 (Theory Roadmap)** → **US3 (Practical Projects)** → **US7 (Backup/Reset)** → **US4 (Bridges)** → **US5 (Gamification)** → **US6 (Analytics)** → **Phase 10 (Playwright E2E & Quality Gates)**.
