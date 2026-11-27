import type { CurriculumCatalog } from "@/lib/curriculum";
import { getModuleSnapshot, getProjectSnapshot } from "@/lib/domain/progress";
import {
  DEFAULT_WEEKLY_TARGET_HOURS,
  type LearnerState,
} from "@/lib/models/state";

export interface ImportStateMetrics {
  readonly overallCorePct: number;
  readonly theoryCompletedCount: number;
  readonly practicalCompletedCount: number;
  readonly bridgesCompletedCount: number;
  readonly totalHours: number;
  readonly totalXp: number;
  readonly sessionCount: number;
  readonly weeklyTargetHours: number;
}

export interface ImportImpactSummary {
  readonly willOverwriteExistingProgress: boolean;
  readonly xpDelta: number;
  readonly hoursDelta: number;
  readonly deliverablesDelta: number;
  readonly exportedAt: string;
}

export interface ImportPreviewSummary {
  readonly current: ImportStateMetrics;
  readonly incoming: ImportStateMetrics;
  readonly impact: ImportImpactSummary;
}

function roundAggregatePct(fraction: number): number {
  return Number((fraction * 100).toFixed(1));
}

function roundHours(minutes: number): number {
  return Math.round((minutes / 60) * 100) / 100;
}

/**
 * Deterministic XP computation matching data-model.md Section 5.1.
 */
function computeDerivedXp(
  catalog: CurriculumCatalog,
  state: LearnerState
): number {
  let xp = 0;

  for (const mod of catalog.theoryModules) {
    const snap = getModuleSnapshot(mod, state);
    xp += snap.completedCount * 15;
    if (snap.status === "Completed") {
      xp += 50;
    }
  }

  for (const project of catalog.practicalProjects) {
    const snap = getProjectSnapshot(project, state);
    xp += snap.verifiedCount * 40;
    if (snap.status === "Completed") {
      xp += 150;
    }
  }

  for (const bridge of catalog.bridgeModules) {
    const snap = getModuleSnapshot(bridge, state);
    xp += snap.completedCount * 10;
    if (snap.status === "Completed") {
      xp += 25;
    }
  }

  for (const session of state.studySessions) {
    xp += Math.max(1, Math.floor(session.durationMinutes / 5));
  }

  return xp;
}

function summarizeState(
  catalog: CurriculumCatalog,
  state: LearnerState
): ImportStateMetrics {
  const theorySnapshots = catalog.theoryModules.map((mod) =>
    getModuleSnapshot(mod, state)
  );
  const projectSnapshots = catalog.practicalProjects.map((project) =>
    getProjectSnapshot(project, state)
  );
  const bridgeSnapshots = catalog.bridgeModules.map((mod) =>
    getModuleSnapshot(mod, state)
  );

  const theoryFractionSum = theorySnapshots.reduce(
    (sum, s) => sum + s.fraction,
    0
  );
  const practicalFractionSum = projectSnapshots.reduce(
    (sum, s) => sum + s.fraction,
    0
  );
  const coreCount = theorySnapshots.length + projectSnapshots.length;

  const overallCorePct =
    coreCount === 0
      ? 0
      : roundAggregatePct(
          (theoryFractionSum + practicalFractionSum) / coreCount
        );

  const theoryCompletedCount = theorySnapshots.filter(
    (s) => s.status === "Completed"
  ).length;
  const practicalCompletedCount = projectSnapshots.filter(
    (s) => s.status === "Completed"
  ).length;
  const bridgesCompletedCount = bridgeSnapshots.filter(
    (s) => s.status === "Completed"
  ).length;

  const totalMinutes = state.studySessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );

  return {
    overallCorePct,
    theoryCompletedCount,
    practicalCompletedCount,
    bridgesCompletedCount,
    totalHours: roundHours(totalMinutes),
    totalXp: computeDerivedXp(catalog, state),
    sessionCount: state.studySessions.length,
    weeklyTargetHours: state.settings.weeklyTargetHours,
  };
}

function hasAnyExistingProgress(state: LearnerState): boolean {
  if (state.studySessions.length > 0) {
    return true;
  }
  if (state.settings.weeklyTargetHours !== DEFAULT_WEEKLY_TARGET_HOURS) {
    return true;
  }
  for (const rec of Object.values(state.moduleProgress)) {
    if (
      rec.completedConceptIds.length > 0 ||
      rec.notes.trim() !== "" ||
      rec.resources.length > 0
    ) {
      return true;
    }
  }
  for (const rec of Object.values(state.projectProgress)) {
    if (
      rec.verifiedCheckIds.length > 0 ||
      rec.notes.trim() !== "" ||
      rec.evidenceSummary.trim() !== "" ||
      rec.githubUrl.trim() !== ""
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Pure comparison selector summarizing current local state vs. validated incoming backup state.
 */
export function computeImportPreview(
  catalog: CurriculumCatalog,
  currentState: LearnerState,
  incomingState: LearnerState,
  exportedAt: string = incomingState.lastUpdatedAt
): ImportPreviewSummary {
  const current = summarizeState(catalog, currentState);
  const incoming = summarizeState(catalog, incomingState);

  const currentDeliverables =
    current.theoryCompletedCount + current.practicalCompletedCount;
  const incomingDeliverables =
    incoming.theoryCompletedCount + incoming.practicalCompletedCount;

  return {
    current,
    incoming,
    impact: {
      willOverwriteExistingProgress: hasAnyExistingProgress(currentState),
      xpDelta: incoming.totalXp - current.totalXp,
      hoursDelta:
        Math.round((incoming.totalHours - current.totalHours) * 100) / 100,
      deliverablesDelta: incomingDeliverables - currentDeliverables,
      exportedAt,
    },
  };
}
