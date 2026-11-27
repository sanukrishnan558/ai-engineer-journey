import { describe, expect, it } from "vitest";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import {
  computeStudyStreak,
  evaluateGamification,
  syncAchievementUnlockTimestamps,
} from "@/lib/domain/gamification";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";

function withCompletedModules(
  base: LearnerState,
  ids: readonly (keyof LearnerState["moduleProgress"])[]
): LearnerState {
  const moduleProgress = { ...base.moduleProgress };
  for (const id of ids) {
    const def = CURRICULUM_CATALOG.modulesById[id];
    moduleProgress[id] = {
      ...base.moduleProgress[id],
      completedConceptIds: def.concepts.map((c) => c.id),
      updatedAt: "2026-11-27T10:00:00.000Z",
    };
  }
  return { ...base, moduleProgress };
}

function withCompletedProjects(
  base: LearnerState,
  ids: readonly (keyof LearnerState["projectProgress"])[]
): LearnerState {
  const projectProgress = { ...base.projectProgress };
  for (const id of ids) {
    const def = CURRICULUM_CATALOG.projectsById[id];
    projectProgress[id] = {
      ...base.projectProgress[id],
      verifiedCheckIds: def.acceptanceChecks.map((c) => c.id),
      updatedAt: "2026-11-27T10:00:00.000Z",
    };
  }
  return { ...base, projectProgress };
}

describe("Gamification Engine (XP, Levels, Streaks & Achievements) (US5)", () => {
  it("starts at 0 XP, Level 1, 0 streak, and 0/12 unlocked achievements on clean initial state", () => {
    const state = createInitialLearnerState(
      new Date("2026-11-27T10:00:00.000Z")
    );
    const snap = evaluateGamification(CURRICULUM_CATALOG, state, "2026-11-27");

    expect(snap.totalXp).toBe(0);
    expect(snap.xpBreakdown).toEqual({
      coreTheoryXp: 0,
      practicalXp: 0,
      bridgeXp: 0,
      sessionXp: 0,
      totalXp: 0,
    });
    expect(snap.currentLevel).toBe(1);
    expect(snap.xpForCurrentLevel).toBe(0);
    expect(snap.xpForNextLevel).toBe(150);
    expect(snap.xpToNextLevel).toBe(150);
    expect(snap.unlockedCount).toBe(0);
    expect(snap.totalAchievements).toBe(12);
    expect(snap.streak).toEqual({
      currentStreakDays: 0,
      longestStreakDays: 0,
      activeStudyDays: 0,
      studiedToday: false,
      lastStudyDate: null,
    });
    expect(snap.achievements.every((a) => !a.unlocked && a.unlockedAt === null)).toBe(
      true
    );
  });

  it("awards exact XP weights for theory, practical, bridges (separate), and study sessions", () => {
    const base = createInitialLearnerState();
    // T01 partial: 2 concepts (2 * 15 = 30 XP)
    // T02 complete: 6 concepts (90) + module bonus (50) = 140 XP -> total coreTheoryXp = 170 XP
    // P01 complete: 3 checks (120) + project bonus (150) = 270 XP -> practicalXp = 270 XP
    // B01 complete: 4 concepts (40) + bridge bonus (25) = 65 XP -> bridgeXp = 65 XP
    // Sessions: 3 mins (min 1 XP) + 27 mins (floor(27/5) = 5 XP) -> sessionXp = 6 XP
    let state = withCompletedModules(base, ["T02", "B01"]);
    state = withCompletedProjects(state, ["P01"]);
    state = {
      ...state,
      moduleProgress: {
        ...state.moduleProgress,
        T01: {
          ...state.moduleProgress.T01,
          completedConceptIds: ["T01.c1", "T01.c2"],
        },
      },
      studySessions: [
        {
          id: "s1",
          targetType: "theory",
          targetId: "T01",
          date: "2026-11-26",
          durationMinutes: 3,
          summaryNote: "",
          createdAt: "2026-11-26T10:00:00.000Z",
        },
        {
          id: "s2",
          targetType: "project",
          targetId: "P01",
          date: "2026-11-27",
          durationMinutes: 27,
          summaryNote: "",
          createdAt: "2026-11-27T10:00:00.000Z",
        },
      ],
    };

    const snap = evaluateGamification(CURRICULUM_CATALOG, state, "2026-11-27");
    expect(snap.xpBreakdown).toEqual({
      coreTheoryXp: 170,
      practicalXp: 270,
      bridgeXp: 65,
      sessionXp: 6,
      totalXp: 511,
    });
    // Level 3 starts at 350, Level 4 starts at 650
    expect(snap.currentLevel).toBe(3);
    expect(snap.xpForCurrentLevel).toBe(350);
    expect(snap.xpForNextLevel).toBe(650);
    expect(snap.xpToNextLevel).toBe(139);
  });

  it("prevents duplicate XP across repeated toggles and reverses XP & achievement timestamps on undo", () => {
    let state = createInitialLearnerState();
    const now1 = "2026-11-27T10:00:00.000Z";
    const now2 = "2026-11-27T10:05:00.000Z";

    // Toggle T01.c1 on -> +15 XP & unlocks First Spark
    for (let i = 0; i < 10; i += 1) {
      const checked = i % 2 === 0;
      state = {
        ...state,
        moduleProgress: {
          ...state.moduleProgress,
          T01: {
            ...state.moduleProgress.T01,
            completedConceptIds: checked ? ["T01.c1"] : [],
          },
        },
      };
      state = {
        ...state,
        achievementUnlockTimestamps: syncAchievementUnlockTimestamps(
          CURRICULUM_CATALOG,
          state,
          now1
        ),
      };
    }

    // After 10 toggles (0..9, ends at i=9 unchecked -> 0 XP, locked)
    const afterEvenToggles = evaluateGamification(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );
    expect(afterEvenToggles.totalXp).toBe(0);
    expect(afterEvenToggles.unlockedCount).toBe(0);
    expect(state.achievementUnlockTimestamps).toEqual({});

    // Re-check T01.c1 -> still strictly +15 XP (never duplicated)
    state = {
      ...state,
      moduleProgress: {
        ...state.moduleProgress,
        T01: {
          ...state.moduleProgress.T01,
          completedConceptIds: ["T01.c1"],
        },
      },
    };
    state = {
      ...state,
      achievementUnlockTimestamps: syncAchievementUnlockTimestamps(
        CURRICULUM_CATALOG,
        state,
        now2
      ),
    };

    const rechecked = evaluateGamification(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );
    expect(rechecked.totalXp).toBe(15);
    const firstSpark = rechecked.achievements.find((a) => a.id === "first-spark");
    expect(firstSpark?.unlocked).toBe(true);
    expect(firstSpark?.unlockedAt).toBe(now2);
  });

  it("evaluates all 12 achievement unlock and reversal conditions accurately", () => {
    const base = createInitialLearnerState();

    // Complete all 12 core theory modules, all 5 practical projects, B01, and 240m session this week
    let full = withCompletedModules(base, [
      "T01",
      "T02",
      "T03",
      "T04",
      "T05",
      "T06",
      "T07",
      "T08",
      "T09",
      "T10",
      "T11",
      "T12",
      "B01",
    ]);
    full = withCompletedProjects(full, ["P01", "P02", "P03", "P04", "P05"]);
    full = {
      ...full,
      studySessions: [
        {
          id: "s-week",
          targetType: "theory",
          targetId: "T01",
          date: "2026-11-27",
          durationMinutes: 240,
          summaryNote: "4 hours deep work",
          createdAt: "2026-11-27T12:00:00.000Z",
        },
      ],
    };
    full = {
      ...full,
      achievementUnlockTimestamps: syncAchievementUnlockTimestamps(
        CURRICULUM_CATALOG,
        full,
        "2026-11-27T12:00:00.000Z"
      ),
    };

    const fullSnap = evaluateGamification(CURRICULUM_CATALOG, full, "2026-11-27");
    expect(fullSnap.unlockedCount).toBe(12);
    // 12 core theory (2040) + 5 practical (1470) + B01 (65) + 240m session (48) = 3623 XP -> Level 8
    expect(fullSnap.totalXp).toBe(3623);
    expect(fullSnap.currentLevel).toBe(8);

    // Undo one check in P03 and delete study session -> reverses LLM Craftsman, AI Engineer Capstone,
    // Full Journey Complete, Deep Work Starter, and Weekly Target Met
    const partialUndo: LearnerState = {
      ...full,
      projectProgress: {
        ...full.projectProgress,
        P03: {
          ...full.projectProgress.P03,
          verifiedCheckIds: ["P03.ac1", "P03.ac2"],
        },
      },
      studySessions: [],
    };
    const syncedUndo: LearnerState = {
      ...partialUndo,
      achievementUnlockTimestamps: syncAchievementUnlockTimestamps(
        CURRICULUM_CATALOG,
        partialUndo,
        "2026-11-27T13:00:00.000Z"
      ),
    };

    const undoSnap = evaluateGamification(
      CURRICULUM_CATALOG,
      syncedUndo,
      "2026-11-27"
    );
    const unlockedIds = new Set(
      undoSnap.achievements.filter((a) => a.unlocked).map((a) => a.id)
    );
    expect(unlockedIds.has("llm-craftsman")).toBe(false);
    expect(unlockedIds.has("ai-engineer-capstone")).toBe(false);
    expect(unlockedIds.has("full-journey-complete")).toBe(false);
    expect(unlockedIds.has("deep-work-starter")).toBe(false);
    expect(unlockedIds.has("weekly-target-met")).toBe(false);
    expect(unlockedIds.has("theory-graduate")).toBe(true);
    expect(unlockedIds.has("bridge-builder")).toBe(true);
  });

  it("computes consecutive-day current and longest streaks and resets current streak after missed days", () => {
    const base = createInitialLearnerState();
    const makeSession = (id: string, date: string) => ({
      id,
      targetType: "theory" as const,
      targetId: "T01" as const,
      date,
      durationMinutes: 30,
      summaryNote: "",
      createdAt: `${date}T10:00:00.000Z`,
    });

    // Historical 4-day streak (Nov 10..13), missed Nov 14..24, active 2-day streak ending yesterday (Nov 25, 26)
    const activeFromYesterday: LearnerState = {
      ...base,
      studySessions: [
        makeSession("1", "2026-11-10"),
        makeSession("2", "2026-11-11"),
        makeSession("3", "2026-11-12"),
        makeSession("4", "2026-11-13"),
        makeSession("5", "2026-11-25"),
        makeSession("6", "2026-11-26"),
        makeSession("7", "2026-11-26"), // duplicate same day counts as 1 study day
      ],
    };

    const streakOnNov27 = computeStudyStreak(activeFromYesterday, "2026-11-27");
    expect(streakOnNov27).toEqual({
      currentStreakDays: 2,
      longestStreakDays: 4,
      activeStudyDays: 6,
      studiedToday: false,
      lastStudyDate: "2026-11-26",
    });

    // Missed Nov 27 as well -> on Nov 28 current streak resets to 0 while longest stays 4
    const streakOnNov28 = computeStudyStreak(activeFromYesterday, "2026-11-28");
    expect(streakOnNov28.currentStreakDays).toBe(0);
    expect(streakOnNov28.longestStreakDays).toBe(4);
  });
});
