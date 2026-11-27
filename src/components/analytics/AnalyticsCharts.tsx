"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AnalyticsSummary,
  ModuleBreakdownItem,
  MonthlyActivityPoint,
  ProjectBreakdownItem,
  TheoryVsPracticalSummary,
  WeeklyActivityPoint,
} from "@/lib/domain/analytics";

const subscribeNoop = () => () => {};

function useIsMounted(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

const TOOLTIP_STYLE = {
  backgroundColor: "#0f1626",
  borderColor: "#36476e",
  borderRadius: "0.75rem",
  color: "#f8fafc",
  fontSize: "12px",
};

const AXIS_TICK = {
  fill: "#cbd5e1",
  fontSize: 11,
};

function ChartEmptyState({
  title,
  message,
}: {
  readonly title: string;
  readonly message: string;
}) {
  return (
    <div className="flex h-64 w-full flex-col items-center justify-center rounded-xl border border-dashed border-borderSubtle bg-canvas/50 p-6 text-center">
      <p className="text-sm font-semibold text-textPrimary">{title}</p>
      <p className="mt-1 max-w-md text-xs text-textMuted">{message}</p>
    </div>
  );
}

export function TheoryVsPracticalChart({
  data,
}: {
  readonly data: TheoryVsPracticalSummary;
}) {
  const mounted = useIsMounted();

  const chartData = [
    {
      track: "Core Theory",
      completionPct: data.theoryPct,
      loggedHours: data.theoryHours,
    },
    {
      track: "Practical Projects",
      completionPct: data.practicalPct,
      loggedHours: data.practicalHours,
    },
  ];

  return (
    <section
      aria-labelledby="theory-vs-practical-heading"
      className="card-surface min-w-0 space-y-4 p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2
            id="theory-vs-practical-heading"
            className="text-base font-semibold text-textPrimary"
          >
            Theory vs. Practical Comparison
          </h2>
          <p className="text-xs text-textMuted">
            Compare Core Theory (T01–T12) against verified Practical Projects
            (P01–P05). Optional Bridges stay isolated.
          </p>
        </div>

        <span className="rounded-full border border-accentBridge/40 bg-accentBridge/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-accentBridge">
          Bridges (Separate): {data.bridgesPct}% · {data.bridgeHours}h
        </span>
      </div>

      <div className="h-64 w-full min-w-0">
        {mounted ? (
          <ResponsiveContainer
            width="100%"
            height={256}
            initialDimension={{ width: 560, height: 256 }}
          >
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#24304d" />
              <XAxis dataKey="track" tick={AXIS_TICK} stroke="#36476e" />
              <YAxis
                domain={[0, 100]}
                tick={AXIS_TICK}
                stroke="#36476e"
                unit="%"
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: "12px", color: "#cbd5e1" }} />
              <Bar
                dataKey="completionPct"
                name="Completion %"
                fill="#38bdf8"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 w-full animate-pulse rounded-xl bg-elevated/40" />
        )}
      </div>

      <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
        <div className="elevated-surface p-3">
          <dt className="text-textMuted">Core Theory (1/12 weight)</dt>
          <dd className="mt-1 font-mono font-semibold text-accentTheory">
            {data.theoryPct}% · {data.theoryHours}h ({data.theorySessionsCount}{" "}
            sessions)
          </dd>
        </div>
        <div className="elevated-surface p-3">
          <dt className="text-textMuted">Practical Projects (1/5 weight)</dt>
          <dd className="mt-1 font-mono font-semibold text-accentPractical">
            {data.practicalPct}% · {data.practicalHours}h (
            {data.practicalSessionsCount} sessions)
          </dd>
        </div>
        <div className="elevated-surface p-3">
          <dt className="text-textMuted">Optional Bridges (Excluded)</dt>
          <dd className="mt-1 font-mono font-semibold text-accentBridge">
            {data.bridgesPct}% · {data.bridgeHours}h ({data.bridgeSessionsCount}{" "}
            sessions)
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function WeeklyActivityChart({
  weeklyActivity,
  currentWeekBaseline,
  weeklyTargetHours,
}: {
  readonly weeklyActivity: readonly WeeklyActivityPoint[];
  readonly currentWeekBaseline: WeeklyActivityPoint;
  readonly weeklyTargetHours: number;
}) {
  const mounted = useIsMounted();

  return (
    <section
      aria-labelledby="weekly-activity-heading"
      className="card-surface min-w-0 space-y-4 p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2
            id="weekly-activity-heading"
            className="text-base font-semibold text-textPrimary"
          >
            Weekly Study Activity (Mon–Sun)
          </h2>
          <p className="text-xs text-textMuted">
            Hours logged per local Monday–Sunday week vs. your{" "}
            {weeklyTargetHours.toFixed(1)}h target. Only weeks with recorded
            sessions appear.
          </p>
        </div>

        <span className="rounded-full border border-borderStrong bg-elevated px-2.5 py-1 font-mono text-[11px] font-semibold text-textSecondary">
          This week: {currentWeekBaseline.totalHours.toFixed(1)} /{" "}
          {weeklyTargetHours.toFixed(1)}h
        </span>
      </div>

      {weeklyActivity.length === 0 ? (
        <ChartEmptyState
          title="No Weekly Study Sessions Recorded Yet"
          message={`Current week (${currentWeekBaseline.weekStart} to ${currentWeekBaseline.weekEnd}) stands at 0.0 / ${weeklyTargetHours.toFixed(1)} hours. Activity bars appear here as you log real study sessions.`}
        />
      ) : (
        <>
          <div className="h-64 w-full min-w-0">
            {mounted ? (
              <ResponsiveContainer
                width="100%"
                height={256}
                initialDimension={{ width: 560, height: 256 }}
              >
                <BarChart
                  data={[...weeklyActivity]}
                  margin={{ top: 12, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#24304d" />
                  <XAxis dataKey="label" tick={AXIS_TICK} stroke="#36476e" />
                  <YAxis tick={AXIS_TICK} stroke="#36476e" unit="h" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: "12px", color: "#cbd5e1" }} />
                  <ReferenceLine
                    y={weeklyTargetHours}
                    stroke="#a78bfa"
                    strokeDasharray="4 4"
                    label={{
                      value: `Target ${weeklyTargetHours}h`,
                      fill: "#a78bfa",
                      fontSize: 11,
                      position: "insideTopRight",
                    }}
                  />
                  <Bar
                    dataKey="theoryHours"
                    name="Theory Hours"
                    stackId="hours"
                    fill="#38bdf8"
                  />
                  <Bar
                    dataKey="practicalHours"
                    name="Practical Hours"
                    stackId="hours"
                    fill="#34d399"
                  />
                  <Bar
                    dataKey="bridgeHours"
                    name="Bridge Hours"
                    stackId="hours"
                    fill="#fbbf24"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 w-full animate-pulse rounded-xl bg-elevated/40" />
            )}
          </div>

          <p className="sr-only">
            Weekly activity summary:{" "}
            {weeklyActivity
              .map(
                (w) =>
                  `Week of ${w.weekStart}: ${w.totalHours} hours across ${w.sessionCount} sessions`
              )
              .join("; ")}
            .
          </p>
        </>
      )}
    </section>
  );
}

export function MonthlyActivityChart({
  monthlyActivity,
}: {
  readonly monthlyActivity: readonly MonthlyActivityPoint[];
}) {
  const mounted = useIsMounted();

  return (
    <section
      aria-labelledby="monthly-activity-heading"
      className="card-surface min-w-0 space-y-4 p-5"
    >
      <div className="min-w-0 space-y-1">
        <h2
          id="monthly-activity-heading"
          className="text-base font-semibold text-textPrimary"
        >
          Monthly Study Activity
        </h2>
        <p className="text-xs text-textMuted">
          Aggregated study hours and session counts grouped by local calendar
          month (YYYY-MM).
        </p>
      </div>

      {monthlyActivity.length === 0 ? (
        <ChartEmptyState
          title="No Monthly Activity Recorded Yet"
          message="Monthly totals remain empty until you log study sessions. Zero placeholder months are generated."
        />
      ) : (
        <>
          <div className="h-64 w-full min-w-0">
            {mounted ? (
              <ResponsiveContainer
                width="100%"
                height={256}
                initialDimension={{ width: 560, height: 256 }}
              >
                <BarChart
                  data={[...monthlyActivity]}
                  margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#24304d" />
                  <XAxis dataKey="monthKey" tick={AXIS_TICK} stroke="#36476e" />
                  <YAxis tick={AXIS_TICK} stroke="#36476e" unit="h" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: "12px", color: "#cbd5e1" }} />
                  <Bar
                    dataKey="totalHours"
                    name="Total Hours"
                    fill="#a78bfa"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 w-full animate-pulse rounded-xl bg-elevated/40" />
            )}
          </div>

          <ul className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
            {monthlyActivity.map((m) => (
              <li
                key={m.monthKey}
                className="elevated-surface flex items-center justify-between px-3 py-2"
              >
                <span className="font-mono font-semibold text-textPrimary">
                  {m.monthKey}
                </span>
                <span className="font-mono text-textSecondary">
                  {m.totalHours}h · {m.sessionCount}{" "}
                  {m.sessionCount === 1 ? "session" : "sessions"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function BreakdownCharts({
  modules,
  projects,
}: {
  readonly modules: readonly ModuleBreakdownItem[];
  readonly projects: readonly ProjectBreakdownItem[];
}) {
  const mounted = useIsMounted();

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <section
        aria-labelledby="module-breakdown-heading"
        className="card-surface min-w-0 space-y-4 p-5"
      >
        <div className="space-y-1">
          <h2
            id="module-breakdown-heading"
            className="text-base font-semibold text-textPrimary"
          >
            Core Theory Completion Breakdown (T01–T12)
          </h2>
          <p className="text-xs text-textMuted">
            Concept completion percentage across each Core Theory module.
          </p>
        </div>

        <div className="h-64 w-full min-w-0">
          {mounted ? (
            <ResponsiveContainer
              width="100%"
              height={256}
              initialDimension={{ width: 520, height: 256 }}
            >
              <BarChart
                data={[...modules]}
                margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#24304d" />
                <XAxis dataKey="id" tick={AXIS_TICK} stroke="#36476e" />
                <YAxis
                  domain={[0, 100]}
                  tick={AXIS_TICK}
                  stroke="#36476e"
                  unit="%"
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar
                  dataKey="progressPct"
                  name="Module %"
                  fill="#38bdf8"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 w-full animate-pulse rounded-xl bg-elevated/40" />
          )}
        </div>

        <p className="sr-only">
          Module breakdown:{" "}
          {modules
            .map(
              (m) =>
                `${m.id} ${m.topic}: ${m.progressPct}% (${m.completedCount}/${m.totalCount} concepts, ${m.loggedHours}h)`
            )
            .join("; ")}
          .
        </p>
      </section>

      <section
        aria-labelledby="project-breakdown-heading"
        className="card-surface min-w-0 space-y-4 p-5"
      >
        <div className="space-y-1">
          <h2
            id="project-breakdown-heading"
            className="text-base font-semibold text-textPrimary"
          >
            Practical Project Verification Breakdown (P01–P05)
          </h2>
          <p className="text-xs text-textMuted">
            Verified acceptance-check percentage across each Practical Project.
          </p>
        </div>

        <div className="h-64 w-full min-w-0">
          {mounted ? (
            <ResponsiveContainer
              width="100%"
              height={256}
              initialDimension={{ width: 520, height: 256 }}
            >
              <BarChart
                data={[...projects]}
                margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#24304d" />
                <XAxis dataKey="id" tick={AXIS_TICK} stroke="#36476e" />
                <YAxis
                  domain={[0, 100]}
                  tick={AXIS_TICK}
                  stroke="#36476e"
                  unit="%"
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar
                  dataKey="progressPct"
                  name="Project %"
                  fill="#34d399"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 w-full animate-pulse rounded-xl bg-elevated/40" />
          )}
        </div>

        <p className="sr-only">
          Project breakdown:{" "}
          {projects
            .map(
              (p) =>
                `${p.id} ${p.title}: ${p.progressPct}% (${p.verifiedCount}/${p.totalCount} checks, ${p.loggedHours}h)`
            )
            .join("; ")}
          .
        </p>
      </section>
    </div>
  );
}

export function AnalyticsCharts({
  analytics,
}: {
  readonly analytics: AnalyticsSummary;
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TheoryVsPracticalChart data={analytics.theoryVsPractical} />
        <WeeklyActivityChart
          weeklyActivity={analytics.weeklyActivity}
          currentWeekBaseline={analytics.currentWeekBaseline}
          weeklyTargetHours={analytics.overview.weeklyTargetHours}
        />
      </div>

      <MonthlyActivityChart monthlyActivity={analytics.monthlyActivity} />

      <BreakdownCharts
        modules={analytics.moduleCompletionBreakdown}
        projects={analytics.projectCompletionBreakdown}
      />
    </div>
  );
}
