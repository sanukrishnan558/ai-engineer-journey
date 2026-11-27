import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, SlidersHorizontal } from "lucide-react";

export interface WeeklyPaceCardProps {
  readonly weeklyTargetHours: number;
  readonly actualWeeklyHours: number;
  readonly remainingWeeklyHours: number;
  readonly weeklyTargetMet: boolean;
}

function formatHours(hours: number): string {
  return `${hours.toFixed(1)} hours`;
}

export function WeeklyPaceCard({
  weeklyTargetHours,
  actualWeeklyHours,
  remainingWeeklyHours,
  weeklyTargetMet,
}: WeeklyPaceCardProps) {
  const ratioPct =
    weeklyTargetHours > 0
      ? Math.min(100, Math.round((actualWeeklyHours / weeklyTargetHours) * 100))
      : 0;

  return (
    <section
      aria-labelledby="weekly-pace-heading"
      className="card-surface flex min-w-0 flex-col justify-between gap-5 p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accentTheory" aria-hidden={true} />
            <h2
              id="weekly-pace-heading"
              className="text-base font-semibold text-textPrimary"
            >
              Weekly Study Pace
            </h2>
          </div>
          <p className="text-xs text-textMuted">
            Monday–Sunday local calendar week across all logged study sessions.
          </p>
        </div>

        {weeklyTargetMet ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accentPractical/40 bg-accentPractical/15 px-2.5 py-1 text-xs font-semibold text-accentPractical">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden={true} />
            Weekly target met
          </span>
        ) : (
          <span className="rounded-full border border-borderStrong bg-elevated px-2.5 py-1 text-xs font-medium text-textSecondary">
            {ratioPct}% of weekly goal
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        <div
          role="progressbar"
          aria-label="Weekly study target completion"
          aria-valuenow={ratioPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${actualWeeklyHours.toFixed(1)} of ${weeklyTargetHours.toFixed(1)} hours logged`}
          className="h-2.5 w-full overflow-hidden rounded-full bg-canvas"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              weeklyTargetMet ? "bg-accentPractical" : "bg-accentTheory"
            }`}
            style={{ width: `${ratioPct}%` }}
          />
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="elevated-surface p-3">
            <dt className="text-xs text-textMuted">Weekly Target</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-textPrimary">
              {formatHours(weeklyTargetHours)}
            </dd>
          </div>
          <div className="elevated-surface p-3">
            <dt className="text-xs text-textMuted">Logged This Week</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-accentTheory">
              {formatHours(actualWeeklyHours)}
            </dd>
          </div>
          <div className="elevated-surface p-3">
            <dt className="text-xs text-textMuted">Remaining</dt>
            <dd
              className={`mt-1 font-mono text-sm font-semibold ${
                weeklyTargetMet ? "text-accentPractical" : "text-textPrimary"
              }`}
            >
              {formatHours(remainingWeeklyHours)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-borderSubtle pt-3 text-xs">
        <p className="text-textMuted">
          {actualWeeklyHours === 0
            ? "No sessions logged this week yet. Log time inside any module or project."
            : weeklyTargetMet
              ? "Target achieved for this week — remaining hours stay clamped at 0.0 hours."
              : `${remainingWeeklyHours.toFixed(1)} hours left to reach your weekly goal.`}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1.5 font-semibold text-accentTheory transition-colors hover:text-textPrimary"
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden={true} />
            <span>Inspect Analytics</span>
          </Link>
          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 font-semibold text-accentTheory transition-colors hover:text-textPrimary"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden={true} />
            <span>Adjust target</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
