"use client";

import { CheckCircle2, Lock } from "lucide-react";
import type { AchievementStatus } from "@/lib/domain/gamification";

export interface AchievementCardProps {
  readonly achievement: AchievementStatus;
}

export function AchievementCard({ achievement }: AchievementCardProps) {
  const {
    title,
    description,
    category,
    unlocked,
    unlockedAt,
    current,
    target,
    progressPct,
  } = achievement;

  const formattedCurrent = Number.isInteger(current)
    ? current
    : current.toFixed(1);
  const formattedTarget = Number.isInteger(target)
    ? target
    : target.toFixed(1);

  return (
    <article
      className={`card-surface flex min-w-0 flex-col justify-between gap-4 p-5 transition-colors ${
        unlocked
          ? "border-accentXp/50 bg-accentXp/10"
          : "border-borderSubtle bg-surface/90"
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                unlocked
                  ? "border-accentXp/50 bg-accentXp/20 text-accentXp"
                  : "border-borderStrong bg-elevated text-textMuted"
              }`}
            >
              {unlocked ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden={true} />
              ) : (
                <Lock className="h-4 w-4" aria-hidden={true} />
              )}
            </span>

            <span className="rounded-md border border-borderSubtle bg-canvas/70 px-2 py-0.5 text-[11px] font-medium text-textSecondary">
              {category}
            </span>
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              unlocked
                ? "border-accentPractical/40 bg-accentPractical/15 text-accentPractical"
                : "border-borderStrong bg-elevated text-textMuted"
            }`}
          >
            {unlocked ? "Unlocked" : "Locked"}
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-semibold text-textPrimary">{title}</h3>
          <p className="text-xs leading-relaxed text-textSecondary">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-2 border-t border-borderSubtle pt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-textMuted">Progress</span>
          <span className="font-mono font-semibold text-textPrimary">
            {formattedCurrent} / {formattedTarget} ({progressPct}%)
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`${title} progress`}
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full overflow-hidden rounded-full bg-canvas"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              unlocked ? "bg-accentPractical" : "bg-accentXp"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <p className="text-[11px] text-textMuted">
          {unlocked && unlockedAt
            ? `Earned ${unlockedAt.slice(0, 10)}`
            : unlocked
              ? "Earned"
              : "Complete criteria from real activity to unlock"}
        </p>
      </div>
    </article>
  );
}
