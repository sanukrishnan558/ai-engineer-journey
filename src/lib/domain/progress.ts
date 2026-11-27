import type {
  CurriculumCatalog,
  ModuleId,
  PracticalProjectDefinition,
  ProjectId,
  TheoryModuleDefinition,
} from "@/lib/curriculum";
import { isDateInWeek } from "@/lib/domain/dates";
import type {
  DeliverableStatus,
  LearnerState,
  StudySession,
} from "@/lib/models/state";

export interface StatusCounts {
  readonly completed: number;
  readonly inProgress: number;
  readonly notStarted: number;
}

export interface ModuleSnapshot {
  readonly module: TheoryModuleDefinition;
  readonly status: DeliverableStatus;
  readonly completedCount: number;
  readonly totalCount: number;
  readonly fraction: number;
  readonly progressPct: number;
  readonly totalLoggedMinutes: number;
  readonly sessions: readonly StudySession[];
  readonly updatedAt: string | null;
}

export interface ProjectSnapshot {
  readonly project: PracticalProjectDefinition;
  readonly status: DeliverableStatus;
  readonly verifiedCount: number;
  readonly totalCount: number;
  readonly fraction: number;
  readonly progressPct: number;
  readonly totalLoggedMinutes: number;
  readonly sessions: readonly StudySession[];
  readonly updatedAt: string | null;
}

export interface ContinueLearningTarget {
  readonly kind: "theory" | "project";
  readonly id: ModuleId | ProjectId;
  readonly title: string;
  readonly href: "/roadmap" | "/projects";
  readonly status: DeliverableStatus;
  readonly progressPct: number;
  readonly completedSubItems: number;
  readonly totalSubItems: number;
}

export interface NextMilestoneInfo {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly current: number;
  readonly target: number;
  readonly progressPct: number;
}

export interface DashboardSummary {
  readonly overallCoreProgressPct: number;
  readonly coreTheoryProgressPct: number;
  readonly practicalProgressPct: number;
  readonly bridgesProgressPct: number;
  readonly coreStatusCounts: StatusCounts;
  readonly theoryStatusCounts: StatusCounts;
  readonly practicalStatusCounts: StatusCounts;
  readonly bridgeStatusCounts: StatusCounts;
  readonly weeklyTargetHours: number;
  readonly actualWeeklyHours: number;
  readonly remainingWeeklyHours: number;
  readonly weeklyTargetMet: boolean;
  readonly continueLearningTarget: ContinueLearningTarget | null;
  readonly nextMilestone: NextMilestoneInfo | null;
  readonly moduleSnapshots: readonly ModuleSnapshot[];
  readonly bridgeSnapshots: readonly ModuleSnapshot[];
  readonly projectSnapshots: readonly ProjectSnapshot[];
}

function roundAggregatePct(fraction: number): number {
  return Number((fraction * 100).toFixed(1));
}

function roundItemPct(fraction: number): number {
  return Math.round(fraction * 100);
}

function roundHours(minutes: number): number {
  return Math.round((minutes / 60) * 100) / 100;
}

function latestTimestamp(
  recordUpdatedAt: string | null,
  sessions: readonly StudySession[]
): string | null {
  let latest = recordUpdatedAt;
  for (const session of sessions) {
    if (!latest || session.createdAt > latest) {
      latest = session.createdAt;
    }
  }
  return latest;
}

/**
 * Derives deterministic completion status and logged session stats for a Theory or Bridge module.
 */
export function getModuleSnapshot(
  moduleDef: TheoryModuleDefinition,
  state: LearnerState
): ModuleSnapshot {
  const record = state.moduleProgress[moduleDef.id];
  const expectedTargetType = moduleDef.path === "core" ? "theory" : "bridge";
  const validConceptIds = new Set(moduleDef.concepts.map((c) => c.id));
  const completedSet = new Set(
    record.completedConceptIds.filter((id) => validConceptIds.has(id))
  );

  const sessions = state.studySessions.filter(
    (s) => s.targetType === expectedTargetType && s.targetId === moduleDef.id
  );

  const completedCount = completedSet.size;
  const totalCount = moduleDef.concepts.length;
  const fraction = totalCount === 0 ? 0 : completedCount / totalCount;

  const hasActivity =
    sessions.length > 0 ||
    record.notes.trim() !== "" ||
    record.resources.length > 0;

  let status: DeliverableStatus;
  if (totalCount > 0 && completedCount === totalCount) {
    status = "Completed";
  } else if (completedCount > 0 || hasActivity) {
    status = "In Progress";
  } else {
    status = "Not Started";
  }

  const totalLoggedMinutes = sessions.reduce(
    (sum, session) => sum + session.durationMinutes,
    0
  );

  return {
    module: moduleDef,
    status,
    completedCount,
    totalCount,
    fraction,
    progressPct: roundItemPct(fraction),
    totalLoggedMinutes,
    sessions,
    updatedAt: latestTimestamp(record.updatedAt, sessions),
  };
}

/**
 * Derives deterministic verification status and logged session stats for a Practical Project.
 * Never affected by theory module progress.
 */
export function getProjectSnapshot(
  projectDef: PracticalProjectDefinition,
  state: LearnerState
): ProjectSnapshot {
  const record = state.projectProgress[projectDef.id];
  const validCheckIds = new Set(projectDef.acceptanceChecks.map((c) => c.id));
  const verifiedSet = new Set(
    record.verifiedCheckIds.filter((id) => validCheckIds.has(id))
  );

  const sessions = state.studySessions.filter(
    (s) => s.targetType === "project" && s.targetId === projectDef.id
  );

  const verifiedCount = verifiedSet.size;
  const totalCount = projectDef.acceptanceChecks.length;
  const fraction = totalCount === 0 ? 0 : verifiedCount / totalCount;

  const hasActivity =
    sessions.length > 0 ||
    record.notes.trim() !== "" ||
    record.evidenceSummary.trim() !== "" ||
    record.githubUrl.trim() !== "";

  let status: DeliverableStatus;
  if (totalCount > 0 && verifiedCount === totalCount) {
    status = "Completed";
  } else if (verifiedCount > 0 || hasActivity) {
    status = "In Progress";
  } else {
    status = "Not Started";
  }

  const totalLoggedMinutes = sessions.reduce(
    (sum, session) => sum + session.durationMinutes,
    0
  );

  return {
    project: projectDef,
    status,
    verifiedCount,
    totalCount,
    fraction,
    progressPct: roundItemPct(fraction),
    totalLoggedMinutes,
    sessions,
    updatedAt: latestTimestamp(record.updatedAt, sessions),
  };
}

function countStatuses(statuses: readonly DeliverableStatus[]): StatusCounts {
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const status of statuses) {
    if (status === "Completed") {
      completed += 1;
    } else if (status === "In Progress") {
      inProgress += 1;
    } else {
      notStarted += 1;
    }
  }

  return { completed, inProgress, notStarted };
}

function selectContinueLearningTarget(
  moduleSnapshots: readonly ModuleSnapshot[],
  projectSnapshots: readonly ProjectSnapshot[]
): ContinueLearningTarget | null {
  interface Candidate {
    readonly target: ContinueLearningTarget;
    readonly sequenceOrder: number;
    readonly updatedAt: string | null;
  }

  const candidates: Candidate[] = [
    ...moduleSnapshots.map((snap) => ({
      target: {
        kind: "theory" as const,
        id: snap.module.id,
        title: snap.module.topic,
        href: "/roadmap" as const,
        status: snap.status,
        progressPct: snap.progressPct,
        completedSubItems: snap.completedCount,
        totalSubItems: snap.totalCount,
      },
      sequenceOrder: snap.module.order,
      updatedAt: snap.updatedAt,
    })),
    ...projectSnapshots.map((snap) => ({
      target: {
        kind: "project" as const,
        id: snap.project.id,
        title: snap.project.title,
        href: "/projects" as const,
        status: snap.status,
        progressPct: snap.progressPct,
        completedSubItems: snap.verifiedCount,
        totalSubItems: snap.totalCount,
      },
      sequenceOrder: moduleSnapshots.length + snap.project.order,
      updatedAt: snap.updatedAt,
    })),
  ];

  const inProgress = candidates.filter((c) => c.target.status === "In Progress");
  if (inProgress.length > 0) {
    inProgress.sort((a, b) => {
      if (a.updatedAt && b.updatedAt && a.updatedAt !== b.updatedAt) {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (a.updatedAt && !b.updatedAt) {
        return -1;
      }
      if (!a.updatedAt && b.updatedAt) {
        return 1;
      }
      return a.sequenceOrder - b.sequenceOrder;
    });
    return inProgress[0]?.target ?? null;
  }

  const notStarted = candidates
    .filter((c) => c.target.status === "Not Started")
    .sort((a, b) => a.sequenceOrder - b.sequenceOrder);

  return notStarted[0]?.target ?? null;
}

function selectNextMilestone(
  moduleSnapshots: readonly ModuleSnapshot[],
  theoryStatusCounts: StatusCounts,
  practicalStatusCounts: StatusCounts,
  coreStatusCounts: StatusCounts
): NextMilestoneInfo | null {
  const totalCoreConceptsCompleted = moduleSnapshots.reduce(
    (sum, snap) => sum + snap.completedCount,
    0
  );

  const milestones: readonly Omit<NextMilestoneInfo, "progressPct">[] = [
    {
      id: "first-core-concept",
      title: "First Core Concept",
      description: "Complete your first concept in Core Theory (T01–T12).",
      current: Math.min(totalCoreConceptsCompleted, 1),
      target: 1,
    },
    {
      id: "first-core-module",
      title: "First Core Module",
      description: "Complete all concepts in 1 Core Theory module.",
      current: Math.min(theoryStatusCounts.completed, 1),
      target: 1,
    },
    {
      id: "first-practical-project",
      title: "First Practical Project",
      description: "Verify all acceptance checks in 1 Practical Project.",
      current: Math.min(practicalStatusCounts.completed, 1),
      target: 1,
    },
    {
      id: "halfway-core",
      title: "Halfway Core (9/17)",
      description: "Complete 9 of 17 core modules and projects.",
      current: Math.min(coreStatusCounts.completed, 9),
      target: 9,
    },
    {
      id: "all-core-theory",
      title: "All Core Theory (12/12)",
      description: "Complete all 12 Core Theory modules (T01–T12).",
      current: Math.min(theoryStatusCounts.completed, 12),
      target: 12,
    },
    {
      id: "all-practical-projects",
      title: "All Practical Projects (5/5)",
      description: "Complete all 5 Practical Projects (P01–P05).",
      current: Math.min(practicalStatusCounts.completed, 5),
      target: 5,
    },
    {
      id: "full-core-journey",
      title: "Full Core Journey (17/17)",
      description: "Complete all 12 Core Theory modules and 5 Practical Projects.",
      current: Math.min(coreStatusCounts.completed, 17),
      target: 17,
    },
  ];

  for (const milestone of milestones) {
    if (milestone.current < milestone.target) {
      return {
        ...milestone,
        progressPct: roundItemPct(milestone.current / milestone.target),
      };
    }
  }

  return null;
}

/**
 * Pure selector deriving all Dashboard progress percentages (1/17 overall, 1/12 theory,
 * 1/5 practical, 1/4 bridges), status breakdowns, Monday–Sunday weekly hours,
 * Continue Learning recommendation, and foundational next milestone.
 */
export function computeDashboardSummary(
  catalog: CurriculumCatalog,
  state: LearnerState,
  referenceDate: string
): DashboardSummary {
  const moduleSnapshots = catalog.theoryModules.map((mod) =>
    getModuleSnapshot(mod, state)
  );
  const bridgeSnapshots = catalog.bridgeModules.map((mod) =>
    getModuleSnapshot(mod, state)
  );
  const projectSnapshots = catalog.practicalProjects.map((project) =>
    getProjectSnapshot(project, state)
  );

  const theoryFractionSum = moduleSnapshots.reduce(
    (sum, snap) => sum + snap.fraction,
    0
  );
  const practicalFractionSum = projectSnapshots.reduce(
    (sum, snap) => sum + snap.fraction,
    0
  );
  const bridgeFractionSum = bridgeSnapshots.reduce(
    (sum, snap) => sum + snap.fraction,
    0
  );

  const coreDeliverableCount =
    moduleSnapshots.length + projectSnapshots.length;

  const overallCoreProgressPct =
    coreDeliverableCount === 0
      ? 0
      : roundAggregatePct(
          (theoryFractionSum + practicalFractionSum) / coreDeliverableCount
        );

  const coreTheoryProgressPct =
    moduleSnapshots.length === 0
      ? 0
      : roundAggregatePct(theoryFractionSum / moduleSnapshots.length);

  const practicalProgressPct =
    projectSnapshots.length === 0
      ? 0
      : roundAggregatePct(practicalFractionSum / projectSnapshots.length);

  const bridgesProgressPct =
    bridgeSnapshots.length === 0
      ? 0
      : roundAggregatePct(bridgeFractionSum / bridgeSnapshots.length);

  const theoryStatusCounts = countStatuses(
    moduleSnapshots.map((s) => s.status)
  );
  const practicalStatusCounts = countStatuses(
    projectSnapshots.map((s) => s.status)
  );
  const bridgeStatusCounts = countStatuses(
    bridgeSnapshots.map((s) => s.status)
  );
  const coreStatusCounts: StatusCounts = {
    completed: theoryStatusCounts.completed + practicalStatusCounts.completed,
    inProgress:
      theoryStatusCounts.inProgress + practicalStatusCounts.inProgress,
    notStarted:
      theoryStatusCounts.notStarted + practicalStatusCounts.notStarted,
  };

  const weeklyMinutes = state.studySessions
    .filter((session) => isDateInWeek(session.date, referenceDate))
    .reduce((sum, session) => sum + session.durationMinutes, 0);

  const weeklyTargetHours = state.settings.weeklyTargetHours;
  const actualWeeklyHours = roundHours(weeklyMinutes);
  const remainingWeeklyHours = Math.max(
    0,
    Math.round((weeklyTargetHours - actualWeeklyHours) * 100) / 100
  );

  const continueLearningTarget = selectContinueLearningTarget(
    moduleSnapshots,
    projectSnapshots
  );

  const nextMilestone = selectNextMilestone(
    moduleSnapshots,
    theoryStatusCounts,
    practicalStatusCounts,
    coreStatusCounts
  );

  return {
    overallCoreProgressPct,
    coreTheoryProgressPct,
    practicalProgressPct,
    bridgesProgressPct,
    coreStatusCounts,
    theoryStatusCounts,
    practicalStatusCounts,
    bridgeStatusCounts,
    weeklyTargetHours,
    actualWeeklyHours,
    remainingWeeklyHours,
    weeklyTargetMet: actualWeeklyHours >= weeklyTargetHours,
    continueLearningTarget,
    nextMilestone,
    moduleSnapshots,
    bridgeSnapshots,
    projectSnapshots,
  };
}
