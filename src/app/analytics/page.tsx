"use client";

import { useMemo, useState } from "react";
import { BarChart3, History, Trash2 } from "lucide-react";
import { AnalyticsCharts } from "@/components/analytics/AnalyticsCharts";
import {
  isModuleId,
  isProjectId,
  type ModuleId,
  type ProjectId,
} from "@/lib/curriculum";
import { computeAnalyticsSummary } from "@/lib/domain/analytics";
import type { StudyTargetType } from "@/lib/models/state";
import { useLearnerState } from "@/state/learner-state-context";

type HistoryFilter = "all" | StudyTargetType;

const HISTORY_FILTERS: readonly {
  readonly value: HistoryFilter;
  readonly label: string;
}[] = [
  { value: "all", label: "All Tracks" },
  { value: "theory", label: "Core Theory" },
  { value: "project", label: "Practical Projects" },
  { value: "bridge", label: "Optional Bridges" },
];

function targetBadgeStyle(targetType: StudyTargetType): string {
  if (targetType === "theory") {
    return "border-accentTheory/40 bg-accentTheory/15 text-accentTheory";
  }
  if (targetType === "project") {
    return "border-accentPractical/40 bg-accentPractical/15 text-accentPractical";
  }
  return "border-accentBridge/40 bg-accentBridge/15 text-accentBridge";
}

function targetCategoryLabel(targetType: StudyTargetType): string {
  if (targetType === "theory") {
    return "Core Theory";
  }
  if (targetType === "project") {
    return "Practical Project";
  }
  return "Optional Bridge";
}

export default function AnalyticsPage() {
  const { catalog, state, referenceDate, deleteStudySession } =
    useLearnerState();
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");

  const analytics = useMemo(
    () => computeAnalyticsSummary(catalog, state, referenceDate),
    [catalog, state, referenceDate]
  );

  const sortedSessions = useMemo(() => {
    const filtered =
      historyFilter === "all"
        ? state.studySessions
        : state.studySessions.filter((s) => s.targetType === historyFilter);

    return [...filtered].sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [state.studySessions, historyFilter]);

  function resolveTargetTitle(targetId: ModuleId | ProjectId): string {
    if (isModuleId(targetId)) {
      return catalog.modulesById[targetId].topic;
    }
    if (isProjectId(targetId)) {
      return catalog.projectsById[targetId].title;
    }
    return targetId;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accentTheory">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden={true} />
            <span>Truthful Progress Insights</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-3xl">
            Learning Analytics
          </h1>
          <p className="max-w-2xl text-sm text-textSecondary">
            Compare Core Theory vs. Practical Projects, monitor Monday–Sunday
            weekly target pacing, and inspect recorded monthly trends with zero
            fabricated history.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Total Study Hours</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-accentTheory">
              {analytics.overview.totalHours} hrs
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Completed Sessions</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {analytics.overview.totalSessions}
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Overall Core Progress</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-accentPractical">
              {analytics.theoryVsPractical.overallCorePct}%
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Current Week Pace</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {analytics.overview.currentWeekHours.toFixed(1)} /{" "}
              {analytics.overview.weeklyTargetHours.toFixed(1)}h
            </dd>
          </div>
        </dl>
      </header>

      <AnalyticsCharts analytics={analytics} />

      <section
        aria-labelledby="learning-history-heading"
        className="card-surface space-y-4 p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <History
                className="h-4 w-4 text-accentTheory"
                aria-hidden={true}
              />
              <h2
                id="learning-history-heading"
                className="text-base font-semibold text-textPrimary"
              >
                Recorded Learning History
              </h2>
            </div>
            <p className="text-xs text-textMuted">
              Newest study sessions first. Deleting a session immediately
              updates all charts, weekly totals, and XP.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter learning history by track"
            className="flex flex-wrap items-center gap-2"
          >
            {HISTORY_FILTERS.map((item) => {
              const active = historyFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setHistoryFilter(item.value)}
                  className={`inline-flex min-h-[34px] items-center rounded-xl border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "border-accentTheory/50 bg-accentTheory/15 text-textPrimary"
                      : "border-borderSubtle bg-canvas/60 text-textSecondary hover:border-borderStrong hover:text-textPrimary"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {sortedSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-borderSubtle bg-canvas/40 p-6 text-center text-xs text-textMuted">
            {state.studySessions.length === 0
              ? "No study sessions recorded yet. Log study time inside Theory Roadmap, Practical Projects, or Optional Bridges to build your history."
              : "No study sessions match the selected track filter."}
          </div>
        ) : (
          <ul
            aria-label="Recorded study sessions history"
            className="space-y-2"
          >
            {sortedSessions.map((session) => (
              <li
                key={session.id}
                className="elevated-surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-textPrimary">
                      {session.date}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${targetBadgeStyle(session.targetType)}`}
                    >
                      {targetCategoryLabel(session.targetType)}
                    </span>
                    <span className="font-mono font-semibold text-textSecondary">
                      {session.targetId}
                    </span>
                    <span className="truncate text-textPrimary">
                      {resolveTargetTitle(session.targetId)}
                    </span>
                  </div>
                  {session.summaryNote && (
                    <p className="text-xs text-textMuted">
                      {session.summaryNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="rounded-lg bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-accentTheory">
                    {session.durationMinutes} min
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void deleteStudySession(session.id);
                    }}
                    aria-label={`Delete study session on ${session.date} for ${session.targetId}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-textMuted transition-colors hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
