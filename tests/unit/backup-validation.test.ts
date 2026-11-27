import { describe, expect, it } from "vitest";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import { addLocalDays, localToday } from "@/lib/domain/dates";
import { computeImportPreview } from "@/lib/domain/import-preview";
import {
  formatBackupFilename,
  parseBackupJson,
  serializeBackupEnvelope,
  validateBackupEnvelope,
} from "@/lib/models/backup";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";

function makePartialState(): LearnerState {
  const base = createInitialLearnerState(new Date("2026-11-27T10:00:00.000Z"));
  const today = localToday();
  return {
    ...base,
    settings: { weeklyTargetHours: 6 },
    moduleProgress: {
      ...base.moduleProgress,
      T01: {
        ...base.moduleProgress.T01,
        completedConceptIds: ["T01.c1", "T01.c2", "T01.c3"],
        notes: "Python async and typing notes",
        resources: [
          {
            id: "res-1",
            title: "Python Docs",
            url: "https://docs.python.org/3/",
            createdAt: "2026-11-27T09:00:00.000Z",
          },
        ],
        updatedAt: "2026-11-27T09:05:00.000Z",
      },
      T02: {
        ...base.moduleProgress.T02,
        completedConceptIds: CURRICULUM_CATALOG.modulesById.T02.concepts.map(
          (c) => c.id
        ),
        updatedAt: "2026-11-27T09:10:00.000Z",
      },
    },
    projectProgress: {
      ...base.projectProgress,
      P01: {
        ...base.projectProgress.P01,
        verifiedCheckIds: ["P01.ac1", "P01.ac2"],
        notes: "FastAPI CRUD scaffold",
        evidenceSummary: "12 unit tests passing",
        githubUrl: "https://github.com/example/ticket-api",
        updatedAt: "2026-11-27T09:30:00.000Z",
      },
    },
    studySessions: [
      {
        id: "sess-1",
        targetType: "theory",
        targetId: "T01",
        date: today,
        durationMinutes: 90,
        summaryNote: "Reviewed typing and exceptions",
        createdAt: "2026-11-27T09:45:00.000Z",
      },
    ],
    achievementUnlockTimestamps: {
      "first-spark": "2026-11-27T09:05:00.000Z",
    },
    lastUpdatedAt: "2026-11-27T09:50:00.000Z",
  };
}

function makeCompleteState(): LearnerState {
  const base = createInitialLearnerState(new Date("2026-11-27T10:00:00.000Z"));
  const today = localToday();
  const moduleProgress = { ...base.moduleProgress };
  for (const mod of CURRICULUM_CATALOG.allModules) {
    moduleProgress[mod.id] = {
      ...base.moduleProgress[mod.id],
      completedConceptIds: mod.concepts.map((c) => c.id),
      updatedAt: "2026-11-27T10:00:00.000Z",
    };
  }
  const projectProgress = { ...base.projectProgress };
  for (const project of CURRICULUM_CATALOG.practicalProjects) {
    projectProgress[project.id] = {
      ...base.projectProgress[project.id],
      verifiedCheckIds: project.acceptanceChecks.map((c) => c.id),
      githubUrl: `https://github.com/example/${project.id.toLowerCase()}`,
      updatedAt: "2026-11-27T10:00:00.000Z",
    };
  }
  return {
    ...base,
    moduleProgress,
    projectProgress,
    studySessions: [
      {
        id: "sess-full",
        targetType: "project",
        targetId: "P05",
        date: today,
        durationMinutes: 120,
        summaryNote: "Capstone deployment checks",
        createdAt: "2026-11-27T10:00:00.000Z",
      },
    ],
  };
}

describe("BackupEnvelope v1 Serialization, Validation & Import Preview (US7)", () => {
  it("round-trips empty, partial, and complete states cleanly", () => {
    const exportedAt = new Date("2026-11-27T11:00:00.000Z");

    for (const sampleState of [
      createInitialLearnerState(exportedAt),
      makePartialState(),
      makeCompleteState(),
    ]) {
      const json = serializeBackupEnvelope(sampleState, exportedAt);
      const parsed = parseBackupJson(json);

      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.envelope.appId).toBe("ai-engineer-journey");
        expect(parsed.envelope.schemaVersion).toBe(1);
        expect(parsed.exportedAt).toBe("2026-11-27T11:00:00.000Z");
        expect(parsed.state).toEqual(sampleState);
      }
    }

    expect(formatBackupFilename(new Date(2026, 10, 27))).toBe(
      "ai-engineer-journey-backup-2026-11-27.json"
    );
  });

  it("rejects malformed JSON, unsupported schemaVersion, wrong appId, and extra properties", () => {
    expect(parseBackupJson("").success).toBe(false);
    expect(parseBackupJson("{not valid json").success).toBe(false);
    expect(parseBackupJson("[]").success).toBe(false);

    const validJson = serializeBackupEnvelope(createInitialLearnerState());
    const validObj = JSON.parse(validJson) as Record<string, unknown>;

    const unsupportedVersion = validateBackupEnvelope({
      ...validObj,
      schemaVersion: 2,
    });
    expect(unsupportedVersion.success).toBe(false);
    if (!unsupportedVersion.success) {
      expect(unsupportedVersion.error).toContain("Unsupported backup schema version");
    }

    const wrongApp = validateBackupEnvelope({
      ...validObj,
      appId: "other-app",
    });
    expect(wrongApp.success).toBe(false);

    const extraProp = validateBackupEnvelope({
      ...validObj,
      unexpectedField: true,
    });
    expect(extraProp.success).toBe(false);
  });

  it("rejects corrupted module/project records, unknown IDs, future study dates, and out-of-range weekly targets", () => {
    const baseState = makePartialState();
    const validEnvelope = JSON.parse(
      serializeBackupEnvelope(baseState)
    ) as {
      appId: string;
      schemaVersion: number;
      exportedAt: string;
      state: Record<string, unknown> & {
        settings: { weeklyTargetHours: number };
        moduleProgress: Record<string, unknown>;
        projectProgress: Record<string, unknown>;
        studySessions: Array<Record<string, unknown>>;
      };
    };

    // Missing module T12
    const missingModule = structuredClone(validEnvelope);
    delete missingModule.state.moduleProgress.T12;
    expect(validateBackupEnvelope(missingModule).success).toBe(false);

    // Unknown concept ID inside T01
    const unknownConcept = structuredClone(validEnvelope);
    (
      unknownConcept.state.moduleProgress.T01 as {
        completedConceptIds: string[];
      }
    ).completedConceptIds.push("T01.c999");
    expect(validateBackupEnvelope(unknownConcept).success).toBe(false);

    // Invalid GitHub URL in P01
    const badGithub = structuredClone(validEnvelope);
    (
      badGithub.state.projectProgress.P01 as { githubUrl: string }
    ).githubUrl = "javascript:alert(1)";
    expect(validateBackupEnvelope(badGithub).success).toBe(false);

    // Future study session date > localToday()
    const futureSession = structuredClone(validEnvelope);
    futureSession.state.studySessions[0]!.date = addLocalDays(localToday(), 1);
    expect(validateBackupEnvelope(futureSession).success).toBe(false);

    // Weekly target hours out of [0.5, 80] range
    const lowTarget = structuredClone(validEnvelope);
    lowTarget.state.settings.weeklyTargetHours = 0.25;
    expect(validateBackupEnvelope(lowTarget).success).toBe(false);

    const highTarget = structuredClone(validEnvelope);
    highTarget.state.settings.weeklyTargetHours = 81;
    expect(validateBackupEnvelope(highTarget).success).toBe(false);
  });

  it("computes accurate ImportPreviewSummary comparing current vs incoming state", () => {
    const emptyState = createInitialLearnerState(
      new Date("2026-11-27T08:00:00.000Z")
    );
    const partialState = makePartialState();

    // Importing partial backup over empty state
    const previewOntoEmpty = computeImportPreview(
      CURRICULUM_CATALOG,
      emptyState,
      partialState,
      "2026-11-27T10:00:00.000Z"
    );

    expect(previewOntoEmpty.current.overallCorePct).toBe(0);
    expect(previewOntoEmpty.current.totalXp).toBe(0);
    expect(previewOntoEmpty.impact.willOverwriteExistingProgress).toBe(false);

    expect(previewOntoEmpty.incoming.theoryCompletedCount).toBe(1); // T02
    expect(previewOntoEmpty.incoming.practicalCompletedCount).toBe(0);
    expect(previewOntoEmpty.incoming.totalHours).toBe(1.5);
    expect(previewOntoEmpty.incoming.sessionCount).toBe(1);
    // T01 (3*15=45) + T02 (6*15 + 50 = 140) + P01 (2*40 = 80) + 90m session (18) = 283 XP
    expect(previewOntoEmpty.incoming.totalXp).toBe(283);
    expect(previewOntoEmpty.impact.xpDelta).toBe(283);
    expect(previewOntoEmpty.impact.hoursDelta).toBe(1.5);
    expect(previewOntoEmpty.impact.deliverablesDelta).toBe(1);
    expect(previewOntoEmpty.impact.exportedAt).toBe("2026-11-27T10:00:00.000Z");

    // Importing empty backup over partial state flags overwrite
    const previewOverwrite = computeImportPreview(
      CURRICULUM_CATALOG,
      partialState,
      emptyState,
      "2026-11-27T11:00:00.000Z"
    );
    expect(previewOverwrite.impact.willOverwriteExistingProgress).toBe(true);
    expect(previewOverwrite.impact.xpDelta).toBe(-283);
    expect(previewOverwrite.impact.hoursDelta).toBe(-1.5);
    expect(previewOverwrite.impact.deliverablesDelta).toBe(-1);
  });
});
