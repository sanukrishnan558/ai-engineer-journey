import { createInitialLearnerState } from "@/lib/models/initial-state";
import {
  LEARNER_STATE_SCHEMA_VERSION,
  parseLearnerState,
  safeParseLearnerState,
  type LearnerState,
} from "@/lib/models/state";

export type StorageLoadResult =
  | { readonly status: "empty"; readonly state: LearnerState }
  | { readonly status: "ok"; readonly state: LearnerState }
  | {
      readonly status: "corrupted";
      readonly errorMessage: string;
      readonly rawBackupHint?: string;
    };

export interface ProgressRepository {
  loadState(): Promise<StorageLoadResult>;
  saveState(state: LearnerState): Promise<void>;
  resetState(): Promise<LearnerState>;
  exportStateJson(state: LearnerState): string;
}

export const BACKUP_APP_ID = "ai-engineer-journey" as const;

export interface BackupEnvelope {
  readonly appId: typeof BACKUP_APP_ID;
  readonly schemaVersion: typeof LEARNER_STATE_SCHEMA_VERSION;
  readonly exportedAt: string;
  readonly state: Omit<LearnerState, "schemaVersion">;
}

/**
 * Serializes a LearnerState into the versioned BackupEnvelope v1 JSON format.
 */
export function serializeBackupEnvelope(
  state: LearnerState,
  exportedAt: Date = new Date()
): string {
  const { schemaVersion: _schemaVersion, ...stateBody } = state;
  void _schemaVersion;

  const envelope: BackupEnvelope = {
    appId: BACKUP_APP_ID,
    schemaVersion: LEARNER_STATE_SCHEMA_VERSION,
    exportedAt: exportedAt.toISOString(),
    state: stateBody,
  };

  return JSON.stringify(envelope, null, 2);
}

export function buildCorruptedResult(
  errorMessage: string,
  raw: unknown
): StorageLoadResult {
  let rawBackupHint: string | undefined;
  try {
    if (typeof raw === "string") {
      rawBackupHint = raw.slice(0, 240);
    } else if (raw !== undefined) {
      rawBackupHint = JSON.stringify(raw)?.slice(0, 240);
    }
  } catch {
    rawBackupHint = undefined;
  }

  return rawBackupHint !== undefined
    ? { status: "corrupted", errorMessage, rawBackupHint }
    : { status: "corrupted", errorMessage };
}

/**
 * Deterministic in-memory repository for unit and component tests.
 */
export class InMemoryRepository implements ProgressRepository {
  private stored: unknown = undefined;

  constructor(initial?: LearnerState) {
    if (initial) {
      this.stored = parseLearnerState(initial);
    }
  }

  /**
   * Test helper to inject unvalidated/corrupted payloads for recovery tests.
   */
  setRawForTest(raw: unknown): void {
    this.stored = raw;
  }

  async loadState(): Promise<StorageLoadResult> {
    if (this.stored === undefined) {
      return { status: "empty", state: createInitialLearnerState() };
    }

    const parsed = safeParseLearnerState(this.stored);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const detail = issue
        ? `${issue.path.join(".") || "root"}: ${issue.message}`
        : "Invalid stored learner state";
      return buildCorruptedResult(
        `Stored learner profile is corrupted (${detail}).`,
        this.stored
      );
    }

    return { status: "ok", state: parsed.data };
  }

  async saveState(state: LearnerState): Promise<void> {
    this.stored = parseLearnerState(state);
  }

  async resetState(): Promise<LearnerState> {
    const clean = createInitialLearnerState();
    this.stored = clean;
    return clean;
  }

  exportStateJson(state: LearnerState): string {
    return serializeBackupEnvelope(state);
  }
}
