"use client";

import { Flame, Sparkles, Trophy, Zap } from "lucide-react";
import type { GamificationSnapshot } from "@/lib/domain/gamification";

export interface LevelProgressBannerProps {
  readonly gamification: GamificationSnapshot;
}

export function LevelProgressBanner({
  gamification,
}: LevelProgressBannerProps) {
  const {
    totalXp,
    xpBreakdown,
    currentLevel,
    levelTitle,
    xpForNextLevel,
    xpToNextLevel,
    levelProgressPct,
    streak,
    unlockedCount,
    totalAchievements,
  } = gamification;

  return (
    <section
      aria-labelledby="level-progress-heading"
      className="card-surface space-y-5 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-accentXp/40 bg-accentXp/15 font-mono text-xl font-bold text-accentXp">
            L{currentLevel}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-accentXp/40 bg-accentXp/15 px-2.5 py-0.5 text-xs font-semibold text-accentXp">
                <Sparkles className="h-3 w-3" aria-hidden={true} />
                Level {currentLevel}
              </span>
              <span className="font-mono text-xs text-textMuted">
                {totalXp.toLocaleString()} Total XP
              </span>
            </div>

            <h2
              id="level-progress-heading"
              className="text-xl font-bold tracking-tight text-textPrimary"
            >
              {levelTitle}
            </h2>

            <p className="text-xs text-textSecondary">
              {xpForNextLevel !== null
                ? `${xpToNextLevel.toLocaleString()} XP needed to reach Level ${currentLevel + 1} (${xpForNextLevel.toLocaleString()} XP)`
                : "Maximum Track A rank reached."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="elevated-surface flex items-center gap-2.5 px-3.5 py-2.5">
            <Trophy className="h-4 w-4 text-accentXp" aria-hidden={true} />
            <div>
              <p className="text-[11px] text-textMuted">Achievements</p>
              <p className="font-mono text-sm font-bold text-textPrimary">
                {unlockedCount} / {totalAchievements}
              </p>
            </div>
          </div>

          <div className="elevated-surface flex items-center gap-2.5 px-3.5 py-2.5">
            <Flame
              className={`h-4 w-4 ${
                streak.currentStreakDays > 0
                  ? "text-accentBridge"
                  : "text-textMuted"
              }`}
              aria-hidden={true}
            />
            <div>
              <p className="text-[11px] text-textMuted">Study Streak</p>
              <p className="font-mono text-sm font-bold text-textPrimary">
                {streak.currentStreakDays}d{" "}
                <span className="text-xs font-normal text-textMuted">
                  (best {streak.longestStreakDays}d)
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-textMuted">Level Progression</span>
          <span className="font-mono font-semibold text-textSecondary">
            {levelProgressPct}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Level XP progression"
          aria-valuenow={levelProgressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 w-full overflow-hidden rounded-full bg-canvas"
        >
          <div
            className="h-full rounded-full bg-accentXp transition-all duration-500"
            style={{ width: `${levelProgressPct}%` }}
          />
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="elevated-surface p-3">
          <dt className="flex items-center gap-1.5 text-xs text-textMuted">
            <Zap className="h-3.5 w-3.5 text-accentTheory" aria-hidden={true} />
            <span>Core Theory XP</span>
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-textPrimary">
            {xpBreakdown.coreTheoryXp.toLocaleString()} XP
          </dd>
        </div>

        <div className="elevated-surface p-3">
          <dt className="flex items-center gap-1.5 text-xs text-textMuted">
            <Zap
              className="h-3.5 w-3.5 text-accentPractical"
              aria-hidden={true}
            />
            <span>Practical XP</span>
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-textPrimary">
            {xpBreakdown.practicalXp.toLocaleString()} XP
          </dd>
        </div>

        <div className="elevated-surface p-3">
          <dt className="flex items-center gap-1.5 text-xs text-textMuted">
            <Zap className="h-3.5 w-3.5 text-accentXp" aria-hidden={true} />
            <span>Study Sessions XP</span>
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-textPrimary">
            {xpBreakdown.sessionXp.toLocaleString()} XP
          </dd>
        </div>

        <div className="elevated-surface p-3">
          <dt className="flex items-center gap-1.5 text-xs text-textMuted">
            <Zap className="h-3.5 w-3.5 text-accentBridge" aria-hidden={true} />
            <span>Optional Bridge XP</span>
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-textPrimary">
            {xpBreakdown.bridgeXp.toLocaleString()} XP
          </dd>
        </div>
      </dl>
    </section>
  );
}
