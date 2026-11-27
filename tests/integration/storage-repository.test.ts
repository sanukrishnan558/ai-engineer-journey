import { openDB } from "idb";
import { describe, expect, it } from "vitest";
import { localToday } from "@/lib/domain/dates";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";
import {
  IDB_ACTIVE_PROFILE_KEY,
  IDB_DATABASE_VERSION,
  IDB_STORE_NAME,
  IndexedDbRepository,
} from "@/lib/storage/indexeddb-repository";
import {
  BACKUP_APP_ID,
  InMemoryRepository,
  type BackupEnvelope,
} from "@/lib/storage/repository";

function uniqueDbName(suffix: string): string {
  return `ai-engineer-journey-test-${suffix}-${Math.random().toString(36).slice(2, 8)}`;
}

describe("IndexedDbRepository Persistence & Corruption Recovery", () => {
  it("returns empty status with clean initial state on first launch", async () => {
    const repo = new IndexedDbRepository(uniqueDbName("empty"));
    const result = await repo.loadState();

    expect(result.status).toBe("empty");
    if (result.status === "empty") {
      expect(result.state.schemaVersion).toBe(1);
      expect(result.state.settings.weeklyTargetHours).toBe(4);
      expect(result.state.studySessions).toEqual([]);
      expect(result.state.moduleProgress.T01.completedConceptIds).toEqual([]);
      expect(result.state.projectProgress.P01.verifiedCheckIds).toEqual([]);
    }
  });

  it("persists and reloads state atomically across instances", async () => {
    const dbName = uniqueDbName("roundtrip");
    const writer = new IndexedDbRepository(dbName);
    const initial = createInitialLearnerState();
    const today = localToday();
    const nowIso = new Date().toISOString();

    const updated: LearnerState = {
      ...initial,
      settings: { weeklyTargetHours: 6 },
      moduleProgress: {
        ...initial.moduleProgress,
        T01: {
          ...initial.moduleProgress.T01,
          completedConceptIds: ["T01.c1", "T01.c2"],
          notes: "Reviewed Python modules and async basics.",
          resources: [
            {
              id: "res-1",
              title: "Python Docs",
              url: "https://docs.python.org/3/",
              createdAt: nowIso,
            },
          ],
          updatedAt: nowIso,
        },
      },
      projectProgress: {
        ...initial.projectProgress,
        P01: {
          ...initial.projectProgress.P01,
          verifiedCheckIds: ["P01.ac1"],
          notes: "Validated request payloads.",
          evidenceSummary: "Tested 422 responses.",
          githubUrl: "https://github.com/example/ai-api",
          updatedAt: nowIso,
        },
      },
      studySessions: [
        {
          id: "sess-1",
          targetType: "theory",
          targetId: "T01",
          date: today,
          durationMinutes: 45,
          summaryNote: "Practiced typing and exceptions",
          createdAt: nowIso,
        },
      ],
      lastUpdatedAt: nowIso,
    };

    await writer.saveState(updated);

    const reader = new IndexedDbRepository(dbName);
    const loaded = await reader.loadState();
    expect(loaded.status).toBe("ok");
    if (loaded.status === "ok") {
      expect(loaded.state).toEqual(updated);
    }
  });

  it("returns corrupted status without discarding corrupted raw storage", async () => {
    const dbName = uniqueDbName("corrupted");
    const db = await openDB(dbName, IDB_DATABASE_VERSION, {
      upgrade(upgradeDb) {
        if (!upgradeDb.objectStoreNames.contains(IDB_STORE_NAME)) {
          upgradeDb.createObjectStore(IDB_STORE_NAME);
        }
      },
    });
    const invalidPayload = { schemaVersion: 99, corrupted: true };
    await db.put(IDB_STORE_NAME, invalidPayload, IDB_ACTIVE_PROFILE_KEY);
    db.close();

    const repo = new IndexedDbRepository(dbName);
    const result = await repo.loadState();
    expect(result.status).toBe("corrupted");
    if (result.status === "corrupted") {
      expect(result.errorMessage).toContain("could not be validated");
      expect(result.rawBackupHint).toContain("schemaVersion");
    }

    // Verify raw payload was NOT silently overwritten
    const verifyDb = await openDB(dbName, IDB_DATABASE_VERSION);
    const stillStored = await verifyDb.get(IDB_STORE_NAME, IDB_ACTIVE_PROFILE_KEY);
    verifyDb.close();
    expect(stillStored).toEqual(invalidPayload);
  });

  it("resets back to clean initial state and exports valid BackupEnvelope JSON", async () => {
    const dbName = uniqueDbName("reset-export");
    const repo = new IndexedDbRepository(dbName);
    const state = createInitialLearnerState();
    const modified: LearnerState = {
      ...state,
      settings: { weeklyTargetHours: 8 },
    };

    await repo.saveState(modified);
    const exportedText = repo.exportStateJson(modified);
    const parsedEnvelope = JSON.parse(exportedText) as BackupEnvelope;

    expect(parsedEnvelope.appId).toBe(BACKUP_APP_ID);
    expect(parsedEnvelope.schemaVersion).toBe(1);
    expect(parsedEnvelope.state.settings.weeklyTargetHours).toBe(8);
    expect("schemaVersion" in parsedEnvelope.state).toBe(false);

    const resetResult = await repo.resetState();
    expect(resetResult.settings.weeklyTargetHours).toBe(4);
    expect(resetResult.studySessions).toEqual([]);

    const reloaded = await repo.loadState();
    expect(reloaded.status).toBe("ok");
    if (reloaded.status === "ok") {
      expect(reloaded.state.settings.weeklyTargetHours).toBe(4);
    }
  });
});

describe("InMemoryRepository", () => {
  it("supports clean load, save, corrupted payload detection, and reset", async () => {
    const repo = new InMemoryRepository();
    expect((await repo.loadState()).status).toBe("empty");

    const clean = createInitialLearnerState();
    await repo.saveState(clean);
    expect((await repo.loadState()).status).toBe("ok");

    repo.setRawForTest({ bad: "payload" });
    const corrupted = await repo.loadState();
    expect(corrupted.status).toBe("corrupted");

    const reset = await repo.resetState();
    expect(reset.settings.weeklyTargetHours).toBe(4);
    expect((await repo.loadState()).status).toBe("ok");
  });
});
