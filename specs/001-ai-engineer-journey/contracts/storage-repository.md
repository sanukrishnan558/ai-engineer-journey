# Persistence Contract: Local-First Storage Repository & Backup Validation

**Feature**: `001-ai-engineer-journey` | **Layer**: `src/lib/storage/`

## 1. Repository Interface

All browser persistence MUST flow through a typed `ProgressRepository` interface so UI and state hooks remain decoupled from IndexedDB internals and tests can inject an in-memory or `fake-indexeddb` adapter.

```text
ProgressRepository
├── loadState(): Promise<StorageLoadResult>
├── saveState(state: LearnerState): Promise<void>
├── resetState(): Promise<LearnerState>
└── exportStateJson(state: LearnerState): string
```

### `StorageLoadResult` Outcomes
1. `{ status: "empty", state: initialState }` — First run; returns clean initial `LearnerState` (`0%`, `0 XP`, `4` weekly hours).
2. `{ status: "ok", state: validatedState }` — Loaded from IndexedDB and passed `zod` + curriculum ID validation.
3. `{ status: "corrupted", errorMessage: string, rawBackupHint?: string }` — Stored payload failed JSON/schema validation; application displays a recovery warning rather than silently discarding user data.

---

## 2. IndexedDB Layout

- **Database Name**: `ai-engineer-journey-db`
- **Database Version**: `1`
- **Object Store**: `learner_state`
- **Primary Record Key**: `"active_profile"`
- **Atomicity**: Every state mutation persists the full validated `LearnerState` snapshot in a single read-write transaction so partial writes cannot leave XP, sessions, and module checks inconsistent.

---

## 3. JSON Export & Import Contract

1. **Export**:
   - Serializes a `BackupEnvelope` matching [backup-schema.json](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/contracts/backup-schema.json) (`appId: "ai-engineer-journey"`, `schemaVersion: 1`, `exportedAt`, `state`).
   - Downloads locally as `ai-engineer-journey-backup-YYYY-MM-DD.json`.
2. **Import**:
   - Reads uploaded file text (`unknown`) -> `JSON.parse` -> `zod` validation against `BackupEnvelope` + curriculum ID cross-check (rejects unknown module/project/concept/check IDs, negative durations, invalid URLs, or unsupported `schemaVersion`).
   - On validation failure: rejects import with actionable field-level error message and leaves IndexedDB untouched.
   - On validation success: opens the **Import Preview Modal** showing current progress vs. backup progress and replacement impact (`FR-021`). Only upon explicit user confirmation does `saveState(incomingState)` overwrite IndexedDB.
3. **Reset**:
   - Requires explicit confirmation in a dedicated confirmation dialog (`FR-022`). Canceling is a no-op; confirming invokes `resetState()`, persisting the clean initial state (`T01`–`T12`, `B01`–`B04`, `P01`–`P05` all `Not Started`, `0` sessions, `4` hours/week target).
