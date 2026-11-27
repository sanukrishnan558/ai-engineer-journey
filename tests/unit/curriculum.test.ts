import { describe, expect, it } from "vitest";
import {
  AWARENESS_ONLY_NOTE,
  CORE_MODULE_IDS,
  CURRICULUM_CATALOG,
  BRIDGE_MODULE_IDS,
  PRACTICAL_PROGRESSION_NOTE,
  PROJECT_IDS,
} from "@/lib/curriculum";
import {
  addLocalDays,
  formatLocalDate,
  getMonthKey,
  getWeekEndSunday,
  getWeekStartMonday,
  getWeekWindow,
  isDateInWeek,
  isValidLocalDate,
  localToday,
  parseLocalDate,
} from "@/lib/domain/dates";
import { computeDashboardSummary } from "@/lib/domain/progress";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import {
  HttpUrlSchema,
  StudySessionSchema,
  WeeklyTargetHoursSchema,
} from "@/lib/models/state";

describe("Curriculum Workbook Parity (T01-T12, B01-B04, P01-P05)", () => {
  it("contains exact 12 core theory modules with 96 concepts", () => {
    expect(CURRICULUM_CATALOG.theoryModules).toHaveLength(12);
    expect(CURRICULUM_CATALOG.theoryModules.map((m) => m.id)).toEqual(
      CORE_MODULE_IDS
    );

    const expectedCounts = [9, 6, 7, 8, 7, 8, 7, 9, 6, 9, 10, 10];
    const actualCounts = CURRICULUM_CATALOG.theoryModules.map(
      (m) => m.concepts.length
    );
    expect(actualCounts).toEqual(expectedCounts);

    const totalConcepts = actualCounts.reduce((a, b) => a + b, 0);
    expect(totalConcepts).toBe(96);

    expect(CURRICULUM_CATALOG.modulesById.T01.topic).toBe(
      "Python and code structure"
    );
    expect(CURRICULUM_CATALOG.modulesById.T12.topic).toBe(
      "Deployment and enterprise integration"
    );
  });

  it("contains exact 4 optional bridge modules with 19 concepts and Awareness-only note", () => {
    expect(CURRICULUM_CATALOG.bridgeModules).toHaveLength(4);
    expect(CURRICULUM_CATALOG.bridgeModules.map((m) => m.id)).toEqual(
      BRIDGE_MODULE_IDS
    );

    const expectedCounts = [4, 5, 5, 5];
    const actualCounts = CURRICULUM_CATALOG.bridgeModules.map(
      (m) => m.concepts.length
    );
    expect(actualCounts).toEqual(expectedCounts);
    expect(actualCounts.reduce((a, b) => a + b, 0)).toBe(19);

    expect(CURRICULUM_CATALOG.awarenessOnlyNote).toBe(AWARENESS_ONLY_NOTE);
    expect(CURRICULUM_CATALOG.awarenessOnlyNote).toContain(
      "Kubernetes, Terraform and MCP/connectors"
    );
  });

  it("contains exact 5 progressive practical projects with 18 acceptance checks", () => {
    expect(CURRICULUM_CATALOG.practicalProjects).toHaveLength(5);
    expect(CURRICULUM_CATALOG.practicalProjects.map((p) => p.id)).toEqual(
      PROJECT_IDS
    );

    const expectedCounts = [3, 4, 3, 4, 4];
    const actualCounts = CURRICULUM_CATALOG.practicalProjects.map(
      (p) => p.acceptanceChecks.length
    );
    expect(actualCounts).toEqual(expectedCounts);
    expect(actualCounts.reduce((a, b) => a + b, 0)).toBe(18);

    expect(CURRICULUM_CATALOG.practicalProgressionNote).toBe(
      PRACTICAL_PROGRESSION_NOTE
    );
    expect(CURRICULUM_CATALOG.projectsById.P01.title).toBe(
      "Backend API service"
    );
    expect(CURRICULUM_CATALOG.projectsById.P05.title).toBe(
      "Integrated production capstone"
    );
  });

  it("initializes a zeroed, non-fabricated clean initial state", () => {
    const state = createInitialLearnerState(new Date("2026-11-27T06:00:00.000Z"));
    expect(state.schemaVersion).toBe(1);
    expect(state.settings.weeklyTargetHours).toBe(4);
    expect(state.studySessions).toEqual([]);
    expect(state.achievementUnlockTimestamps).toEqual({});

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
    expect(summary.weeklyTargetHours).toBe(4);
    expect(summary.actualWeeklyHours).toBe(0);
    expect(summary.remainingWeeklyHours).toBe(4);
    expect(summary.continueLearningTarget?.id).toBe("T01");
    expect(summary.nextMilestone?.id).toBe("first-core-concept");
  });
});

describe("Local Date & Calendar Week Utilities", () => {
  it("formats and parses strict YYYY-MM-DD local dates", () => {
    const sample = new Date(2026, 10, 27); // Nov 27, 2026
    expect(formatLocalDate(sample)).toBe("2026-11-27");
    expect(localToday(sample)).toBe("2026-11-27");

    expect(parseLocalDate("2026-11-27")).not.toBeNull();
    expect(isValidLocalDate("2026-02-28")).toBe(true);
    expect(isValidLocalDate("2026-02-29")).toBe(false); // 2026 not leap year
    expect(isValidLocalDate("2024-02-29")).toBe(true); // 2024 leap year
    expect(isValidLocalDate("2026-13-01")).toBe(false);
    expect(isValidLocalDate("2026-11-31")).toBe(false);
  });

  it("computes Monday-Sunday local calendar weeks across week and month boundaries", () => {
    // 2026-11-27 is Friday; Monday is 2026-11-23, Sunday is 2026-11-29
    expect(getWeekStartMonday("2026-11-27")).toBe("2026-11-23");
    expect(getWeekEndSunday("2026-11-27")).toBe("2026-11-29");
    expect(getWeekWindow("2026-11-29")).toEqual({
      start: "2026-11-23",
      end: "2026-11-29",
    });

    // Monday starts a new week
    expect(getWeekStartMonday("2026-11-30")).toBe("2026-11-30");
    expect(getWeekEndSunday("2026-11-30")).toBe("2026-12-06");

    expect(isDateInWeek("2026-11-23", "2026-11-27")).toBe(true);
    expect(isDateInWeek("2026-11-29", "2026-11-27")).toBe(true);
    expect(isDateInWeek("2026-11-22", "2026-11-27")).toBe(false);
    expect(isDateInWeek("2026-11-30", "2026-11-27")).toBe(false);

    expect(addLocalDays("2026-11-29", 2)).toBe("2026-12-01");
    expect(getMonthKey("2026-11-27")).toBe("2026-11");
  });
});

describe("State & Input Zod Validation", () => {
  it("rejects future-dated study sessions and invalid durations/targets", () => {
    const tomorrow = addLocalDays(localToday(), 1);
    const futureSession = StudySessionSchema.safeParse({
      id: "sess-future",
      targetType: "theory",
      targetId: "T01",
      date: tomorrow,
      durationMinutes: 30,
      summaryNote: "Attempted future log",
      createdAt: new Date().toISOString(),
    });
    expect(futureSession.success).toBe(false);

    const zeroDuration = StudySessionSchema.safeParse({
      id: "sess-zero",
      targetType: "theory",
      targetId: "T01",
      date: localToday(),
      durationMinutes: 0,
      summaryNote: "",
      createdAt: new Date().toISOString(),
    });
    expect(zeroDuration.success).toBe(false);

    const mismatchedCategory = StudySessionSchema.safeParse({
      id: "sess-mismatch",
      targetType: "project",
      targetId: "T01",
      date: localToday(),
      durationMinutes: 45,
      summaryNote: "",
      createdAt: new Date().toISOString(),
    });
    expect(mismatchedCategory.success).toBe(false);
  });

  it("validates http/https URLs and weekly target hour bounds", () => {
    expect(HttpUrlSchema.safeParse("https://github.com/org/repo").success).toBe(
      true
    );
    expect(HttpUrlSchema.safeParse("http://localhost:3000").success).toBe(true);
    expect(HttpUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(HttpUrlSchema.safeParse("not-a-url").success).toBe(false);

    expect(WeeklyTargetHoursSchema.safeParse(4).success).toBe(true);
    expect(WeeklyTargetHoursSchema.safeParse(0.5).success).toBe(true);
    expect(WeeklyTargetHoursSchema.safeParse(80).success).toBe(true);
    expect(WeeklyTargetHoursSchema.safeParse(0.25).success).toBe(false);
    expect(WeeklyTargetHoursSchema.safeParse(100).success).toBe(false);
  });
});
