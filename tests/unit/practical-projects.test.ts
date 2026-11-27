import { describe, expect, it } from "vitest";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import {
  computeDashboardSummary,
  getProjectSnapshot,
} from "@/lib/domain/progress";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import {
  ProjectProgressRecordSchema,
  type LearnerState,
} from "@/lib/models/state";

describe("Practical Projects Domain & Validation (US3)", () => {
  it("keeps P01-P05 at Not Started (0%) even when all T01-T12 and B01-B04 modules are 100% completed", () => {
    const base = createInitialLearnerState(
      new Date("2026-11-27T10:00:00.000Z")
    );
    const allModulesCompleted = { ...base.moduleProgress };
    for (const mod of CURRICULUM_CATALOG.allModules) {
      allModulesCompleted[mod.id] = {
        ...base.moduleProgress[mod.id],
        completedConceptIds: mod.concepts.map((c) => c.id),
        updatedAt: "2026-11-27T10:00:00.000Z",
      };
    }

    const state: LearnerState = {
      ...base,
      moduleProgress: allModulesCompleted,
    };

    for (const project of CURRICULUM_CATALOG.practicalProjects) {
      const snap = getProjectSnapshot(project, state);
      expect(snap.status).toBe("Not Started");
      expect(snap.verifiedCount).toBe(0);
      expect(snap.progressPct).toBe(0);
    }

    const summary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );
    expect(summary.coreTheoryProgressPct).toBe(100);
    expect(summary.bridgesProgressPct).toBe(100);
    expect(summary.practicalProgressPct).toBe(0);
    expect(summary.practicalStatusCounts).toEqual({
      completed: 0,
      inProgress: 0,
      notStarted: 5,
    });
  });

  it("computes proportional acceptance-check progress, completion, and reversal", () => {
    const base = createInitialLearnerState();
    const p01 = CURRICULUM_CATALOG.projectsById.P01;

    const twoOfThree: LearnerState = {
      ...base,
      projectProgress: {
        ...base.projectProgress,
        P01: {
          ...base.projectProgress.P01,
          verifiedCheckIds: ["P01.ac1", "P01.ac2"],
          updatedAt: "2026-11-27T10:10:00.000Z",
        },
      },
    };
    const partialSnap = getProjectSnapshot(p01, twoOfThree);
    expect(partialSnap.status).toBe("In Progress");
    expect(partialSnap.verifiedCount).toBe(2);
    expect(partialSnap.totalCount).toBe(3);
    expect(partialSnap.progressPct).toBe(67);

    const summaryPartial = computeDashboardSummary(
      CURRICULUM_CATALOG,
      twoOfThree,
      "2026-11-27"
    );
    // (2/3) / 5 = 13.3%
    expect(summaryPartial.practicalProgressPct).toBe(13.3);
    // (2/3) / 17 = 3.9%
    expect(summaryPartial.overallCoreProgressPct).toBe(3.9);

    const completed: LearnerState = {
      ...twoOfThree,
      projectProgress: {
        ...twoOfThree.projectProgress,
        P01: {
          ...twoOfThree.projectProgress.P01,
          verifiedCheckIds: p01.acceptanceChecks.map((c) => c.id),
          updatedAt: "2026-11-27T10:20:00.000Z",
        },
      },
    };
    expect(getProjectSnapshot(p01, completed).status).toBe("Completed");
    expect(getProjectSnapshot(p01, completed).progressPct).toBe(100);

    // Reverting one check returns to In Progress
    const reverted: LearnerState = {
      ...completed,
      projectProgress: {
        ...completed.projectProgress,
        P01: {
          ...completed.projectProgress.P01,
          verifiedCheckIds: ["P01.ac1"],
          updatedAt: "2026-11-27T10:30:00.000Z",
        },
      },
    };
    const revertedSnap = getProjectSnapshot(p01, reverted);
    expect(revertedSnap.status).toBe("In Progress");
    expect(revertedSnap.progressPct).toBe(33);
  });

  it("marks project In Progress when notes, evidence, githubUrl, or session exist without checks", () => {
    const base = createInitialLearnerState();
    const p02 = CURRICULUM_CATALOG.projectsById.P02;

    const withGithub: LearnerState = {
      ...base,
      projectProgress: {
        ...base.projectProgress,
        P02: {
          ...base.projectProgress.P02,
          githubUrl: "https://github.com/example/structured-llm",
          updatedAt: "2026-11-27T10:00:00.000Z",
        },
      },
    };
    const snap = getProjectSnapshot(p02, withGithub);
    expect(snap.status).toBe("In Progress");
    expect(snap.verifiedCount).toBe(0);
    expect(snap.progressPct).toBe(0);
  });

  it("validates ProjectProgressRecord githubUrl and check IDs via Zod", () => {
    const nowIso = new Date().toISOString();

    expect(
      ProjectProgressRecordSchema.safeParse({
        projectId: "P01",
        verifiedCheckIds: ["P01.ac1"],
        notes: "Working CRUD",
        evidenceSummary: "All pytest routes passing",
        githubUrl: "https://github.com/example/p01",
        updatedAt: nowIso,
      }).success
    ).toBe(true);

    // Empty githubUrl is permitted
    expect(
      ProjectProgressRecordSchema.safeParse({
        projectId: "P01",
        verifiedCheckIds: [],
        notes: "",
        evidenceSummary: "",
        githubUrl: "",
        updatedAt: null,
      }).success
    ).toBe(true);

    // Invalid protocol or malformed URL rejected
    expect(
      ProjectProgressRecordSchema.safeParse({
        projectId: "P01",
        verifiedCheckIds: [],
        notes: "",
        evidenceSummary: "",
        githubUrl: "javascript:alert(1)",
        updatedAt: nowIso,
      }).success
    ).toBe(false);

    expect(
      ProjectProgressRecordSchema.safeParse({
        projectId: "P01",
        verifiedCheckIds: [],
        notes: "",
        evidenceSummary: "",
        githubUrl: "github.com/missing-scheme",
        updatedAt: nowIso,
      }).success
    ).toBe(false);

    // Check ID belonging to another project rejected
    expect(
      ProjectProgressRecordSchema.safeParse({
        projectId: "P01",
        verifiedCheckIds: ["P02.ac1"],
        notes: "",
        evidenceSummary: "",
        githubUrl: "",
        updatedAt: nowIso,
      }).success
    ).toBe(false);
  });
});
