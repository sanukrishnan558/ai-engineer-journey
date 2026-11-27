import { describe, expect, it } from "vitest";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import { computeAnalyticsSummary } from "@/lib/domain/analytics";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";

describe("Analytics Aggregator Engine (US6)", () => {
  it("returns empty weekly/monthly arrays and 0% comparisons with zero fabricated history on clean initial state", () => {
    const state = createInitialLearnerState(
      new Date("2026-11-27T10:00:00.000Z")
    );
    const analytics = computeAnalyticsSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );

    expect(analytics.overview).toEqual({
      totalHours: 0,
      totalSessions: 0,
      currentWeekHours: 0,
      weeklyTargetHours: 4,
      weeklyTargetProgressPct: 0,
      weeksMeetingTargetCount: 0,
    });

    expect(analytics.theoryVsPractical).toEqual({
      overallCorePct: 0,
      theoryPct: 0,
      practicalPct: 0,
      bridgesPct: 0,
      theoryHours: 0,
      practicalHours: 0,
      bridgeHours: 0,
      theorySessionsCount: 0,
      practicalSessionsCount: 0,
      bridgeSessionsCount: 0,
    });

    expect(analytics.weeklyActivity).toEqual([]);
    expect(analytics.monthlyActivity).toEqual([]);
    expect(analytics.currentWeekBaseline).toEqual({
      weekStart: "2026-11-23",
      weekEnd: "2026-11-29",
      label: "2026-11-23",
      totalHours: 0,
      theoryHours: 0,
      practicalHours: 0,
      bridgeHours: 0,
      sessionCount: 0,
      targetHours: 4,
      targetMet: false,
    });

    expect(analytics.moduleCompletionBreakdown).toHaveLength(12);
    expect(analytics.projectCompletionBreakdown).toHaveLength(5);
    expect(
      analytics.moduleCompletionBreakdown.every(
        (m) => m.progressPct === 0 && m.loggedHours === 0
      )
    ).toBe(true);
    expect(
      analytics.projectCompletionBreakdown.every(
        (p) => p.progressPct === 0 && p.loggedHours === 0
      )
    ).toBe(true);
  });

  it("bins weekly (Monday-Sunday) and monthly (YYYY-MM) sessions accurately and isolates optional bridges", () => {
    const initial = createInitialLearnerState();
    const state: LearnerState = {
      ...initial,
      settings: { weeklyTargetHours: 4 },
      moduleProgress: {
        ...initial.moduleProgress,
        T01: {
          ...initial.moduleProgress.T01,
          completedConceptIds: ["T01.c1", "T01.c2", "T01.c3"], // 3/9 = 33%
          updatedAt: "2026-11-27T09:00:00.000Z",
        },
        B01: {
          ...initial.moduleProgress.B01,
          completedConceptIds: CURRICULUM_CATALOG.modulesById.B01.concepts.map(
            (c) => c.id
          ),
          updatedAt: "2026-11-27T09:05:00.000Z",
        },
      },
      projectProgress: {
        ...initial.projectProgress,
        P01: {
          ...initial.projectProgress.P01,
          verifiedCheckIds: ["P01.ac1", "P01.ac2"], // 2/3 = 67%
          updatedAt: "2026-11-27T09:10:00.000Z",
        },
      },
      studySessions: [
        // October week (Mon 2026-10-19)
        {
          id: "s1",
          targetType: "theory",
          targetId: "T01",
          date: "2026-10-20",
          durationMinutes: 120,
          summaryNote: "Oct theory",
          createdAt: "2026-10-20T18:00:00.000Z",
        },
        // Nov week 1 (Mon 2026-11-16 .. Sun 2026-11-22) -> 240 mins = 4.0h (target met!)
        {
          id: "s2",
          targetType: "theory",
          targetId: "T01",
          date: "2026-11-18",
          durationMinutes: 150,
          summaryNote: "Nov week 1 theory",
          createdAt: "2026-11-18T18:00:00.000Z",
        },
        {
          id: "s3",
          targetType: "project",
          targetId: "P01",
          date: "2026-11-22", // Sunday -> belongs to 2026-11-16 week
          durationMinutes: 90,
          summaryNote: "Nov week 1 project",
          createdAt: "2026-11-22T18:00:00.000Z",
        },
        // Current week (Mon 2026-11-23 .. Sun 2026-11-29) -> 60 mins = 1.0h
        {
          id: "s4",
          targetType: "bridge",
          targetId: "B01",
          date: "2026-11-27",
          durationMinutes: 60,
          summaryNote: "Bridge refresh",
          createdAt: "2026-11-27T10:00:00.000Z",
        },
      ],
    };

    const analytics = computeAnalyticsSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );

    expect(analytics.overview).toEqual({
      totalHours: 7,
      totalSessions: 4,
      currentWeekHours: 1,
      weeklyTargetHours: 4,
      weeklyTargetProgressPct: 25,
      weeksMeetingTargetCount: 1,
    });

    // Bridges B01 is 100% (25% of 4 bridges), excluded from overallCorePct (1/17)
    expect(analytics.theoryVsPractical).toEqual({
      overallCorePct: 5.9,
      theoryPct: 2.8,
      practicalPct: 13.3,
      bridgesPct: 25,
      theoryHours: 4.5,
      practicalHours: 1.5,
      bridgeHours: 1,
      theorySessionsCount: 2,
      practicalSessionsCount: 1,
      bridgeSessionsCount: 1,
    });

    expect(analytics.weeklyActivity).toEqual([
      {
        weekStart: "2026-10-19",
        weekEnd: "2026-10-25",
        label: "2026-10-19",
        totalHours: 2,
        theoryHours: 2,
        practicalHours: 0,
        bridgeHours: 0,
        sessionCount: 1,
        targetHours: 4,
        targetMet: false,
      },
      {
        weekStart: "2026-11-16",
        weekEnd: "2026-11-22",
        label: "2026-11-16",
        totalHours: 4,
        theoryHours: 2.5,
        practicalHours: 1.5,
        bridgeHours: 0,
        sessionCount: 2,
        targetHours: 4,
        targetMet: true,
      },
      {
        weekStart: "2026-11-23",
        weekEnd: "2026-11-29",
        label: "2026-11-23",
        totalHours: 1,
        theoryHours: 0,
        practicalHours: 0,
        bridgeHours: 1,
        sessionCount: 1,
        targetHours: 4,
        targetMet: false,
      },
    ]);

    expect(analytics.monthlyActivity).toEqual([
      {
        monthKey: "2026-10",
        totalHours: 2,
        theoryHours: 2,
        practicalHours: 0,
        bridgeHours: 0,
        sessionCount: 1,
      },
      {
        monthKey: "2026-11",
        totalHours: 5,
        theoryHours: 2.5,
        practicalHours: 1.5,
        bridgeHours: 1,
        sessionCount: 3,
      },
    ]);

    const t01 = analytics.moduleCompletionBreakdown.find((m) => m.id === "T01");
    expect(t01?.progressPct).toBe(33);
    expect(t01?.loggedHours).toBe(4.5);

    const p01 = analytics.projectCompletionBreakdown.find((p) => p.id === "P01");
    expect(p01?.progressPct).toBe(67);
    expect(p01?.loggedHours).toBe(1.5);
  });
});
