# Domain Contract: Pure Progress, Analytics & Gamification Engine

**Feature**: `001-ai-engineer-journey` | **Layer**: `src/lib/domain/` (pure TypeScript, zero browser/DOM imports)

## 1. Responsibilities

The pure domain engine transforms `(CurriculumCatalog, LearnerState, ReferenceDate)` into deterministic read models consumed by UI views and tests. It MUST remain side-effect free and deterministic (`Constitution Principles II, III, V`).

---

## 2. Public Interfaces

### 2.1 Progress Summary Selector
- **Signature**: `computeDashboardSummary(catalog: CurriculumCatalog, state: LearnerState, referenceDate: LocalDateString): DashboardSummary`
- **Outputs**:
  - `overallCoreProgressPct: number` — arithmetic mean of all 17 core deliverables (`1/17` weight each; bridges excluded).
  - `coreTheoryProgressPct: number` — arithmetic mean of `T01`–`T12` (`1/12` weight each).
  - `practicalProgressPct: number` — arithmetic mean of `P01`–`P05` (`1/5` weight each).
  - `bridgesProgressPct: number` — arithmetic mean of `B01`–`B04` (`1/4` weight each; never included in `overallCoreProgressPct`).
  - `coreStatusCounts: { completed: number; inProgress: number; notStarted: number }` (`sum === 17`).
  - `theoryStatusCounts`, `practicalStatusCounts`, `bridgeStatusCounts`.
  - `weeklyTargetHours: number` (`4` initially).
  - `actualWeeklyHours: number` (Monday–Sunday local calendar week sum of `durationMinutes / 60`).
  - `remainingWeeklyHours: number` (`Math.max(0, weeklyTargetHours - actualWeeklyHours)`).
  - `continueLearningTarget: ContinueLearningTarget | null` (`T01` on clean initial state).
  - `nextMilestone: NextMilestoneInfo | null` (derived deterministically from foundational core curriculum milestones inside `progress.ts`, independent of `evaluateGamification`).

### 2.2 Module & Project Evaluators
- `getModuleSnapshot(moduleDef: TheoryModuleDefinition, state: LearnerState): ModuleSnapshot`
  - Returns `status` (`Not Started` | `In Progress` | `Completed`), `completedCount`, `totalCount`, `progressPct`, `totalLoggedMinutes`, `sessions[]`.
- `getProjectSnapshot(projectDef: PracticalProjectDefinition, state: LearnerState): ProjectSnapshot`
  - Returns `status` (`Not Started` | `In Progress` | `Completed`), `verifiedCount`, `totalCount`, `progressPct`, `totalLoggedMinutes`, `sessions[]`.
  - **Invariant**: Completing `T01`–`T12` MUST NEVER alter `getProjectSnapshot(...)`.

### 2.3 Analytics Aggregator
- `computeAnalyticsSummary(catalog: CurriculumCatalog, state: LearnerState, referenceDate: LocalDateString): AnalyticsSummary`
  - `theoryVsPractical`: `{ theoryPct, practicalPct, theoryHours, practicalHours, bridgeHours }`
  - `weeklyActivity`: Array of calendar weeks derived strictly from `studySessions` (if empty, returns `[]` + current week `0.0` baseline; zero fabricated historical bars).
  - `monthlyActivity`: Array of `YYYY-MM` aggregates derived strictly from `studySessions` (empty array when zero sessions).
  - `moduleCompletionBreakdown`: 12 entries (`T01`–`T12`) with ID, topic, completion %, and logged hours.
  - `projectCompletionBreakdown`: 5 entries (`P01`–`P05`) with ID, title, completion %, and logged hours.

### 2.4 Gamification Evaluator
- `evaluateGamification(catalog: CurriculumCatalog, state: LearnerState): GamificationSnapshot`
  - Computes `totalXp`, `currentLevel`, `levelTitle`, `xpForCurrentLevel`, `xpForNextLevel`, `xpToNextLevel`, and `achievements[]`.
  - **Invariant**: Toggling an item repeatedly produces identical `totalXp` when in the same final checked state; unchecking an item or deleting a session reverses its XP and revokes unmet achievements.

### 2.5 Backup Preview & Diff Calculator
- `computeImportPreview(catalog: CurriculumCatalog, currentState: LearnerState, incomingState: LearnerState): ImportPreviewSummary`
  - Compares current vs. incoming:
    - `current`: `{ overallCorePct, theoryCompletedCount, practicalCompletedCount, totalHours, totalXp, sessionCount }`
    - `incoming`: `{ overallCorePct, theoryCompletedCount, practicalCompletedCount, totalHours, totalXp, sessionCount }`
    - `impact`: delta indicators (`willOverwriteExistingProgress: boolean`, `xpDelta`, `hoursDelta`, `deliverablesDelta`, `exportedAt`).
