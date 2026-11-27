import type {
  CoreModuleId,
  CurriculumCatalog,
  ProjectId,
} from "@/lib/curriculum";
import {
  getMonthKey,
  getWeekEndSunday,
  getWeekStartMonday,
  localToday,
} from "@/lib/domain/dates";
import { computeDashboardSummary } from "@/lib/domain/progress";
import type { DeliverableStatus, LearnerState } from "@/lib/models/state";

export interface TheoryVsPracticalSummary {
  readonly overallCorePct: number;
  readonly theoryPct: number;
  readonly practicalPct: number;
  readonly bridgesPct: number;
  readonly theoryHours: number;
  readonly practicalHours: number;
  readonly bridgeHours: number;
  readonly theorySessionsCount: number;
  readonly practicalSessionsCount: number;
  readonly bridgeSessionsCount: number;
}

export interface WeeklyActivityPoint {
  readonly weekStart: string;
  readonly weekEnd: string;
  readonly label: string;
  readonly totalHours: number;
  readonly theoryHours: number;
  readonly practicalHours: number;
  readonly bridgeHours: number;
  readonly sessionCount: number;
  readonly targetHours: number;
  readonly targetMet: boolean;
}

export interface MonthlyActivityPoint {
  readonly monthKey: string;
  readonly totalHours: number;
  readonly theoryHours: number;
  readonly practicalHours: number;
  readonly bridgeHours: number;
  readonly sessionCount: number;
}

export interface ModuleBreakdownItem {
  readonly id: CoreModuleId;
  readonly topic: string;
  readonly progressPct: number;
  readonly completedCount: number;
  readonly totalCount: number;
  readonly loggedHours: number;
  readonly status: DeliverableStatus;
}

export interface ProjectBreakdownItem {
  readonly id: ProjectId;
  readonly title: string;
  readonly progressPct: number;
  readonly verifiedCount: number;
  readonly totalCount: number;
  readonly loggedHours: number;
  readonly status: DeliverableStatus;
}

export interface AnalyticsOverview {
  readonly totalHours: number;
  readonly totalSessions: number;
  readonly currentWeekHours: number;
  readonly weeklyTargetHours: number;
  readonly weeklyTargetProgressPct: number;
  readonly weeksMeetingTargetCount: number;
}

export interface AnalyticsSummary {
  readonly overview: AnalyticsOverview;
  readonly theoryVsPractical: TheoryVsPracticalSummary;
  readonly weeklyActivity: readonly WeeklyActivityPoint[];
  readonly currentWeekBaseline: WeeklyActivityPoint;
  readonly monthlyActivity: readonly MonthlyActivityPoint[];
  readonly moduleCompletionBreakdown: readonly ModuleBreakdownItem[];
  readonly projectCompletionBreakdown: readonly ProjectBreakdownItem[];
}

function roundHours(minutes: number): number {
  return Math.round((minutes / 60) * 100) / 100;
}

interface BucketAccumulator {
  theoryMinutes: number;
  practicalMinutes: number;
  bridgeMinutes: number;
  sessionCount: number;
}

function createEmptyBucket(): BucketAccumulator {
  return {
    theoryMinutes: 0,
    practicalMinutes: 0,
    bridgeMinutes: 0,
    sessionCount: 0,
  };
}

function accumulateSession(
  bucket: BucketAccumulator,
  targetType: "theory" | "project" | "bridge",
  durationMinutes: number
): void {
  if (targetType === "theory") {
    bucket.theoryMinutes += durationMinutes;
  } else if (targetType === "project") {
    bucket.practicalMinutes += durationMinutes;
  } else {
    bucket.bridgeMinutes += durationMinutes;
  }
  bucket.sessionCount += 1;
}

/**
 * Pure analytics aggregator deriving Theory vs. Practical comparison, Monday–Sunday weekly
 * activity, YYYY-MM monthly activity, and per-deliverable completion breakdowns strictly
 * from recorded study sessions and verified progress (zero fabricated historical bars).
 */
export function computeAnalyticsSummary(
  catalog: CurriculumCatalog,
  state: LearnerState,
  referenceDate: string = localToday()
): AnalyticsSummary {
  const dashboard = computeDashboardSummary(catalog, state, referenceDate);
  const weeklyTargetHours = state.settings.weeklyTargetHours;

  const totalsBucket = createEmptyBucket();
  const weeklyBuckets = new Map<string, BucketAccumulator>();
  const monthlyBuckets = new Map<string, BucketAccumulator>();

  for (const session of state.studySessions) {
    accumulateSession(totalsBucket, session.targetType, session.durationMinutes);

    const weekStart = getWeekStartMonday(session.date);
    const weekBucket = weeklyBuckets.get(weekStart) ?? createEmptyBucket();
    accumulateSession(weekBucket, session.targetType, session.durationMinutes);
    weeklyBuckets.set(weekStart, weekBucket);

    const monthKey = getMonthKey(session.date);
    const monthBucket = monthlyBuckets.get(monthKey) ?? createEmptyBucket();
    accumulateSession(monthBucket, session.targetType, session.durationMinutes);
    monthlyBuckets.set(monthKey, monthBucket);
  }

  let theorySessionsCount = 0;
  let practicalSessionsCount = 0;
  let bridgeSessionsCount = 0;
  for (const session of state.studySessions) {
    if (session.targetType === "theory") {
      theorySessionsCount += 1;
    } else if (session.targetType === "project") {
      practicalSessionsCount += 1;
    } else {
      bridgeSessionsCount += 1;
    }
  }

  const weeklyActivity: WeeklyActivityPoint[] = Array.from(
    weeklyBuckets.entries()
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, bucket]) => {
      const totalMinutes =
        bucket.theoryMinutes + bucket.practicalMinutes + bucket.bridgeMinutes;
      const totalHours = roundHours(totalMinutes);
      return {
        weekStart,
        weekEnd: getWeekEndSunday(weekStart),
        label: weekStart,
        totalHours,
        theoryHours: roundHours(bucket.theoryMinutes),
        practicalHours: roundHours(bucket.practicalMinutes),
        bridgeHours: roundHours(bucket.bridgeMinutes),
        sessionCount: bucket.sessionCount,
        targetHours: weeklyTargetHours,
        targetMet: totalHours >= weeklyTargetHours,
      };
    });

  const currentWeekStart = getWeekStartMonday(referenceDate);
  const currentWeekBaseline: WeeklyActivityPoint = weeklyActivity.find(
    (w) => w.weekStart === currentWeekStart
  ) ?? {
    weekStart: currentWeekStart,
    weekEnd: getWeekEndSunday(currentWeekStart),
    label: currentWeekStart,
    totalHours: 0,
    theoryHours: 0,
    practicalHours: 0,
    bridgeHours: 0,
    sessionCount: 0,
    targetHours: weeklyTargetHours,
    targetMet: false,
  };

  const monthlyActivity: MonthlyActivityPoint[] = Array.from(
    monthlyBuckets.entries()
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, bucket]) => ({
      monthKey,
      totalHours: roundHours(
        bucket.theoryMinutes + bucket.practicalMinutes + bucket.bridgeMinutes
      ),
      theoryHours: roundHours(bucket.theoryMinutes),
      practicalHours: roundHours(bucket.practicalMinutes),
      bridgeHours: roundHours(bucket.bridgeMinutes),
      sessionCount: bucket.sessionCount,
    }));

  const moduleCompletionBreakdown: ModuleBreakdownItem[] =
    dashboard.moduleSnapshots.map((snap) => ({
      id: snap.module.id as CoreModuleId,
      topic: snap.module.topic,
      progressPct: snap.progressPct,
      completedCount: snap.completedCount,
      totalCount: snap.totalCount,
      loggedHours: roundHours(snap.totalLoggedMinutes),
      status: snap.status,
    }));

  const projectCompletionBreakdown: ProjectBreakdownItem[] =
    dashboard.projectSnapshots.map((snap) => ({
      id: snap.project.id,
      title: snap.project.title,
      progressPct: snap.progressPct,
      verifiedCount: snap.verifiedCount,
      totalCount: snap.totalCount,
      loggedHours: roundHours(snap.totalLoggedMinutes),
      status: snap.status,
    }));

  const totalMinutes =
    totalsBucket.theoryMinutes +
    totalsBucket.practicalMinutes +
    totalsBucket.bridgeMinutes;

  const weeklyTargetProgressPct =
    weeklyTargetHours > 0
      ? Math.min(
          100,
          Math.round((dashboard.actualWeeklyHours / weeklyTargetHours) * 100)
        )
      : 0;

  return {
    overview: {
      totalHours: roundHours(totalMinutes),
      totalSessions: state.studySessions.length,
      currentWeekHours: dashboard.actualWeeklyHours,
      weeklyTargetHours,
      weeklyTargetProgressPct,
      weeksMeetingTargetCount: weeklyActivity.filter((w) => w.targetMet).length,
    },
    theoryVsPractical: {
      overallCorePct: dashboard.overallCoreProgressPct,
      theoryPct: dashboard.coreTheoryProgressPct,
      practicalPct: dashboard.practicalProgressPct,
      bridgesPct: dashboard.bridgesProgressPct,
      theoryHours: roundHours(totalsBucket.theoryMinutes),
      practicalHours: roundHours(totalsBucket.practicalMinutes),
      bridgeHours: roundHours(totalsBucket.bridgeMinutes),
      theorySessionsCount,
      practicalSessionsCount,
      bridgeSessionsCount,
    },
    weeklyActivity,
    currentWeekBaseline,
    monthlyActivity,
    moduleCompletionBreakdown,
    projectCompletionBreakdown,
  };
}
