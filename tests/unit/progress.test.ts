import { describe, expect, it } from "vitest";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import {
  computeDashboardSummary,
  getModuleSnapshot,
  getProjectSnapshot,
} from "@/lib/domain/progress";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";

function makeActiveState(overrides?: Partial<LearnerState>): LearnerState {
  const base = createInitialLearnerState(new Date("2026-11-27T10:00:00.000Z"));
  return {
    ...base,
    ...overrides,
  };
}

describe("computeDashboardSummary & Progress Engine (US1)", () => {
  it("returns clean zeroed metrics on initial state with T01 as Continue Learning target", () => {
    const state = createInitialLearnerState(new Date("2026-11-27T10:00:00.000Z"));
    const summary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );

    expect(summary.overallCoreProgressPct).toBe(0);
    expect(summary.coreTheoryProgressPct).toBe(0);
    expect(summary.practicalProgressPct).toBe(0);
    expect(summary.bridgesProgressPct).toBe(0);

    expect(summary.coreStatusCounts).toEqual({
      completed: 0,
      inProgress: 0,
      notStarted: 17,
    });
    expect(summary.theoryStatusCounts).toEqual({
      completed: 0,
      inProgress: 0,
      notStarted: 12,
    });
    expect(summary.practicalStatusCounts).toEqual({
      completed: 0,
      inProgress: 0,
      notStarted: 5,
    });
    expect(summary.bridgeStatusCounts).toEqual({
      completed: 0,
      inProgress: 0,
      notStarted: 4,
    });

    expect(summary.weeklyTargetHours).toBe(4);
    expect(summary.actualWeeklyHours).toBe(0);
    expect(summary.remainingWeeklyHours).toBe(4);
    expect(summary.weeklyTargetMet).toBe(false);

    expect(summary.continueLearningTarget).toEqual({
      kind: "theory",
      id: "T01",
      title: "Python and code structure",
      href: "/roadmap",
      status: "Not Started",
      progressPct: 0,
      completedSubItems: 0,
      totalSubItems: 9,
    });

    expect(summary.nextMilestone).toEqual({
      id: "first-core-concept",
      title: "First Core Concept",
      description: "Complete your first concept in Core Theory (T01–T12).",
      current: 0,
      target: 1,
      progressPct: 0,
    });
  });

  it("computes unweighted 1/17 overall mean, 1/12 theory, and 1/5 practical independently", () => {
    const base = createInitialLearnerState();
    const state = makeActiveState({
      moduleProgress: {
        ...base.moduleProgress,
        // T01 has 9 concepts -> 3/9 = 1/3
        T01: {
          ...base.moduleProgress.T01,
          completedConceptIds: ["T01.c1", "T01.c2", "T01.c3"],
          updatedAt: "2026-11-27T08:00:00.000Z",
        },
        // T02 has 6 concepts -> 6/6 = 1.0 (Completed)
        T02: {
          ...base.moduleProgress.T02,
          completedConceptIds: CURRICULUM_CATALOG.modulesById.T02.concepts.map(
            (c) => c.id
          ),
          updatedAt: "2026-11-27T09:00:00.000Z",
        },
      },
      projectProgress: {
        ...base.projectProgress,
        // P01 has 3 acceptance checks -> 2/3
        P01: {
          ...base.projectProgress.P01,
          verifiedCheckIds: ["P01.ac1", "P01.ac2"],
          updatedAt: "2026-11-27T09:30:00.000Z",
        },
      },
    });

    const summary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );

    // Theory mean: (1/3 + 1) / 12 = (4/3)/12 = 1/9 = 11.1%
    expect(summary.coreTheoryProgressPct).toBe(11.1);
    // Practical mean: (2/3) / 5 = 2/15 = 13.3%
    expect(summary.practicalProgressPct).toBe(13.3);
    // Overall core mean: (1/3 + 1 + 2/3) / 17 = 2 / 17 = 11.8%
    expect(summary.overallCoreProgressPct).toBe(11.8);

    expect(summary.coreStatusCounts).toEqual({
      completed: 1,
      inProgress: 2,
      notStarted: 14,
    });
    expect(summary.theoryStatusCounts).toEqual({
      completed: 1,
      inProgress: 1,
      notStarted: 10,
    });
    expect(summary.practicalStatusCounts).toEqual({
      completed: 0,
      inProgress: 1,
      notStarted: 4,
    });

    // Most recently updated In Progress deliverable is P01 (09:30 > 08:00)
    expect(summary.continueLearningTarget?.id).toBe("P01");
    expect(summary.continueLearningTarget?.href).toBe("/projects");
    expect(summary.continueLearningTarget?.progressPct).toBe(67);

    // T01 concept + T02 completed -> First Core Concept & First Core Module reached; next is First Practical Project
    expect(summary.nextMilestone).toEqual({
      id: "first-practical-project",
      title: "First Practical Project",
      description: "Verify all acceptance checks in 1 Practical Project.",
      current: 0,
      target: 1,
      progressPct: 0,
    });
  });

  it("excludes optional bridges (B01-B04) from all core percentages and counts", () => {
    const base = createInitialLearnerState();
    const state = makeActiveState({
      moduleProgress: {
        ...base.moduleProgress,
        B01: {
          ...base.moduleProgress.B01,
          completedConceptIds: CURRICULUM_CATALOG.modulesById.B01.concepts.map(
            (c) => c.id
          ),
          updatedAt: "2026-11-27T09:00:00.000Z",
        },
      },
    });

    const summary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );

    expect(summary.bridgesProgressPct).toBe(25);
    expect(summary.bridgeStatusCounts).toEqual({
      completed: 1,
      inProgress: 0,
      notStarted: 3,
    });
    expect(summary.overallCoreProgressPct).toBe(0);
    expect(summary.coreTheoryProgressPct).toBe(0);
    expect(summary.practicalProgressPct).toBe(0);
    expect(summary.coreStatusCounts).toEqual({
      completed: 0,
      inProgress: 0,
      notStarted: 17,
    });
  });

  it("aggregates Monday-Sunday weekly hours and clamps remaining hours at 0 when target is exceeded", () => {
    const state = makeActiveState({
      settings: { weeklyTargetHours: 4 },
      studySessions: [
        // Reference date 2026-11-27 (Fri): week is Mon 2026-11-23 .. Sun 2026-11-29
        {
          id: "s1",
          targetType: "theory",
          targetId: "T01",
          date: "2026-11-23",
          durationMinutes: 90,
          summaryNote: "Monday study",
          createdAt: "2026-11-23T18:00:00.000Z",
        },
        {
          id: "s2",
          targetType: "project",
          targetId: "P01",
          date: "2026-11-27",
          durationMinutes: 60,
          summaryNote: "Friday build",
          createdAt: "2026-11-27T10:00:00.000Z",
        },
        // Previous week (Sun 2026-11-22) -> excluded from current week
        {
          id: "s-prev",
          targetType: "theory",
          targetId: "T01",
          date: "2026-11-22",
          durationMinutes: 180,
          summaryNote: "Last week",
          createdAt: "2026-11-22T10:00:00.000Z",
        },
      ],
    });

    const partialWeek = computeDashboardSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );
    expect(partialWeek.actualWeeklyHours).toBe(2.5);
    expect(partialWeek.remainingWeeklyHours).toBe(1.5);
    expect(partialWeek.weeklyTargetMet).toBe(false);

    // Add 150 more minutes (total 300 mins = 5.0 hours > 4.0 target)
    const exceededState = makeActiveState({
      ...state,
      studySessions: [
        ...state.studySessions,
        {
          id: "s3",
          targetType: "bridge",
          targetId: "B01",
          date: "2026-11-29",
          durationMinutes: 150,
          summaryNote: "Sunday bridge review",
          createdAt: "2026-11-29T11:00:00.000Z",
        },
      ],
    });

    const exceededWeek = computeDashboardSummary(
      CURRICULUM_CATALOG,
      exceededState,
      "2026-11-27"
    );
    expect(exceededWeek.actualWeeklyHours).toBe(5);
    expect(exceededWeek.remainingWeeklyHours).toBe(0);
    expect(exceededWeek.weeklyTargetMet).toBe(true);
  });

  it("never advances practical projects when all theory modules are completed and handles full journey completion", () => {
    const base = createInitialLearnerState();
    const allTheoryCompleted = { ...base.moduleProgress };
    for (const mod of CURRICULUM_CATALOG.theoryModules) {
      allTheoryCompleted[mod.id] = {
        ...base.moduleProgress[mod.id],
        completedConceptIds: mod.concepts.map((c) => c.id),
        updatedAt: "2026-11-27T10:00:00.000Z",
      };
    }

    const theoryDoneState = makeActiveState({
      moduleProgress: allTheoryCompleted,
    });

    for (const project of CURRICULUM_CATALOG.practicalProjects) {
      const snap = getProjectSnapshot(project, theoryDoneState);
      expect(snap.status).toBe("Not Started");
      expect(snap.verifiedCount).toBe(0);
    }

    const theoryDoneSummary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      theoryDoneState,
      "2026-11-27"
    );
    expect(theoryDoneSummary.coreTheoryProgressPct).toBe(100);
    expect(theoryDoneSummary.practicalProgressPct).toBe(0);
    // 12 / 17 = 70.6%
    expect(theoryDoneSummary.overallCoreProgressPct).toBe(70.6);
    expect(theoryDoneSummary.continueLearningTarget?.id).toBe("P01");
    expect(theoryDoneSummary.nextMilestone?.id).toBe("first-practical-project");

    // Complete all practical projects too
    const allProjectsCompleted = { ...base.projectProgress };
    for (const project of CURRICULUM_CATALOG.practicalProjects) {
      allProjectsCompleted[project.id] = {
        ...base.projectProgress[project.id],
        verifiedCheckIds: project.acceptanceChecks.map((c) => c.id),
        updatedAt: "2026-11-27T11:00:00.000Z",
      };
    }

    const fullCompleteState = makeActiveState({
      moduleProgress: allTheoryCompleted,
      projectProgress: allProjectsCompleted,
    });

    const fullSummary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      fullCompleteState,
      "2026-11-27"
    );
    expect(fullSummary.overallCoreProgressPct).toBe(100);
    expect(fullSummary.coreStatusCounts).toEqual({
      completed: 17,
      inProgress: 0,
      notStarted: 0,
    });
    expect(fullSummary.continueLearningTarget).toBeNull();
    expect(fullSummary.nextMilestone).toBeNull();
  });

  it("reverts module status from Completed to In Progress when a concept is unchecked", () => {
    const base = createInitialLearnerState();
    const t02Def = CURRICULUM_CATALOG.modulesById.T02;
    const allT02Ids = t02Def.concepts.map((c) => c.id);

    const completedState = makeActiveState({
      moduleProgress: {
        ...base.moduleProgress,
        T02: {
          ...base.moduleProgress.T02,
          completedConceptIds: allT02Ids,
          updatedAt: "2026-11-27T10:00:00.000Z",
        },
      },
    });
    expect(getModuleSnapshot(t02Def, completedState).status).toBe("Completed");

    const revertedState = makeActiveState({
      moduleProgress: {
        ...base.moduleProgress,
        T02: {
          ...base.moduleProgress.T02,
          completedConceptIds: allT02Ids.slice(0, -1),
          updatedAt: "2026-11-27T10:05:00.000Z",
        },
      },
    });
    const revertedSnap = getModuleSnapshot(t02Def, revertedState);
    expect(revertedSnap.status).toBe("In Progress");
    expect(revertedSnap.completedCount).toBe(5);
    expect(revertedSnap.progressPct).toBe(83);
  });
});
