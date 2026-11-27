# Data Model & Progress Calculation Specification: AI Engineer Journey

**Feature**: `001-ai-engineer-journey` | **Date**: 2026-11-25 | **Spec**: [spec.md](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/spec.md)

## 1. Domain Separation

The data layer separates **Static Curriculum Definitions** (bundled, immutable reference data from `Track_A_Technical_AI_Curriculum 2.xlsx`) from **Mutable Learner State** (persisted locally in IndexedDB and portable via JSON Backup).

```text
Static Curriculum Catalog (Read-Only)
├── Core Theory Modules: T01..T12 (12 modules, 96 total concepts)
├── Optional Bridges:    B01..B04 (4 modules, 19 total concepts)
├── Practical Projects:  P01..P05 (5 projects, 18 total acceptance checks)
└── Reference Notes:     Progression note + Awareness-only topics

Mutable Learner State (IndexedDB & BackupEnvelope)
├── schemaVersion: number (1)
├── settings: { weeklyTargetHours: 4 }
├── moduleProgress: Record<ModuleId, ModuleProgressRecord>   // T01..T12, B01..B04
├── projectProgress: Record<ProjectId, ProjectProgressRecord> // P01..P05
├── studySessions: StudySession[]
├── achievementUnlockTimestamps: Record<AchievementId, string>
└── lastUpdatedAt: string (ISO 8601)
```

---

## 2. Core Entities & Field Rules

### 2.1 Static Curriculum Entities

#### `TheoryModuleDefinition` (`T01`–`T12` and `B01`–`B04`)
| Field | Type / Format | Constraints & Notes |
|---|---|---|
| `id` | `ModuleId` (`"T01"`..`"T12"` \| `"B01"`..`"B04"`) | Unique, matches workbook ID exactly |
| `path` | `"core"` \| `"bridge"` | `"Core"` (`T01`–`T12`) or `"Optional bridge"` (`B01`–`B04`) |
| `order` | `number` (`1..12` or `1..4`) | Preserves workbook sequence |
| `topic` | `string` | Exact workbook "Technical topic" |
| `concepts` | `ConceptItem[]` | Ordered `{ id: string; label: string }` (e.g., `T01.c1`..`T01.c9`) |
| `tools` | `string[]` | Exact semicolon-split "Tools / technologies" |

**Exact Concept Counts per Module** (from `Track_A_Technical_AI_Curriculum 2.xlsx`):
- Core (`96` total concepts across `12` modules): `T01` (`9`), `T02` (`6`), `T03` (`7`), `T04` (`8`), `T05` (`7`), `T06` (`8`), `T07` (`7`), `T08` (`9`), `T09` (`6`), `T10` (`9`), `T11` (`10`), `T12` (`10`).
- Bridges (`19` total concepts across `4` modules): `B01` (`4`), `B02` (`5`), `B03` (`5`), `B04` (`5`).

#### `PracticalProjectDefinition` (`P01`–`P05`)
| Field | Type / Format | Constraints & Notes |
|---|---|---|
| `id` | `ProjectId` (`"P01"`..`"P05"`) | Unique, matches workbook ID exactly |
| `order` | `number` (`1..5`) | Sequential progressive journey |
| `title` | `string` | Exact workbook "Project" title |
| `sampleBuild` | `string` | Exact workbook "Sample build" description |
| `acceptanceChecks` | `AcceptanceCheckItem[]` | Ordered `{ id: string; label: string }` (e.g., `P01.ac1`..`P01.ac3`) |
| `relatedTheoryIds` | `ModuleId[]` | Informational reference only; **never** auto-completes project |

**Exact Acceptance Check Counts per Project** (`18` total across `5` projects):
- `P01` (`3`), `P02` (`4`), `P03` (`3`), `P04` (`4`), `P05` (`4`).

---

### 2.2 Mutable Learner State Entities

#### `LearnerState` (Root Profile Document)
| Field | Type / Format | Validation & Initial Value |
|---|---|---|
| `schemaVersion` | `number` | Constant `1` |
| `settings` | `LearnerSettings` | Initial `{ weeklyTargetHours: 4 }` |
| `moduleProgress` | `Record<ModuleId, ModuleProgressRecord>` | Initialized for all `T01`–`T12` and `B01`–`B04` |
| `projectProgress` | `Record<ProjectId, ProjectProgressRecord>` | Initialized for all `P01`–`P05` |
| `studySessions` | `StudySession[]` | Initial `[]` |
| `achievementUnlockTimestamps` | `Record<AchievementId, string>` | Initial `{}`; ISO 8601 timestamps for currently unlocked achievements only |
| `lastUpdatedAt` | `string` | ISO 8601 timestamp |

#### `ModuleProgressRecord`
| Field | Type / Format | Validation & Initial Value |
|---|---|---|
| `moduleId` | `ModuleId` | Must exist in `T01..T12` or `B01..B04` |
| `completedConceptIds` | `string[]` (deduplicated) | Initial `[]`; every ID must belong to `module.concepts` |
| `notes` | `string` | Initial `""`; trimmed max length `20,000` chars |
| `resources` | `ResourceLink[]` | Initial `[]` |
| `updatedAt` | `string \| null` | ISO timestamp or `null` when untouched |

#### `ProjectProgressRecord`
| Field | Type / Format | Validation & Initial Value |
|---|---|---|
| `projectId` | `ProjectId` | Must exist in `P01..P05` |
| `verifiedCheckIds` | `string[]` (deduplicated) | Initial `[]`; every ID must belong to `project.acceptanceChecks` |
| `notes` | `string` | Initial `""`; max `20,000` chars |
| `evidenceSummary` | `string` | Initial `""`; max `10,000` chars |
| `githubUrl` | `string` | Initial `""`; if non-empty, MUST parse as valid `http:` or `https:` URL |
| `updatedAt` | `string \| null` | ISO timestamp or `null` when untouched |

#### `ResourceLink`
| Field | Type / Format | Validation |
|---|---|---|
| `id` | `string` | Non-empty unique ID |
| `title` | `string` | Required non-empty trimmed string (`1..160` chars) |
| `url` | `string` | Required valid `http:` or `https:` URL |
| `createdAt` | `string` | ISO 8601 timestamp |

#### `StudySession`
| Field | Type / Format | Validation |
|---|---|---|
| `id` | `string` | Non-empty unique ID |
| `targetType` | `"theory"` \| `"project"` \| `"bridge"` | Must match `targetId` category |
| `targetId` | `ModuleId \| ProjectId` | Valid ID (`T01`–`T12`, `P01`–`P05`, or `B01`–`B04`) |
| `date` | `string` | Strict local calendar date `YYYY-MM-DD`; runtime Zod `.superRefine` MUST reject future-dated sessions (`date > localToday()`) |
| `durationMinutes` | `number` | Integer `1..1440` (positive minutes; `0` or negative rejected) |
| `summaryNote` | `string` | Optional string (`0..1000` chars) |
| `createdAt` | `string` | ISO 8601 timestamp |

#### `LearnerSettings`
| Field | Type / Format | Initial & Validation |
|---|---|---|
| `weeklyTargetHours` | `number` | Default `4`; positive finite number (`0.5..80`) |

---

## 3. State Transitions

### 3.1 Module & Project Status Derivation (Pure, Deterministic)

Status is **derived** from verified state (never stored independently where it could drift out of sync):

- For any Theory or Bridge Module $m$:
  - Let $c = |\text{completedConceptIds}|$, $N = |\text{concepts}|$, and $s = |\text{studySessions targeting } m|$.
  - **`Completed`**: $c = N$ (all concepts completed).
  - **`In Progress`**: $(0 < c < N)$ OR $(c = 0 \text{ and } (s > 0 \text{ or } \text{notes.trim()} \neq "" \text{ or } |\text{resources}| > 0))$.
  - **`Not Started`**: $c = 0$ and $s = 0$ and $\text{notes.trim()} = ""$ and $|\text{resources}| = 0$.
  - *Reversibility*: Unchecking a concept when $c = N$ immediately reverts status from `Completed` to `In Progress`.

- For any Practical Project $p$:
  - Let $v = |\text{verifiedCheckIds}|$, $M = |\text{acceptanceChecks}|$, and $s = |\text{studySessions targeting } p|$.
  - **`Completed`**: $v = M$ (all acceptance checks verified).
  - **`In Progress`**: $(0 < v < M)$ OR $(v = 0 \text{ and } (s > 0 \text{ or } \text{notes.trim()} \neq "" \text{ or } \text{evidenceSummary.trim()} \neq "" \text{ or } \text{githubUrl.trim()} \neq ""))$.
  - **`Not Started`**: $v = 0$ and $s = 0$ and no notes/evidence/GitHub link recorded.
  - *Independence Guard*: Completing `T01`–`T12` has **zero** effect on any `ProjectProgressRecord`.

---

## 4. Exact Progress & Weekly Hour Calculations

Let `roundPct(x)` format percentages cleanly (storing exact floating values internally and displaying rounded integers or 1-decimal where appropriate; e.g., `Math.round(x * 100)` or `Number((x * 100).toFixed(1))` consistently across cards).

1. **Per-Deliverable Completion Fraction** ($f_d \in [0, 1]$):
   - Theory module $m \in \{T01\dots T12\}$:
     $$f_m = \frac{|\text{completedConceptIds}_m|}{|\text{concepts}_m|}$$
   - Practical project $p \in \{P01\dots P05\}$:
     $$f_p = \frac{|\text{verifiedCheckIds}_p|}{|\text{acceptanceChecks}_p|}$$
   - Optional Bridge $b \in \{B01\dots B04\}$:
     $$f_b = \frac{|\text{completedConceptIds}_b|}{|\text{concepts}_b|}$$

2. **Overall Core Learning Progress** (`FR-005`, Q1 Option C):
   - Unweighted arithmetic mean across all **17 core deliverables** ($T01\dots T12$ and $P01\dots P05$); equal weight `1/17` per deliverable; Bridges `B01`–`B04` excluded:
     $$\text{OverallCoreProgress} = \frac{1}{17} \left( \sum_{m \in \{T01\dots T12\}} f_m + \sum_{p \in \{P01\dots P05\}} f_p \right) \times 100\%$$

3. **Independent Core Theory Progress**:
   $$\text{CoreTheoryProgress} = \frac{1}{12} \sum_{m \in \{T01\dots T12\}} f_m \times 100\%$$

4. **Independent Practical Progress**:
   $$\text{PracticalProgress} = \frac{1}{5} \sum_{p \in \{P01\dots P05\}} f_p \times 100\%$$

5. **Independent Optional Bridges Progress** (displayed only in Bridges view / bridge summary):
   $$\text{BridgesProgress} = \frac{1}{4} \sum_{b \in \{B01\dots B04\}} f_b \times 100\%$$

6. **Weekly Learning Hours**:
   - Current week window: local Monday `00:00:00` through local Sunday `23:59:59` (`YYYY-MM-DD` comparison in local timezone).
   - $\text{ActualWeeklyHours} = \frac{1}{60} \sum_{\text{session in current week}} \text{durationMinutes}$ (includes logged study across `theory`, `project`, and `bridge` sessions).
   - $\text{RemainingWeeklyHours} = \max(0, \text{weeklyTargetHours} - \text{ActualWeeklyHours})$.

7. **Core Status Breakdown Counts**:
   - Count across the 17 core deliverables (`T01`–`T12` + `P01`–`P05`):
     - `completedCount`, `inProgressCount`, `notStartedCount` (always sums to `17`).
   - Also expose separate counts for Theory (`12`), Practical (`5`), and Optional Bridges (`4`) in their respective views.

8. **Continue Learning Recommendation**:
   - Priority 1: Most recently updated `In Progress` core deliverable (Theory `T01`–`T12` or Practical `P01`–`P05`), or lowest-order `In Progress` deliverable if timestamps tie.
   - Priority 2: If no core deliverable is `In Progress`, the lowest-order `Not Started` core deliverable (starting at `T01` on initial launch).
   - Priority 3: If all 17 core deliverables are `Completed`, display a Core Curriculum Complete summary state.

9. **Curriculum Next Milestone Selection (Foundational / MVP)**:
   - Computed deterministically inside `progress.ts` independently of Section 5 (`evaluateGamification`) so MVP Dashboard (`US1`) functions standalone:
     - Evaluates sequential core progress milestones (`First Core Concept`, `First Core Module`, `First Practical Project`, `Halfway Core (9/17)`, `All Core Theory (12/12)`, `All Practical Projects (5/5)`, `Full Core Journey (17/17)`), returning the first milestone not yet reached along with its current progress fraction (`current / target`).

---

## 5. Deterministic Gamification Rules (XP, Levels & Achievements)

All XP and achievements are **purely derived from current verified state** (`FR-015`, `FR-016`, Q2 Option A):

### 5.1 XP Formula
| Verified Activity | XP per Unit | Anti-Duplication & Reversal Guarantee |
|---|---|---|
| Completed Core Theory Concept (`T01`–`T12`) | `+15 XP` | Counted strictly from unique IDs in `completedConceptIds` (uncheck = `-15 XP`) |
| Completed Core Theory Module (`T01`–`T12` at 100%) | `+50 XP` | Derived from `status === 'Completed'` (reverting a concept = `-50 XP`) |
| Verified Practical Acceptance Check (`P01`–`P05`) | `+40 XP` | Counted strictly from unique IDs in `verifiedCheckIds` (uncheck = `-40 XP`) |
| Completed Practical Project (`P01`–`P05` at 100%) | `+150 XP` | Derived from `status === 'Completed'` (unchecking a check = `-150 XP`) |
| Completed Optional Bridge Concept (`B01`–`B04`) | `+10 XP` | Counted strictly from unique IDs in `completedConceptIds` (uncheck = `-10 XP`) |
| Completed Optional Bridge Module (`B01`–`B04` at 100%) | `+25 XP` | Derived from `status === 'Completed'` |
| Logged Study Session (`StudySession`) | `+1 XP` per `5` mins (rounded down, min `+1 XP` per valid session) | Derived from current `studySessions[]` (deleting session removes its XP) |

### 5.2 Level Curve
- Progressive XP thresholds (e.g., Level $L$ starts at `threshold(L) = 100 * (L - 1) * L / 2` or fixed readable tiers: L1 `0`, L2 `150`, L3 `350`, L4 `650`, L5 `1050`, L6 `1550`, L7 `2150`, L8 `2850`, L9 `3650`, L10 `4500+`), with exact current XP, next level threshold, and XP remaining displayed deterministically.

### 5.3 Achievement Definitions (Traceable & Reversible)
1. **First Spark**: Complete at least `1` concept in any Core Theory module (`T01`–`T12`).
2. **Deep Work Starter**: Log at least `1` study session (`>= 1` minute).
3. **Weekly Target Met**: Reach `>= settings.weeklyTargetHours` (default `4.0`) logged hours within any single Monday–Sunday calendar week.
4. **Module Master**: Complete `1` full Core Theory module (`100%` concepts).
5. **Halfway Theorist**: Complete `6` Core Theory modules (`T01`–`T12`).
6. **Theory Graduate**: Complete all `12` Core Theory modules (`T01`–`T12`).
7. **First Build Shipped**: Complete `P01` ("Backend API service") with all acceptance checks verified.
8. **LLM Craftsman**: Complete `P02` ("Structured LLM app") and `P03` ("RAG knowledge assistant").
9. **Agentic Architect**: Complete `P04` ("Bounded LangGraph workflow").
10. **AI Engineer Capstone**: Complete all `5` Practical Projects (`P01`–`P05`).
11. **Bridge Builder**: Complete at least `1` Optional Prerequisite Bridge (`B01`–`B04`).
12. **Full Journey Complete**: Complete all `17` core deliverables (`T01`–`T12` + `P01`–`P05`).

When an achievement's condition is true, it is `unlocked: true` and keeps its recorded `unlockedAt` timestamp; if a user undoes activity so the condition becomes false, it reverts to `unlocked: false` and clears `unlockedAt`.
