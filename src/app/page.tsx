"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  FolderGit2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { ContinueLearningCard } from "@/components/dashboard/ContinueLearningCard";
import { SummaryStatCard } from "@/components/dashboard/SummaryStatCard";
import { WeeklyPaceCard } from "@/components/dashboard/WeeklyPaceCard";
import type { DeliverableStatus } from "@/lib/models/state";
import { useLearnerState } from "@/state/learner-state-context";

function statusBadgeClass(status: DeliverableStatus): string {
  if (status === "Completed") {
    return "border-accentPractical/40 bg-accentPractical/15 text-accentPractical";
  }
  if (status === "In Progress") {
    return "border-accentTheory/40 bg-accentTheory/15 text-accentTheory";
  }
  return "border-borderStrong bg-surface text-textMuted";
}

export default function DashboardPage() {
  const { summary, gamification, state } = useLearnerState();

  const isCleanInitialState =
    summary.overallCoreProgressPct === 0 &&
    summary.coreStatusCounts.completed === 0 &&
    summary.coreStatusCounts.inProgress === 0 &&
    state.studySessions.length === 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-accentTheory">
            Track A · Personal Progress Tracker
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-3xl">
            Learning Dashboard
          </h1>
          <p className="max-w-2xl text-sm text-textSecondary">
            Equal-weight core progress across 12 Theory modules (T01–T12) and 5
            Practical projects (P01–P05), derived strictly from your recorded
            study activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-borderStrong bg-surface px-3 py-1.5 font-mono text-textSecondary">
            17 Core Deliverables
          </span>
          <span className="rounded-full border border-borderStrong bg-surface px-3 py-1.5 font-mono text-textMuted">
            Bridges Excluded from Core %
          </span>
        </div>
      </header>

      {isCleanInitialState && (
        <section
          aria-label="Clean initial state guidance"
          className="card-surface flex flex-col gap-4 border-accentTheory/30 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accentTheory/30 bg-accentTheory/15 text-accentTheory">
              <Sparkles className="h-5 w-5" aria-hidden={true} />
            </div>
            <div className="min-w-0 space-y-1">
              <h2 className="text-sm font-semibold text-textPrimary">
                Clean Slate — Ready to Begin Track A
              </h2>
              <p className="text-xs leading-relaxed text-textSecondary">
                Your progress starts at 0% with 0.0 logged hours and a{" "}
                {summary.weeklyTargetHours.toFixed(1)}-hour weekly target. Check
                off concepts in Theory Roadmap or verify checks in Practical
                Projects to build real momentum.
              </p>
            </div>
          </div>

          <Link
            href="/roadmap"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl bg-accentTheory px-4 py-2 text-xs font-semibold text-canvas transition-opacity hover:opacity-90"
          >
            <span>Start T01</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </Link>
        </section>
      )}

      <section
        aria-label="Core progress summary"
        className="grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        <SummaryStatCard
          title="Overall Core Progress"
          description="Unweighted 1/17 mean across T01–T12 and P01–P05. Optional bridges excluded."
          percentage={summary.overallCoreProgressPct}
          ringSublabel="17 core items"
          tone="overall"
          statusCounts={summary.coreStatusCounts}
          badge={
            <span className="shrink-0 rounded-full border border-borderStrong bg-elevated px-2.5 py-0.5 font-mono text-[11px] font-semibold text-textSecondary">
              1/17 weight
            </span>
          }
        />

        <SummaryStatCard
          title="Core Theory (T01–T12)"
          description="Conceptual mastery across 12 core modules (96 total concepts)."
          percentage={summary.coreTheoryProgressPct}
          ringSublabel="12 modules"
          tone="theory"
          statusCounts={summary.theoryStatusCounts}
          footerLink={{
            href: "/roadmap",
            label: "Open Theory Roadmap",
          }}
        />

        <SummaryStatCard
          title="Practical Projects (P01–P05)"
          description="Hands-on engineering builds verified independently via 18 acceptance checks."
          percentage={summary.practicalProgressPct}
          ringSublabel="5 projects"
          tone="practical"
          statusCounts={summary.practicalStatusCounts}
          footerLink={{
            href: "/projects",
            label: "Open Practical Projects",
          }}
        />
      </section>

      <section
        aria-label="Weekly pace and next study action"
        className="grid grid-cols-1 gap-5 lg:grid-cols-2"
      >
        <WeeklyPaceCard
          weeklyTargetHours={summary.weeklyTargetHours}
          actualWeeklyHours={summary.actualWeeklyHours}
          remainingWeeklyHours={summary.remainingWeeklyHours}
          weeklyTargetMet={summary.weeklyTargetMet}
        />

        <ContinueLearningCard
          target={summary.continueLearningTarget}
          nextMilestone={summary.nextMilestone}
        />
      </section>

      <section
        aria-labelledby="module-overview-heading"
        className="card-surface space-y-4 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen
              className="h-4 w-4 text-accentTheory"
              aria-hidden={true}
            />
            <h2
              id="module-overview-heading"
              className="text-base font-semibold text-textPrimary"
            >
              Core Theory Modules (T01–T12)
            </h2>
          </div>

          <Link
            href="/roadmap"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accentTheory hover:text-textPrimary"
          >
            <span>Manage all modules</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </Link>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {summary.moduleSnapshots.map((snap) => (
            <li
              key={snap.module.id}
              className="elevated-surface flex min-w-0 flex-col justify-between gap-2.5 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-accentTheory">
                  {snap.module.id}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusBadgeClass(snap.status)}`}
                >
                  {snap.status}
                </span>
              </div>

              <p className="truncate text-sm font-medium text-textPrimary">
                {snap.module.topic}
              </p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-textMuted">
                  <span>
                    {snap.completedCount}/{snap.totalCount} concepts
                  </span>
                  <span className="font-mono font-semibold text-textSecondary">
                    {snap.progressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-accentTheory transition-all duration-300"
                    style={{ width: `${snap.progressPct}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="project-overview-heading"
        className="card-surface space-y-4 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FolderGit2
              className="h-4 w-4 text-accentPractical"
              aria-hidden={true}
            />
            <h2
              id="project-overview-heading"
              className="text-base font-semibold text-textPrimary"
            >
              Progressive Practical Projects (P01–P05)
            </h2>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accentPractical hover:text-textPrimary"
          >
            <span>Verify acceptance checks</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </Link>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {summary.projectSnapshots.map((snap) => (
            <li
              key={snap.project.id}
              className="elevated-surface flex min-w-0 flex-col justify-between gap-2.5 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-accentPractical">
                  {snap.project.id}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusBadgeClass(snap.status)}`}
                >
                  {snap.status}
                </span>
              </div>

              <p className="line-clamp-2 text-sm font-medium text-textPrimary">
                {snap.project.title}
              </p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-textMuted">
                  <span>
                    {snap.verifiedCount}/{snap.totalCount} checks
                  </span>
                  <span className="font-mono font-semibold text-textSecondary">
                    {snap.progressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-accentPractical transition-all duration-300"
                    style={{ width: `${snap.progressPct}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="gamification-summary-heading"
        className="card-surface flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accentXp/40 bg-accentXp/15 text-accentXp">
            <Trophy className="h-5 w-5" aria-hidden={true} />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="gamification-summary-heading"
                className="text-sm font-semibold text-textPrimary"
              >
                XP, Achievements &amp; Study Streak
              </h2>
              <span className="rounded-full border border-accentXp/40 bg-accentXp/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accentXp">
                Level {gamification.currentLevel} · {gamification.levelTitle}
              </span>
            </div>
            <p className="text-xs text-textMuted">
              Derived strictly from verified concepts, project checks, and
              recorded study sessions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <dl className="flex flex-wrap items-center gap-3 text-xs">
            <div className="elevated-surface px-3 py-2">
              <dt className="text-[11px] text-textMuted">Total XP</dt>
              <dd className="font-mono font-bold text-accentXp">
                {gamification.totalXp.toLocaleString()} XP
              </dd>
            </div>
            <div className="elevated-surface px-3 py-2">
              <dt className="text-[11px] text-textMuted">Achievements</dt>
              <dd className="font-mono font-bold text-textPrimary">
                {gamification.unlockedCount} / {gamification.totalAchievements}
              </dd>
            </div>
            <div className="elevated-surface px-3 py-2">
              <dt className="flex items-center gap-1 text-[11px] text-textMuted">
                <Flame
                  className="h-3 w-3 text-accentBridge"
                  aria-hidden={true}
                />
                <span>Streak</span>
              </dt>
              <dd className="font-mono font-bold text-textPrimary">
                {gamification.streak.currentStreakDays}d{" "}
                <span className="font-normal text-textMuted">
                  (best {gamification.streak.longestStreakDays}d)
                </span>
              </dd>
            </div>
          </dl>

          <Link
            href="/achievements"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-borderStrong bg-elevated px-3.5 py-2 text-xs font-semibold text-textPrimary transition-colors hover:border-accentXp/50"
          >
            <span>View Achievements</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="optional-bridges-callout"
        className="card-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accentBridge/30 bg-accentBridge/15 text-accentBridge">
            <Compass className="h-4 w-4" aria-hidden={true} />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="optional-bridges-callout"
                className="text-sm font-semibold text-textPrimary"
              >
                Optional Prerequisite Bridges (B01–B04)
              </h2>
              <span className="rounded-full border border-accentBridge/40 bg-accentBridge/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-accentBridge">
                {summary.bridgesProgressPct}% Refresher
              </span>
            </div>
            <p className="text-xs text-textMuted">
              Optional catch-up modules tracked separately from Overall Core
              Progress ({summary.bridgeStatusCounts.completed}/4 completed).
            </p>
          </div>
        </div>

        <Link
          href="/bridges"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-borderStrong bg-elevated px-3.5 py-2 text-xs font-semibold text-textPrimary transition-colors hover:border-accentBridge/50"
        >
          <span>View Optional Bridges</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
        </Link>
      </section>
    </div>
  );
}
