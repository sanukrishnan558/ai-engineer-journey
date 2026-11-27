import { describe, expect, it } from "vitest";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import { addLocalDays, localToday } from "@/lib/domain/dates";
import {
  computeDashboardSummary,
  getModuleSnapshot,
  getProjectSnapshot,
} from "@/lib/domain/progress";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import {
  ResourceLinkSchema,
  StudySessionSchema,
  type LearnerState,
} from "@/lib/models/state";

describe("Theory Roadmap Domain & Validation (US2)", () => {
  it("transitions module status across Not Started, In Progress, Completed, and reverses on uncheck", () => {
    const initial = createInitialLearnerState(
      new Date("2026-11-27T10:00:00.000Z")
    );
    const t01 = CURRICULUM_CATALOG.modulesById.T01;

    // 1. Not Started
    expect(getModuleSnapshot(t01, initial).status).toBe("Not Started");
    expect(getModuleSnapshot(t01, initial).progressPct).toBe(0);

    // 2. Partial concepts -> In Progress
    const partialState: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        T01: {
          ...initial.moduleProgress.T01,
          completedConceptIds: ["T01.c1", "T01.c2", "T01.c3", "T01.c4"],
          updatedAt: "2026-11-27T10:05:00.000Z",
        },
      },
    };
    const partialSnap = getModuleSnapshot(t01, partialState);
    expect(partialSnap.status).toBe("In Progress");
    expect(partialSnap.completedCount).toBe(4);
    expect(partialSnap.totalCount).toBe(9);
    expect(partialSnap.progressPct).toBe(44);

    // 3. All concepts -> Completed
    const completedState: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        T01: {
          ...initial.moduleProgress.T01,
          completedConceptIds: t01.concepts.map((c) => c.id),
          updatedAt: "2026-11-27T10:15:00.000Z",
        },
      },
    };
    const completedSnap = getModuleSnapshot(t01, completedState);
    expect(completedSnap.status).toBe("Completed");
    expect(completedSnap.progressPct).toBe(100);

    // 4. Uncheck one concept -> reverts to In Progress
    const revertedState: LearnerState = {
      ...completedState,
      moduleProgress: {
        ...completedState.moduleProgress,
        T01: {
          ...completedState.moduleProgress.T01,
          completedConceptIds: t01.concepts.slice(0, -1).map((c) => c.id),
          updatedAt: "2026-11-27T10:20:00.000Z",
        },
      },
    };
    const revertedSnap = getModuleSnapshot(t01, revertedState);
    expect(revertedSnap.status).toBe("In Progress");
    expect(revertedSnap.completedCount).toBe(8);
    expect(revertedSnap.progressPct).toBe(89);

    // 5. Practical projects remain completely unaffected
    for (const project of CURRICULUM_CATALOG.practicalProjects) {
      expect(getProjectSnapshot(project, completedState).status).toBe(
        "Not Started"
      );
    }
  });

  it("treats notes, resources, or logged sessions with 0 concepts as In Progress", () => {
    const initial = createInitialLearnerState();
    const t03 = CURRICULUM_CATALOG.modulesById.T03;

    const notesOnly: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        T03: {
          ...initial.moduleProgress.T03,
          notes: "Reviewed HTTP status codes",
          updatedAt: "2026-11-27T10:00:00.000Z",
        },
      },
    };
    expect(getModuleSnapshot(t03, notesOnly).status).toBe("In Progress");
    expect(getModuleSnapshot(t03, notesOnly).progressPct).toBe(0);

    const resourceOnly: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        T03: {
          ...initial.moduleProgress.T03,
          resources: [
            {
              id: "r1",
              title: "MDN HTTP",
              url: "https://developer.mozilla.org/en-US/docs/Web/HTTP",
              createdAt: "2026-11-27T10:00:00.000Z",
            },
          ],
          updatedAt: "2026-11-27T10:00:00.000Z",
        },
      },
    };
    expect(getModuleSnapshot(t03, resourceOnly).status).toBe("In Progress");

    const sessionOnly: LearnerState = {
      ...initial,
      studySessions: [
        {
          id: "s1",
          targetType: "theory",
          targetId: "T03",
          date: "2026-11-27",
          durationMinutes: 30,
          summaryNote: "Read REST docs",
          createdAt: "2026-11-27T10:00:00.000Z",
        },
      ],
    };
    const sessionSnap = getModuleSnapshot(t03, sessionOnly);
    expect(sessionSnap.status).toBe("In Progress");
    expect(sessionSnap.totalLoggedMinutes).toBe(30);

    const summary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      sessionOnly,
      "2026-11-27"
    );
    expect(summary.actualWeeklyHours).toBe(0.5);
  });

  it("validates ResourceLink URLs and titles strictly", () => {
    const nowIso = new Date().toISOString();

    expect(
      ResourceLinkSchema.safeParse({
        id: "res-1",
        title: "FastAPI Tutorial",
        url: "https://fastapi.tiangolo.com/",
        createdAt: nowIso,
      }).success
    ).toBe(true);

    expect(
      ResourceLinkSchema.safeParse({
        id: "res-2",
        title: "Empty URL",
        url: "",
        createdAt: nowIso,
      }).success
    ).toBe(false);

    expect(
      ResourceLinkSchema.safeParse({
        id: "res-3",
        title: "XSS URL",
        url: "javascript:alert(1)",
        createdAt: nowIso,
      }).success
    ).toBe(false);

    expect(
      ResourceLinkSchema.safeParse({
        id: "res-4",
        title: "   ",
        url: "https://example.com",
        createdAt: nowIso,
      }).success
    ).toBe(false);
  });

  it("validates StudySession durations and rejects future or invalid local dates", () => {
    const today = localToday();
    const tomorrow = addLocalDays(today, 1);
    const nowIso = new Date().toISOString();

    expect(
      StudySessionSchema.safeParse({
        id: "s-valid",
        targetType: "theory",
        targetId: "T01",
        date: today,
        durationMinutes: 45,
        summaryNote: "Focused study",
        createdAt: nowIso,
      }).success
    ).toBe(true);

    // Rejects future date > localToday()
    expect(
      StudySessionSchema.safeParse({
        id: "s-future",
        targetType: "theory",
        targetId: "T01",
        date: tomorrow,
        durationMinutes: 45,
        summaryNote: "",
        createdAt: nowIso,
      }).success
    ).toBe(false);

    // Rejects invalid calendar date
    expect(
      StudySessionSchema.safeParse({
        id: "s-invalid-date",
        targetType: "theory",
        targetId: "T01",
        date: "2026-02-30",
        durationMinutes: 30,
        summaryNote: "",
        createdAt: nowIso,
      }).success
    ).toBe(false);

    // Rejects 0, negative, fractional, and > 1440 durations
    for (const badDuration of [0, -15, 12.5, 1441]) {
      expect(
        StudySessionSchema.safeParse({
          id: `s-dur-${badDuration}`,
          targetType: "theory",
          targetId: "T01",
          date: today,
          durationMinutes: badDuration,
          summaryNote: "",
          createdAt: nowIso,
        }).success
      ).toBe(false);
    }
  });
});
