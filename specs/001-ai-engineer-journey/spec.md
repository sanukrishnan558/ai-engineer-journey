# Feature Specification: AI Engineer Journey — Baseline Learning-Progress Tracker

**Feature Branch**: `001-ai-engineer-journey`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Create the baseline feature specification for AI Engineer Journey — a personal AI engineering learning-progress tracker grounded in Track_A_Technical_AI_Curriculum 2.xlsx (12 core theory modules T01–T12, 4 optional prerequisite bridges B01–B04, and 5 progressive practical projects P01–P05), with Learning Dashboard, Theory Roadmap, Practical Projects, Optional Prerequisite Bridges, Gamification, Analytics, Data Management, dark-first SaaS UX, and clean initial state."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Learning Dashboard & Weekly Pace (Priority: P1)

As an AI engineering learner, I want to open a dark-first, responsive dashboard that immediately shows my real overall progress, independent Theory and Practical progress, module/project status counts, weekly study hours against my 4-hour weekly target, and a "Continue Learning" next action so I know exactly where I stand and what to study next.

**Why this priority**: The dashboard is the entry point and core value proposition of the application—answering "what I have learned, what I am currently learning, what remains, and how much practical experience I have gained" in one glance.

**Independent Test**: Open the application with a fresh initial state (0% progress, 0 hours logged) and then after logging study time and completing one concept in `T01` and one acceptance check in `P01`; verify all dashboard rings, counts, weekly target calculations, and the Continue Learning card update deterministically with zero fabricated history.

**Acceptance Scenarios**:

1. **Given** a fresh initial state with no prior user activity, **When** the learner opens the Learning Dashboard, **Then** overall progress is `0%`, Theory progress is `0%`, Practical progress is `0%`, all 12 core modules (`T01`–`T12`) and 5 projects (`P01`–`P05`) count as `Not Started` (`Completed: 0`, `In Progress: 0`, `Not Started: 17` across core items), weekly target displays `4.0 hours`, actual weekly hours displays `0.0 hours`, remaining weekly hours displays `4.0 hours`, and Continue Learning points to the first unstarted core item (`T01`).
2. **Given** the learner has logged `2.5` hours during the current calendar week and started `T01` and `P01`, **When** the learner views the dashboard, **Then** actual weekly hours shows `2.5 hours`, remaining weekly hours shows `1.5 hours`, status counts accurately reflect `In Progress` vs. `Not Started` vs. `Completed`, and the Continue Learning card surfaces the active module/project alongside the next reachable milestone.
3. **Given** the learner has logged `5.0` hours in the current week (exceeding the `4.0`-hour target), **When** the dashboard renders weekly pacing, **Then** actual weekly hours shows `5.0 hours` and remaining weekly hours clamps at `0.0 hours` (with target-met indication) rather than displaying a negative remaining hour value.
4. **Given** the learner accesses the dashboard on a mobile viewport (`>= 320px` width) or desktop viewport using keyboard-only navigation, **When** navigating between summary cards, progress rings, and Continue Learning actions, **Then** all content fits without horizontal clipping and every interactive element is reachable with visible focus indicators.

---

### User Story 2 - Track Core Theory Roadmap (`T01`–`T12`) (Priority: P1)

As a learner working through the AI engineering curriculum, I want to browse all 12 core theory modules (`T01`–`T12`), inspect each module's topic, concepts, and tools, check off individual concepts, log study time, and save notes and reference resources so my conceptual mastery is tracked accurately at both concept and module levels.

**Why this priority**: Core Theory (`T01`–`T12`) forms the primary structured curriculum backbone; tracking individual concepts, time, and notes directly drives dashboard metrics and weekly hours.

**Independent Test**: Open the Theory Roadmap, verify all 12 modules (`T01`–`T12`) match the baseline curriculum workbook, check off concepts in `T01`, add a note, resource link, and 45 minutes (`0.75` hours) of study time, reload the application, and verify module status, module progress percentage, and persisted notes/time remain intact.

**Acceptance Scenarios**:

1. **Given** a fresh state, **When** the learner opens the Theory Roadmap, **Then** all 12 modules (`T01` through `T12`) are displayed in order with their exact IDs, technical topics, individual concepts, and tools/technologies from the curriculum workbook, and every module has status `Not Started` and `0%` progress.
2. **Given** `T01` ("Python and code structure") is `Not Started`, **When** the learner checks off 4 of its 9 concepts, **Then** `T01` automatically transitions to `In Progress`, its module-level progress displays the exact ratio (`4 / 9`, `44%`), and the core Theory aggregate progress updates accordingly.
3. **Given** all concepts in `T01` are checked off, **When** the last remaining concept is marked complete, **Then** `T01` transitions to `Completed` (`100%`), while no practical project (`P01`–`P05`) is marked complete automatically.
4. **Given** the learner records markdown/plain-text learning notes, adds a resource URL/title, and logs a dated study session duration (e.g., `60 minutes`) on `T03`, **When** the learner saves and reloads the application, **Then** the notes, resource entries, and logged time remain persisted and contribute to weekly and monthly learning totals.

---

### User Story 3 - Track Progressive Practical Projects (`P01`–`P05`) (Priority: P1)

As a learner building hands-on AI engineering experience, I want to view the 5 progressive practical projects (`P01`–`P05`) as an incremental build journey, verify each acceptance criterion independently, and record project notes, evidence descriptions, and repository (GitHub) links so my practical portfolio reflects genuinely verified engineering work.

**Why this priority**: Practical hands-on capability is central to the application's goal ("how much practical experience I have gained") and enforces strict anti-fabrication rules between theory study and real project delivery.

**Independent Test**: Complete all theory modules (`T01`–`T12`) and verify `P01`–`P05` remain `Not Started` (`0%`); then open `P01`, check off individual acceptance checks, save a GitHub link and verification evidence note, and verify `P01` progress updates independently.

**Acceptance Scenarios**:

1. **Given** the learner opens the Practical Projects view, **When** viewing the project journey, **Then** projects `P01` through `P05` are displayed in progression order with their exact IDs, titles, sample build descriptions, individual acceptance checks, and the curriculum progression note explaining that `P01`–`P04` build increments of the same reference application and `P05` hardens and deploys it.
2. **Given** all related core theory modules (`T01`–`T05`, or even `T01`–`T12`) are marked `Completed`, **When** inspecting `P01`–`P05`, **Then** every practical project remains `Not Started` with `0` completed acceptance checks unless the learner explicitly verifies acceptance checks on that project.
3. **Given** `P01` ("Backend API service") has 3 acceptance checks, **When** the learner verifies 2 of the 3 acceptance checks and attaches a GitHub repository URL and evidence note, **Then** `P01` status is `In Progress` (`2 / 3`, `67%`), Practical progress reflects only verified project work, and the link/evidence persist locally.
4. **Given** all acceptance checks for `P01` are verified, **When** the final acceptance check is marked complete, **Then** `P01` transitions to `Completed` (`100%`).

---

### User Story 4 - Track Optional Prerequisite Bridges (`B01`–`B04`) Independently (Priority: P2)

As a learner refreshing fundamentals on demand, I want to access the 4 optional prerequisite bridges (`B01`–`B04`) in a dedicated section separate from the core curriculum so I can track refresher progress and study time without inflating or blocking my core `T01`–`T12` and `P01`–`P05` completion metrics.

**Why this priority**: Constitution Principle IV mandates keeping optional prerequisite bridges separate from core theory and practical projects so core mastery metrics stay honest and unblocked.

**Independent Test**: Complete 100% of `B01` ("Python refresh") while leaving `T01`–`T12` and `P01`–`P05` untouched; verify `B01` shows `Completed` in the Bridges view while Core Theory, Practical Projects, and Overall Core Progress remain `0%`.

**Acceptance Scenarios**:

1. **Given** the learner opens the Optional Prerequisite Bridges view, **When** inspecting the list, **Then** `B01`–`B04` are shown clearly labeled as optional refreshers with their exact IDs, topics, concepts, and tools, alongside the informational "Awareness only" curriculum note (`Kubernetes, Terraform and MCP/connectors when the project requires them`).
2. **Given** the learner completes concepts or an entire module in `B01`–`B04`, **When** returning to the Learning Dashboard, **Then** core Theory progress (`T01`–`T12`), Practical progress (`P01`–`P05`), and core status counts remain unaffected by bridge completion, while logged study time still counts toward actual learning hours if the learner logged a study session.
3. **Given** a learner has completed zero bridge modules, **When** completing core modules `T01`–`T12` or projects `P01`–`P05`, **Then** no core module or project is gated or blocked by `B01`–`B04`.

---

### User Story 5 - Earn Authentic Gamification XP, Levels & Achievements (Priority: P2)

As a motivated solo learner, I want to earn XP, progress through levels, and unlock achievements and milestones strictly from genuine learning actions—without ever receiving duplicate XP for repeating or toggling the same action—so progression stays rewarding and trustworthy.

**Why this priority**: Gamification reinforces daily momentum, while strict anti-duplication and anti-fabrication preserve trust in personal achievement records.

**Independent Test**: Perform a concept completion, uncheck and re-check the same concept multiple times, and confirm XP is never duplicated; complete a full module and project acceptance checks and verify level and achievement unlocks reflect only real, unique activity.

**Acceptance Scenarios**:

1. **Given** a fresh initial state, **When** viewing Gamification, **Then** XP is `0`, level is the starting rank (Level 1), and `0` achievements are unlocked.
2. **Given** the learner checks off concept `c1` in `T01`, **When** XP is awarded for `T01.c1` and the learner unchecks and re-checks `T01.c1` five times, **Then** duplicate XP is never granted for repeated toggling of the same item, and when unchecked, `T01.c1`'s XP and any achievement whose condition is no longer met are reversed until re-completed.
3. **Given** the learner completes genuine milestones (such as completing first concept, completing first theory module, completing first practical project, logging first study session, or meeting the 4-hour weekly target), **When** each milestone condition is met from real recorded activity, **Then** the corresponding achievement card unlocks with its earned timestamp and traceable qualifying activity, and reverts to locked if the qualifying activity is subsequently undone or deleted.

---

### User Story 6 - Inspect Learning Analytics Without Fabricated History (Priority: P2)

As a learner evaluating my study habits, I want to view interactive analytics comparing Theory vs. Practical progress, weekly and monthly learning activity, and module/project completion breakdowns derived strictly from my recorded sessions so I can spot imbalances between reading theory and building projects.

**Why this priority**: Analytics help the learner self-correct if they over-index on theory without building projects, while honoring the zero-fabrication requirement.

**Independent Test**: Open Analytics on a fresh state (confirm empty/zeroed state with no simulated past weeks), log study sessions across two distinct dates, and verify charts accurately aggregate Theory vs. Practical progress and weekly/monthly hours.

**Acceptance Scenarios**:

1. **Given** a fresh state with zero logged sessions, **When** the learner opens Analytics, **Then** charts display truthful empty/zero states (no synthetic historical bars, fake streaks, or sample past weeks) and explain that activity appears as sessions and completions are logged.
2. **Given** the learner has logged study sessions tied to Theory modules and Practical projects across multiple days/weeks, **When** viewing Analytics, **Then** the Theory vs. Practical comparison, weekly activity view (relative to the `4`-hour target), monthly activity summary, and module/project completion charts match the exact sum of recorded data.

---

### User Story 7 - Manage Local Data via JSON Export, Import & Confirmed Reset (Priority: P1)

As a privacy-conscious learner using local-first storage, I want my progress saved automatically on my device and to be able to export a JSON backup, restore from a JSON file, or reset my progress only after explicit confirmation so I never lose my learning history or accidentally wipe it.

**Why this priority**: Local-first persistence without a backend requires reliable backup, restore, and guarded reset capabilities from day one to protect user data.

**Independent Test**: Record progress across `T01`, `P01`, and `B01`; export JSON; trigger Reset and cancel (verify data untouched); trigger Reset and confirm (verify clean initial state); import the exported JSON file and verify full state restoration; attempt importing a malformed JSON file and verify safe rejection without corrupting existing data.

**Acceptance Scenarios**:

1. **Given** the learner modifies module concepts, project acceptance checks, notes, links, or study logs, **When** the browser page refreshes or closes and reopens, **Then** all changes persist automatically in local device storage with zero remote network transmission.
2. **Given** existing learning progress, **When** the learner triggers Export JSON, **Then** a structured, human-readable JSON file containing all progress, notes, resources, time logs, and gamification state downloads locally.
3. **Given** existing learning progress, **When** the learner selects a valid exported JSON file via Import JSON, **Then** the application validates the schema, displays a clear import preview comparing current local progress, backup progress, and replacement impact, and replaces existing local data only after explicit user confirmation (canceling leaves existing data untouched; invalid or corrupted files are rejected with a clear error message without altering local data).
4. **Given** existing learning progress, **When** the learner clicks Reset Progress, **Then** an explicit confirmation step is required before any deletion occurs; canceling preserves all data, while confirming restores the exact clean initial state (`0` progress, `0` XP, `0` hours, `4`-hour weekly target).

---

### Edge Cases

- What happens when a learner logs `0` minutes, negative duration, or non-numeric time in a study log form? Validation MUST reject invalid durations with an accessible inline error and never subtract or corrupt existing totals.
- What happens when a learner enters an invalid or malformed URL for a resource link or GitHub repository link? The UI MUST validate URL format (accepting standard `http://` or `https://` URLs) and provide clear feedback without crashing or losing unsaved notes.
- What happens when local browser storage is empty, unavailable, or contains corrupted JSON from a manual edit? The application MUST recover gracefully, warn the user if stored data could not be parsed, and avoid silently overwriting recoverable data before user acknowledgment.
- What happens when an imported JSON file is missing fields, comes from an incompatible schema version, or contains negative hours/fabricated future timestamps? Validation MUST reject malformed payloads safely and preserve current state.
- What happens when a learner completes all concepts in a theory module (`T01`), then later unchecks one concept? The module status MUST revert from `Completed` back to `In Progress`, and module/aggregate progress percentages MUST recalculate deterministically.
- What happens when a learner completes a Practical Project (`P01`) before finishing its related Theory modules (`T01`–`T05`)? The system MUST allow independent practical tracking without requiring prior theory completion.
- What happens when no study sessions have occurred in the current week, or across multiple past weeks? Weekly activity shows `0.0 / 4.0 hours` (`4.0 hours` remaining) and Analytics plots `0` hours for inactive periods without generating synthetic filler data.

## Requirements *(mandatory)*

### Functional Requirements

#### Curriculum Source of Truth & Initial State

- **FR-001**: System MUST initialize from the complete baseline curriculum defined in `Track_A_Technical_AI_Curriculum 2.xlsx`, preserving exact module IDs, paths, technical topics, concepts, and tools/technologies for all 12 core theory modules (`T01`–`T12`) and all 4 optional prerequisite bridge modules (`B01`–`B04`).
- **FR-002**: System MUST preserve exact project IDs, project titles, sample build descriptions, individual acceptance checks, and progression notes for all 5 practical projects (`P01`–`P05`), plus the curriculum's "Awareness only" note (`Kubernetes, Terraform and MCP/connectors when the project requires them`).
- **FR-003**: System MUST initialize every new or reset profile in a clean initial state: all modules (`T01`–`T12`, `B01`–`B04`) and all projects (`P01`–`P05`) set to `Not Started`, `0` completed concepts/checks, `0` logged hours, `0` XP, `0` unlocked achievements, no fabricated historical records, no fixed deadlines, and a default weekly learning target of `4` hours.

#### Learning Dashboard & Progress Calculation

- **FR-004**: System MUST display on the Learning Dashboard: overall core learning progress percentage, independent Core Theory progress (`T01`–`T12`) percentage, independent Practical progress (`P01`–`P05`) percentage, status breakdown counts (`Completed`, `In Progress`, `Not Started`), configured weekly target (defaulting to `4.0` hours), actual hours logged in the current week, remaining weekly hours (`max(0, target - actual)`), a "Continue Learning" recommendation card, and the next achievable milestone.
- **FR-005**: System MUST calculate Overall Core Learning Progress as the unweighted arithmetic mean of the completion percentages of all `17` core deliverables (`12` theory modules `T01`–`T12` and `5` practical projects `P01`–`P05`), giving each deliverable an equal weight of `1/17`. Within each deliverable, partial progress MUST be calculated proportionally (`completed concepts / total concepts` for each theory module; `completed acceptance criteria / total acceptance criteria` for each practical project). Optional prerequisite bridges (`B01`–`B04`) MUST remain excluded from Overall Core Learning Progress.
- **FR-006**: System MUST derive every progress percentage, status count, weekly total, and milestone indicator deterministically from current persisted user records without hardcoding or fabricating statistics.

#### Theory Roadmap (`T01`–`T12`)

- **FR-007**: System MUST display all 12 core theory modules (`T01`–`T12`) with search/filter capability by status (`All`, `Not Started`, `In Progress`, `Completed`), showing each module's ID, technical topic, concept checklist, tools/technologies, status, and module completion percentage.
- **FR-008**: Learners MUST be able to toggle individual concepts within each module (`T01`–`T12`), automatically deriving module progress (`completed concepts / total concepts`) and status (`Not Started` when `0` concepts completed and `0` logged sessions; `In Progress` when partially completed or activity logged; `Completed` when all concepts in the module are completed).
- **FR-009**: Learners MUST be able to record, edit, and delete per-module learning notes, reference resource items (title and URL), and dated study time entries (duration and optional reflection note) on any theory module.

#### Practical Projects (`P01`–`P05`)

- **FR-010**: System MUST present projects `P01`–`P05` as a progressive 5-step project journey, displaying each project's ID, title, sample build description, individual acceptance-check items, completion percentage, and status (`Not Started`, `In Progress`, `Completed`).
- **FR-011**: Learners MUST be able to verify/toggle each acceptance check independently, and attach/edit project notes, verification evidence descriptions, dated study time entries, and GitHub/repository links per project.
- **FR-012**: System MUST NOT automatically mark any practical project (`P01`–`P05`) or its acceptance checks as `In Progress` or `Completed` when related theory modules (`T01`–`T12`) are completed.

#### Optional Prerequisite Bridges (`B01`–`B04`)

- **FR-013**: System MUST present `B01`–`B04` in a dedicated Optional Prerequisite Bridges section clearly distinguished from Core Theory (`T01`–`T12`) and Practical Projects (`P01`–`P05`).
- **FR-014**: Learners MUST be able to track concept completion, module status, notes, resources, and study time on `B01`–`B04` independently without affecting Core Theory, Practical Projects, or Overall Core Learning Progress percentages, and without gating access to core modules or projects.

#### Gamification (XP, Levels, Achievements & Milestones)

- **FR-015**: System MUST award XP, calculate learner levels, and unlock achievements/milestones exclusively from genuine recorded user activity (concept completions, module completions, project acceptance-check completions, project completions, and logged study sessions).
- **FR-016**: System MUST compute XP and achievements deterministically from the current verified learning state and enforce strict anti-duplication so repeating or toggling the same action never grants duplicate XP. Reverting a completed item (unchecking a concept or acceptance criterion) or deleting a logged study session MUST reverse its associated XP and revert any achievement whose unlock condition is no longer satisfied.
- **FR-017**: Every achievement card MUST display its unlock criteria, locked/unlocked status, unlock timestamp (when earned), and traceable progress toward unlocking.

#### Analytics

- **FR-018**: System MUST provide an Analytics view featuring: (a) Theory vs. Practical progress comparison, (b) weekly learning hours against the configured weekly target (defaulting to `4.0` hours), (c) monthly learning activity aggregation, and (d) per-module (`T01`–`T12`) and per-project (`P01`–`P05`) completion breakdowns.
- **FR-019**: System MUST render Analytics exclusively from actual timestamped user logs and completion state, displaying honest zero/empty states whenever no historical activity exists.

#### Data Management, Privacy & UX Standards

- **FR-020**: System MUST persist all learner data locally on the user's device initially without requiring user accounts, network calls, external AI services, or paid APIs, and MUST NOT store or expose credentials or transmit personal data externally.
- **FR-021**: Learners MUST be able to export their complete learning state as a versioned JSON file and import a JSON backup file to restore state. Before applying a schema-validated JSON import when existing local progress is present (or on any import), the system MUST display a clear import preview summarizing current progress, backup progress, and the impact of replacement, and MUST require explicit user confirmation before replacing existing local data.
- **FR-022**: System MUST provide a Reset Progress action that permanently clears user progress back to the clean initial state ONLY after explicit user confirmation (e.g., confirmation dialog requiring deliberate action), and allow configuring `weeklyTargetHours` (`0.5`–`80` hours, defaulting to `4.0` hours) in Data Management / Settings.
- **FR-023**: System MUST provide a dark-first visual theme, intuitive multi-view navigation (Dashboard, Theory Roadmap, Practical Projects, Optional Bridges, Gamification/Achievements, Analytics, Data Management), responsive desktop and mobile layouts (`>= 320px`), full keyboard accessibility with visible focus states, and WCAG 2.1 AA text contrast (`>= 4.5:1` normal text, `>= 3:1` large text/graphics).

### Key Entities

- **CurriculumModule (`T01`–`T12`, `B01`–`B04`)**: Represents a static curriculum module definition and its user progress record. Key attributes: `id` (`T01`–`T12` or `B01`–`B04`), `path` (`Core` or `Optional bridge`), `topic`, `concepts[]` (ordered concept IDs and labels), `tools[]`, `status` (`Not Started` | `In Progress` | `Completed`), `completedConceptIds[]`, `notes`, `resources[]`, `updatedAt`.
- **PracticalProject (`P01`–`P05`)**: Represents a progressive hands-on project definition and user verification state. Key attributes: `id` (`P01`–`P05`), `title`, `sampleBuild`, `acceptanceChecks[]` (ordered check IDs and descriptions), `status` (`Not Started` | `In Progress` | `Completed`), `verifiedCheckIds[]`, `notes`, `evidenceSummary`, `githubUrl`, `updatedAt`.
- **StudySession**: Represents a genuine, timestamped block of learning activity logged by the user. Key attributes: `id`, `targetType` (`theory` | `project` | `bridge`), `targetId` (`T01`–`T12`, `P01`–`P05`, or `B01`–`B04`), `date` (ISO `YYYY-MM-DD`), `durationMinutes`, `summaryNote`, `createdAt`.
- **ResourceLink**: Represents a learner-added reference tied to a module or project. Key attributes: `id`, `title`, `url`, `createdAt`.
- **GamificationSnapshot & AchievementUnlockTimestamps**: Represents deterministically derived XP/level state and milestone achievements computed from current verified activity. Key attributes: derived `totalXp`, derived `currentLevel`, derived `achievements[]` (`id`, `title`, `description`, `unlocked`, `progressRatio`), and persisted `achievementUnlockTimestamps` (`Record<AchievementId, string>`).
- **LearnerSettings & BackupEnvelope**: Represents local configuration and portable export payload. Key attributes: `schemaVersion`, `weeklyTargetHours` (default `4`, configurable `0.5`–`80`), `exportedAt`, `moduleProgress`, `projectProgress`, `studySessions`, `achievementUnlockTimestamps`, `lastUpdatedAt`.

### Appendix: Baseline Curriculum Catalog (`Track_A_Technical_AI_Curriculum 2.xlsx`)

#### Core Theory Modules (`T01`–`T12`)

- **T01 — Python and code structure** (`Core`): Concepts: `Functions`, `types`, `collections`, `files`, `exceptions`, `modules`, `configuration`, `basic async`, `maintainable services`. Tools: `Python 3; venv/uv or team package tool`.
- **T02 — Git and engineering workflow** (`Core`): Concepts: `Repositories`, `branches`, `commits`, `pull requests`, `reviews`, `dependency/version control`. Tools: `Git; team Git platform`.
- **T03 — HTTP, REST and JSON** (`Core`): Concepts: `Methods`, `status codes`, `headers`, `request/response bodies`, `authentication basics`, `errors`, `API contracts`. Tools: `HTTP; REST; JSON; Postman/Insomnia`.
- **T04 — SQL and application data** (`Core`): Concepts: `Tables`, `keys`, `joins`, `filters`, `indexes`, `transactions`, `parameterized queries`, `access-aware data reads`. Tools: `SQL; PostgreSQL`.
- **T05 — Backend APIs and testing** (`Core`): Concepts: `Routes`, `request/response models`, `validation`, `dependency injection`, `persistence`, `unit/API tests`, `negative paths`. Tools: `FastAPI; Pydantic; pytest; Uvicorn`.
- **T06 — LLM fundamentals and prompting** (`Core`): Concepts: `Tokens`, `context limits`, `sampling`, `model choice`, `clear instructions`, `examples`, `prompt versions`, `latency and cost`. Tools: `Approved LLM API; Python HTTP/JSON client`.
- **T07 — Structured output and tool calling** (`Core`): Concepts: `JSON schemas`, `typed outputs`, `malformed replies`, `allowed tools`, `argument validation`, `timeouts`, `bounded retries`. Tools: `JSON Schema; Pydantic; approved LLM API`.
- **T08 — RAG and grounded answers** (`Core`): Concepts: `Document parsing`, `chunking`, `metadata`, `embeddings`, `vector search`, `filtering`, `reranking`, `citations`, `unsupported-answer behavior`. Tools: `PostgreSQL/pgvector; embedding model; FastAPI`.
- **T09 — AI evaluation** (`Core`): Concepts: `Versioned test cases`, `held-out examples`, `retrieval quality`, `answer support`, `tool correctness`, `regression comparisons`. Tools: `pytest; JSON test sets; traces`.
- **T10 — LangGraph workflows** (`Core`): Concepts: `State`, `nodes`, `edges`, `routing`, `checkpoints`, `controlled loops`, `tool failures`, `approval`, `resume and replay safety`. Tools: `LangGraph; Python; Pydantic`.
- **T11 — Security, reliability and observability** (`Core`): Concepts: `Prompt injection`, `data isolation`, `authorization`, `output validation`, `secrets`, `budgets`, `cancellation`, `logs`, `traces`, `latency and cost`. Tools: `FastAPI; pytest; OpenTelemetry; OWASP GenAI guidance`.
- **T12 — Deployment and enterprise integration** (`Core`): Concepts: `Containers`, `CI/CD`, `cloud configuration`, `health checks`, `rollback`, `API auth`, `OAuth awareness`, `webhooks`, `rate limits`, `audit events`. Tools: `Docker; team CI/CD and cloud; REST; OAuth/webhooks`.

#### Optional Prerequisite Bridges (`B01`–`B04`)

- **B01 — Python refresh** (`Optional bridge`): Concepts: `Functions`, `collections`, `file handling`, `errors needed for the shared AI examples`. Tools: `Python 3; editor`.
- **B02 — Git and API refresh** (`Optional bridge`): Concepts: `Branches`, `packages`, `HTTP requests`, `JSON fields`, `basic validation`. Tools: `Git; Python venv; FastAPI; Pydantic`.
- **B03 — SQL and access refresh** (`Optional bridge`): Concepts: `Tables`, `joins`, `safe queries`, `pagination`, `user-scoped records`. Tools: `PostgreSQL; SQL`.
- **B04 — Tests and background work refresh** (`Optional bridge`): Concepts: `Fixtures`, `API tests`, `async work`, `time limits`, `retries and cancellation`. Tools: `pytest; Python async; FastAPI`.
- **Awareness only note**: `Kubernetes, Terraform and MCP/connectors when the project requires them.`

#### Progressive Practical Projects (`P01`–`P05`)

- **P01 — Backend API service**: Build a small incident or support-ticket API with CRUD, PostgreSQL persistence and typed requests. Acceptance checks: (1) `Routes validate input`, (2) `database queries are parameterized`, (3) `unit and API tests cover success and failure`.
- **P02 — Structured LLM app**: Add incident classification and field extraction with a versioned prompt; call one read-only mock tool when needed. Acceptance checks: (1) `Output matches a Pydantic schema`, (2) `missing facts stay unknown`, (3) `invalid tool arguments and model failures are handled`, (4) `test cases are recorded`.
- **P03 — RAG knowledge assistant**: Ingest sample manuals and incident notes; answer questions from retrieved passages with source references. Acceptance checks: (1) `Answers cite supporting passages or decline`, (2) `private documents stay inaccessible`, (3) `retrieval and answer quality are checked separately`.
- **P04 — Bounded LangGraph workflow**: Extend the assistant to search knowledge, inspect a mock ticket and request approval before a simulated change. Acceptance checks: (1) `State can resume`, (2) `denied actions do not execute`, (3) `step/cost limits stop loops`, (4) `replay does not repeat a completed action`.
- **P05 — Integrated production capstone**: Combine API, structured LLM output, RAG and bounded tools; containerize and deploy to an approved test environment with one enterprise-style API integration. Acceptance checks: (1) `CI runs tests and evaluation`, (2) `traces show API/retrieval/model/tool steps without secrets`, (3) `security and failure checks pass`, (4) `a rollback and recovery path is demonstrated`.
- **Progression note**: `Build P01-P04 as increments of the same reference application; P05 hardens and deploys that application.`

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of curriculum items from `Track_A_Technical_AI_Curriculum 2.xlsx` (`T01`–`T12`, `B01`–`B04`, `P01`–`P05`) appear accurately with original IDs, titles, concepts/acceptance checks, and tools on initial launch, with `0%` fabricated progress and `0.0` logged hours.
- **SC-002**: A learner can locate their current progress, identify the next recommended study action, check off a concept or acceptance criterion, and log a study session in under `30 seconds` with immediate deterministic UI updates across Dashboard, Roadmap/Projects, Gamification, and Analytics.
- **SC-003**: Completing all 12 core theory modules (`T01`–`T12`) or all 4 optional prerequisite bridges (`B01`–`B04`) results in `0%` automated advancement of Practical Projects (`P01`–`P05`), and completing `B01`–`B04` causes `0%` change to Core Theory or Core Overall completion percentages.
- **SC-004**: Toggling any concept, acceptance check, or study session repeatedly produces `0` duplicate XP awards across repeated actions, and every summary metric reconciles 100% with underlying user records.
- **SC-005**: Exporting progress to JSON, resetting local state (after confirmation), and re-importing the exported JSON restores 100% of module statuses, checked concepts, project checks, notes, resources, GitHub links, study sessions, and gamification records with zero data loss.
- **SC-006**: All primary user flows (navigation, concept/acceptance toggling, time logging, analytics inspection, export/import/reset) operate cleanly across desktop and mobile viewports (`>= 320px`) with zero horizontal overflow, full keyboard operability, and zero WCAG 2.1 AA contrast violations.

## Assumptions

- **Single-Learner Local Profile**: The initial baseline version serves a single personal learner per browser/device without multi-user login, cloud sync, or cohort administration.
- **Calendar Week Definition**: "Weekly learning hours" aggregates logged `StudySession` records within the current local calendar week (`Monday 00:00` through `Sunday 23:59` in the user's device timezone), and "Monthly learning activity" aggregates by local calendar month (`YYYY-MM`).
- **Date-Free Self-Paced Cohort**: Consistent with the curriculum workbook ("date-free cohort reference") and user prompt ("No fixed deadlines"), no due dates, overdue penalties, or calendar expiration rules exist.
- **Weekly Target**: Initial weekly target defaults to `4.0` hours/week per the workbook and initial-state specification, and is user-configurable (`0.5`–`80` hours) in `/settings` without altering the clean initial state (`4.0` hours).
- **Curriculum Immutability in v1**: The baseline curriculum (`T01`–`T12`, `B01`–`B04`, `P01`–`P05`) is bundled as read-only reference data in v1; authoring custom curriculum modules is out of scope for this baseline specification.
