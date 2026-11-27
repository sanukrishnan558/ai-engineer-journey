"use client";

import { useMemo, useState } from "react";
import { Sparkles, Trophy } from "lucide-react";
import { AchievementCard } from "@/components/gamification/AchievementCard";
import { LevelProgressBanner } from "@/components/gamification/LevelProgressBanner";
import { useLearnerState } from "@/state/learner-state-context";

type AchievementFilter = "All" | "Unlocked" | "Locked";

export default function AchievementsPage() {
  const { gamification } = useLearnerState();
  const [filter, setFilter] = useState<AchievementFilter>("All");

  const filteredAchievements = useMemo(() => {
    if (filter === "Unlocked") {
      return gamification.achievements.filter((a) => a.unlocked);
    }
    if (filter === "Locked") {
      return gamification.achievements.filter((a) => !a.unlocked);
    }
    return gamification.achievements;
  }, [gamification.achievements, filter]);

  const filterCounts: Record<AchievementFilter, number> = {
    All: gamification.totalAchievements,
    Unlocked: gamification.unlockedCount,
    Locked: gamification.totalAchievements - gamification.unlockedCount,
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accentXp">
          <Trophy className="h-3.5 w-3.5" aria-hidden={true} />
          <span>Authentic Gamification · Zero Duplication</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-3xl">
          XP, Levels &amp; Achievements
        </h1>
        <p className="max-w-2xl text-sm text-textSecondary">
          Every XP point, rank, streak day, and milestone badge is derived
          deterministically from your verified learning progress. Undoing an
          item reverses its XP and unlocks cleanly.
        </p>
      </header>

      <LevelProgressBanner gamification={gamification} />

      {gamification.totalXp === 0 && (
        <section
          aria-label="Gamification empty state"
          className="card-surface flex items-start gap-3 border-dashed border-borderStrong p-4 text-xs text-textSecondary"
        >
          <Sparkles
            className="mt-0.5 h-4 w-4 shrink-0 text-accentXp"
            aria-hidden={true}
          />
          <p>
            You currently have <strong className="text-textPrimary">0 XP</strong>{" "}
            and <strong className="text-textPrimary">0 unlocked achievements</strong>.
            Check off your first concept in Core Theory (T01–T12), verify a
            Practical Project check, or log a genuine study session to earn your
            first XP and unlock <strong className="text-textPrimary">First Spark</strong>.
          </p>
        </section>
      )}

      <section
        aria-label="Filter achievements"
        className="card-surface flex flex-wrap items-center justify-between gap-3 p-4"
      >
        <div
          role="group"
          aria-label="Achievement unlock filter"
          className="flex flex-wrap items-center gap-2"
        >
          {(["All", "Unlocked", "Locked"] as const).map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-accentXp/50 bg-accentXp/15 text-textPrimary"
                    : "border-borderSubtle bg-canvas/60 text-textSecondary hover:border-borderStrong hover:text-textPrimary"
                }`}
              >
                <span>{option}</span>
                <span className="font-mono text-[11px] text-textMuted">
                  ({filterCounts[option]})
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-textMuted">
          {gamification.streak.activeStudyDays} active study{" "}
          {gamification.streak.activeStudyDays === 1 ? "day" : "days"} logged
        </p>
      </section>

      {filteredAchievements.length === 0 ? (
        <section
          aria-label="No achievements in filter"
          className="card-surface flex flex-col items-center gap-3 p-8 text-center"
        >
          <p className="text-sm font-semibold text-textPrimary">
            {filter === "Unlocked"
              ? "No achievements unlocked yet."
              : "All achievements are unlocked!"}
          </p>
          <button
            type="button"
            onClick={() => setFilter("All")}
            className="rounded-xl border border-borderStrong bg-elevated px-4 py-2 text-xs font-semibold text-textPrimary hover:border-accentXp/50"
          >
            Show all achievements
          </button>
        </section>
      ) : (
        <section
          aria-label="Achievements grid"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredAchievements.map((achievement) => (
            <AchievementCard key={achievement.id} achievement={achievement} />
          ))}
        </section>
      )}
    </div>
  );
}
