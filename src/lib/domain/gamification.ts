import type { CurriculumCatalog } from "@/lib/curriculum";
import {
  addLocalDays,
  getWeekStartMonday,
  localToday,
} from "@/lib/domain/dates";
import { getModuleSnapshot, getProjectSnapshot } from "@/lib/domain/progress";
import type { AchievementId, LearnerState } from "@/lib/models/state";

export interface XpBreakdown {
  readonly coreTheoryXp: number;
  readonly practicalXp: number;
  readonly bridgeXp: number;
  readonly sessionXp: number;
  readonly totalXp: number;
}

export interface LevelTier {
  readonly level: number;
  readonly title: string;
  readonly minXp: number;
}

export const LEVEL_TIERS: readonly LevelTier[] = [
  { level: 1, title: "Foundations Explorer", minXp: 0 },
  { level: 2, title: "Syntax Apprentice", minXp: 150 },
  { level: 3, title: "API Builder", minXp: 350 },
  { level: 4, title: "Data & RAG Engineer", minXp: 650 },
  { level: 5, title: "LLM Practitioner", minXp: 1050 },
  { level: 6, title: "Workflow Architect", minXp: 1550 },
  { level: 7, title: "Evaluation Specialist", minXp: 2150 },
  { level: 8, title: "Production Engineer", minXp: 2850 },
  { level: 9, title: "Systems Lead", minXp: 3650 },
  { level: 10, title: "AI Engineer Master", minXp: 4500 },
];

export type AchievementCategory =
  | "Theory"
  | "Practical"
  | "Consistency"
  | "Bridges"
  | "Capstone";

export interface AchievementStatus {
  readonly id: AchievementId;
  readonly title: string;
  readonly description: string;
  readonly category: AchievementCategory;
  readonly unlocked: boolean;
  readonly unlockedAt: string | null;
  readonly current: number;
  readonly target: number;
  readonly progressRatio: number;
  readonly progressPct: number;
}

export interface StreakSummary {
  readonly currentStreakDays: number;
  readonly longestStreakDays: number;
  readonly activeStudyDays: number;
  readonly studiedToday: boolean;
  readonly lastStudyDate: string | null;
}

export interface GamificationSnapshot {
  readonly totalXp: number;
  readonly xpBreakdown: XpBreakdown;
  readonly currentLevel: number;
  readonly levelTitle: string;
  readonly xpForCurrentLevel: number;
  readonly xpForNextLevel: number | null;
  readonly xpToNextLevel: number;
  readonly levelProgressPct: number;
  readonly streak: StreakSummary;
  readonly achievements: readonly AchievementStatus[];
  readonly unlockedCount: number;
  readonly totalAchievements: number;
}

/**
 * Deterministic XP computation derived strictly from current verified LearnerState.
 * Toggling an item repeatedly yields identical XP; unchecking or deleting reverses XP.
 */
export function computeXpBreakdown(
  catalog: CurriculumCatalog,
  state: LearnerState
): XpBreakdown {
  let coreTheoryXp = 0;
  let practicalXp = 0;
  let bridgeXp = 0;
  let sessionXp = 0;

  for (const mod of catalog.theoryModules) {
    const snap = getModuleSnapshot(mod, state);
    coreTheoryXp += snap.completedCount * 15;
    if (snap.status === "Completed") {
      coreTheoryXp += 50;
    }
  }

  for (const project of catalog.practicalProjects) {
    const snap = getProjectSnapshot(project, state);
    practicalXp += snap.verifiedCount * 40;
    if (snap.status === "Completed") {
      practicalXp += 150;
    }
  }

  for (const bridge of catalog.bridgeModules) {
    const snap = getModuleSnapshot(bridge, state);
    bridgeXp += snap.completedCount * 10;
    if (snap.status === "Completed") {
      bridgeXp += 25;
    }
  }

  for (const session of state.studySessions) {
    sessionXp += Math.max(1, Math.floor(session.durationMinutes / 5));
  }

  return {
    coreTheoryXp,
    practicalXp,
    bridgeXp,
    sessionXp,
    totalXp: coreTheoryXp + practicalXp + bridgeXp + sessionXp,
  };
}

/**
 * Computes current and longest consecutive study-day streaks from recorded StudySession dates.
 * Current streak stays active if the learner studied on `referenceDate` or the immediately preceding day,
 * and resets to 0 when at least one full calendar day has been missed.
 */
export function computeStudyStreak(
  state: LearnerState,
  referenceDate: string = localToday()
): StreakSummary {
  const uniqueDates = Array.from(
    new Set(state.studySessions.map((session) => session.date))
  ).sort();

  if (uniqueDates.length === 0) {
    return {
      currentStreakDays: 0,
      longestStreakDays: 0,
      activeStudyDays: 0,
      studiedToday: false,
      lastStudyDate: null,
    };
  }

  let longestStreakDays = 1;
  let runningStreak = 1;
  for (let i = 1; i < uniqueDates.length; i += 1) {
    const prev = uniqueDates[i - 1]!;
    const curr = uniqueDates[i]!;
    if (addLocalDays(prev, 1) === curr) {
      runningStreak += 1;
      if (runningStreak > longestStreakDays) {
        longestStreakDays = runningStreak;
      }
    } else {
      runningStreak = 1;
    }
  }

  const dateSet = new Set(uniqueDates);
  const studiedToday = dateSet.has(referenceDate);
  const yesterday = addLocalDays(referenceDate, -1);
  const anchorDate = studiedToday
    ? referenceDate
    : dateSet.has(yesterday)
      ? yesterday
      : null;

  let currentStreakDays = 0;
  if (anchorDate !== null) {
    let cursor = anchorDate;
    while (dateSet.has(cursor)) {
      currentStreakDays += 1;
      cursor = addLocalDays(cursor, -1);
    }
  }

  return {
    currentStreakDays,
    longestStreakDays,
    activeStudyDays: uniqueDates.length,
    studiedToday,
    lastStudyDate: uniqueDates[uniqueDates.length - 1] ?? null,
  };
}

function resolveLevel(totalXp: number): {
  readonly currentLevel: number;
  readonly levelTitle: string;
  readonly xpForCurrentLevel: number;
  readonly xpForNextLevel: number | null;
  readonly xpToNextLevel: number;
  readonly levelProgressPct: number;
} {
  let activeTier = LEVEL_TIERS[0]!;
  let nextTier: LevelTier | null = LEVEL_TIERS[1] ?? null;

  for (let i = 0; i < LEVEL_TIERS.length; i += 1) {
    const tier = LEVEL_TIERS[i]!;
    if (totalXp >= tier.minXp) {
      activeTier = tier;
      nextTier = LEVEL_TIERS[i + 1] ?? null;
    }
  }

  if (!nextTier) {
    return {
      currentLevel: activeTier.level,
      levelTitle: activeTier.title,
      xpForCurrentLevel: activeTier.minXp,
      xpForNextLevel: null,
      xpToNextLevel: 0,
      levelProgressPct: 100,
    };
  }

  const span = nextTier.minXp - activeTier.minXp;
  const gainedInTier = totalXp - activeTier.minXp;
  const levelProgressPct =
    span <= 0 ? 100 : Math.min(100, Math.round((gainedInTier / span) * 100));

  return {
    currentLevel: activeTier.level,
    levelTitle: activeTier.title,
    xpForCurrentLevel: activeTier.minXp,
    xpForNextLevel: nextTier.minXp,
    xpToNextLevel: Math.max(0, nextTier.minXp - totalXp),
    levelProgressPct,
  };
}

function getMaxWeeklyLoggedHours(state: LearnerState): number {
  const minutesByWeek = new Map<string, number>();
  for (const session of state.studySessions) {
    const weekKey = getWeekStartMonday(session.date);
    minutesByWeek.set(
      weekKey,
      (minutesByWeek.get(weekKey) ?? 0) + session.durationMinutes
    );
  }

  let maxMinutes = 0;
  for (const minutes of minutesByWeek.values()) {
    if (minutes > maxMinutes) {
      maxMinutes = minutes;
    }
  }

  return Math.round((maxMinutes / 60) * 100) / 100;
}

interface AchievementDefinitionInput {
  readonly id: AchievementId;
  readonly title: string;
  readonly description: string;
  readonly category: AchievementCategory;
  readonly unlocked: boolean;
  readonly current: number;
  readonly target: number;
}

function buildAchievementStatus(
  def: AchievementDefinitionInput,
  timestamps: LearnerState["achievementUnlockTimestamps"]
): AchievementStatus {
  const clampedCurrent = Math.min(def.target, Math.max(0, def.current));
  const progressRatio =
    def.target === 0 ? 0 : Math.min(1, clampedCurrent / def.target);

  return {
    id: def.id,
    title: def.title,
    description: def.description,
    category: def.category,
    unlocked: def.unlocked,
    unlockedAt: def.unlocked ? (timestamps[def.id] ?? null) : null,
    current: clampedCurrent,
    target: def.target,
    progressRatio,
    progressPct: Math.round(progressRatio * 100),
  };
}

/**
 * Pure deterministic evaluator for XP, level progression, study streaks,
 * and all 12 traceable & reversible achievements.
 */
export function evaluateGamification(
  catalog: CurriculumCatalog,
  state: LearnerState,
  referenceDate: string = localToday()
): GamificationSnapshot {
  const xpBreakdown = computeXpBreakdown(catalog, state);
  const levelInfo = resolveLevel(xpBreakdown.totalXp);
  const streak = computeStudyStreak(state, referenceDate);

  const theorySnapshots = catalog.theoryModules.map((mod) =>
    getModuleSnapshot(mod, state)
  );
  const projectSnapshots = catalog.practicalProjects.map((project) =>
    getProjectSnapshot(project, state)
  );
  const bridgeSnapshots = catalog.bridgeModules.map((mod) =>
    getModuleSnapshot(mod, state)
  );

  const coreConceptsCompleted = theorySnapshots.reduce(
    (sum, s) => sum + s.completedCount,
    0
  );
  const completedTheoryModules = theorySnapshots.filter(
    (s) => s.status === "Completed"
  ).length;
  const completedProjects = projectSnapshots.filter(
    (s) => s.status === "Completed"
  ).length;
  const completedBridges = bridgeSnapshots.filter(
    (s) => s.status === "Completed"
  ).length;

  const projectDone = new Set(
    projectSnapshots
      .filter((s) => s.status === "Completed")
      .map((s) => s.project.id)
  );

  const maxWeeklyHours = getMaxWeeklyLoggedHours(state);
  const weeklyTarget = state.settings.weeklyTargetHours;

  const definitions: readonly AchievementDefinitionInput[] = [
    {
      id: "first-spark",
      title: "First Spark",
      description: "Complete at least 1 concept in any Core Theory module (T01–T12).",
      category: "Theory",
      unlocked: coreConceptsCompleted >= 1,
      current: Math.min(coreConceptsCompleted, 1),
      target: 1,
    },
    {
      id: "deep-work-starter",
      title: "Deep Work Starter",
      description: "Log at least 1 genuine study session.",
      category: "Consistency",
      unlocked: state.studySessions.length >= 1,
      current: Math.min(state.studySessions.length, 1),
      target: 1,
    },
    {
      id: "weekly-target-met",
      title: "Weekly Target Met",
      description: `Reach at least ${weeklyTarget} logged hours within any Monday–Sunday calendar week.`,
      category: "Consistency",
      unlocked: maxWeeklyHours >= weeklyTarget,
      current: Math.min(maxWeeklyHours, weeklyTarget),
      target: weeklyTarget,
    },
    {
      id: "module-master",
      title: "Module Master",
      description: "Complete 1 full Core Theory module (100% of concepts).",
      category: "Theory",
      unlocked: completedTheoryModules >= 1,
      current: Math.min(completedTheoryModules, 1),
      target: 1,
    },
    {
      id: "halfway-theorist",
      title: "Halfway Theorist",
      description: "Complete 6 Core Theory modules (T01–T12).",
      category: "Theory",
      unlocked: completedTheoryModules >= 6,
      current: Math.min(completedTheoryModules, 6),
      target: 6,
    },
    {
      id: "theory-graduate",
      title: "Theory Graduate",
      description: "Complete all 12 Core Theory modules (T01–T12).",
      category: "Theory",
      unlocked: completedTheoryModules >= 12,
      current: Math.min(completedTheoryModules, 12),
      target: 12,
    },
    {
      id: "first-build-shipped",
      title: "First Build Shipped",
      description: "Complete P01 (Backend API service) with all acceptance checks verified.",
      category: "Practical",
      unlocked: projectDone.has("P01"),
      current: projectDone.has("P01") ? 1 : 0,
      target: 1,
    },
    {
      id: "llm-craftsman",
      title: "LLM Craftsman",
      description:
        "Complete both P02 (Structured LLM app) and P03 (RAG knowledge assistant).",
      category: "Practical",
      unlocked: projectDone.has("P02") && projectDone.has("P03"),
      current:
        (projectDone.has("P02") ? 1 : 0) + (projectDone.has("P03") ? 1 : 0),
      target: 2,
    },
    {
      id: "agentic-architect",
      title: "Agentic Architect",
      description: "Complete P04 (Bounded LangGraph workflow).",
      category: "Practical",
      unlocked: projectDone.has("P04"),
      current: projectDone.has("P04") ? 1 : 0,
      target: 1,
    },
    {
      id: "ai-engineer-capstone",
      title: "AI Engineer Capstone",
      description: "Complete all 5 Practical Projects (P01–P05).",
      category: "Practical",
      unlocked: completedProjects >= 5,
      current: Math.min(completedProjects, 5),
      target: 5,
    },
    {
      id: "bridge-builder",
      title: "Bridge Builder",
      description: "Complete at least 1 Optional Prerequisite Bridge (B01–B04).",
      category: "Bridges",
      unlocked: completedBridges >= 1,
      current: Math.min(completedBridges, 1),
      target: 1,
    },
    {
      id: "full-journey-complete",
      title: "Full Journey Complete",
      description: "Complete all 17 core deliverables (T01–T12 and P01–P05).",
      category: "Capstone",
      unlocked: completedTheoryModules + completedProjects >= 17,
      current: Math.min(completedTheoryModules + completedProjects, 17),
      target: 17,
    },
  ];

  const achievements = definitions.map((def) =>
    buildAchievementStatus(def, state.achievementUnlockTimestamps)
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return {
    totalXp: xpBreakdown.totalXp,
    xpBreakdown,
    ...levelInfo,
    streak,
    achievements,
    unlockedCount,
    totalAchievements: achievements.length,
  };
}

/**
 * Synchronizes `achievementUnlockTimestamps` deterministically:
 * preserves existing timestamps while satisfied, assigns `nowIso` on new unlocks,
 * and clears timestamps whenever an achievement's criteria revert to unmet.
 */
export function syncAchievementUnlockTimestamps(
  catalog: CurriculumCatalog,
  state: LearnerState,
  nowIso: string = new Date().toISOString()
): Partial<Record<AchievementId, string>> {
  const snapshot = evaluateGamification(catalog, state);
  const nextTimestamps: Partial<Record<AchievementId, string>> = {};

  for (const achievement of snapshot.achievements) {
    if (achievement.unlocked) {
      nextTimestamps[achievement.id] =
        state.achievementUnlockTimestamps[achievement.id] ?? nowIso;
    }
  }

  return nextTimestamps;
}
