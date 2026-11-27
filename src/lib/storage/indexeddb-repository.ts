import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import {
  parseLearnerState,
  safeParseLearnerState,
  type LearnerState,
} from "@/lib/models/state";
import {
  buildCorruptedResult,
  serializeBackupEnvelope,
  type ProgressRepository,
  type StorageLoadResult,
} from "./repository";

export const IDB_DATABASE_NAME = "ai-engineer-journey-db" as const;
export const IDB_DATABASE_VERSION = 1 as const;
export const IDB_STORE_NAME = "learner_state" as const;
export const IDB_ACTIVE_PROFILE_KEY = "active_profile" as const;

interface LearnerJourneyDbSchema extends DBSchema {
  learner_state: {
    key: string;
    value: unknown;
  };
}

/**
 * Local-first IndexedDB persistence repository backed by `idb` with atomic snapshot writes
 * and non-destructive schema validation recovery.
 */
export class IndexedDbRepository implements ProgressRepository {
  private readonly dbName: string;

  constructor(dbName: string = IDB_DATABASE_NAME) {
    this.dbName = dbName;
  }

  private async getDatabase(): Promise<IDBPDatabase<LearnerJourneyDbSchema>> {
    if (typeof indexedDB === "undefined") {
      throw new Error("IndexedDB is not available in this environment.");
    }

    return openDB<LearnerJourneyDbSchema>(this.dbName, IDB_DATABASE_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
          db.createObjectStore(IDB_STORE_NAME);
        }
      },
    });
  }

  async loadState(): Promise<StorageLoadResult> {
    try {
      const db = await this.getDatabase();
      const raw = await db.get(IDB_STORE_NAME, IDB_ACTIVE_PROFILE_KEY);
      db.close();

      if (raw === undefined) {
        return { status: "empty", state: createInitialLearnerState() };
      }

      const parsed = safeParseLearnerState(raw);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        const detail = firstIssue
          ? `${firstIssue.path.join(".") || "root"}: ${firstIssue.message}`
          : "Schema validation failed";
        return buildCorruptedResult(
          `Stored IndexedDB profile could not be validated (${detail}).`,
          raw
        );
      }

      return { status: "ok", state: parsed.data };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown IndexedDB read failure";
      return {
        status: "corrupted",
        errorMessage: `Unable to read local IndexedDB storage: ${message}`,
      };
    }
  }

  async saveState(state: LearnerState): Promise<void> {
    const validated = parseLearnerState(state);
    const db = await this.getDatabase();
    try {
      const tx = db.transaction(IDB_STORE_NAME, "readwrite");
      await tx.objectStore(IDB_STORE_NAME).put(validated, IDB_ACTIVE_PROFILE_KEY);
      await tx.done;
    } finally {
      db.close();
    }
  }

  async resetState(): Promise<LearnerState> {
    const clean = createInitialLearnerState();
    await this.saveState(clean);
    return clean;
  }

  exportStateJson(state: LearnerState): string {
    return serializeBackupEnvelope(state);
  }
}

export function createDefaultProgressRepository(): ProgressRepository {
  return new IndexedDbRepository();
}
