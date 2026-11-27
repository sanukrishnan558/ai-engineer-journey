import Link from "next/link";
import { ArrowRight, Award, Compass, Sparkles } from "lucide-react";
import type {
  ContinueLearningTarget,
  NextMilestoneInfo,
} from "@/lib/domain/progress";

export interface ContinueLearningCardProps {
  readonly target: ContinueLearningTarget | null;
  readonly nextMilestone: NextMilestoneInfo | null;
}

export function ContinueLearningCard({
  target,
  nextMilestone,
}: ContinueLearningCardProps) {
  return (
    <section
      aria-labelledby="continue-learning-heading"
      className="card-surface flex min-w-0 flex-col justify-between gap-5 p-5"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass
              className="h-4 w-4 text-accentPractical"
              aria-hidden={true}
            />
            <h2
              id="continue-learning-heading"
              className="text-base font-semibold text-textPrimary"
            >
              Continue Learning
            </h2>
          </div>

          {target && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                target.kind === "theory"
                  ? "border-accentTheory/40 bg-accentTheory/15 text-accentTheory"
                  : "border-accentPractical/40 bg-accentPractical/15 text-accentPractical"
              }`}
            >
              {target.kind === "theory" ? "Core Theory" : "Practical Project"}
            </span>
          )}
        </div>

        {target ? (
          <div className="elevated-surface space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-accentTheory">
                {target.id}
              </span>
              <span className="rounded-md border border-borderStrong bg-surface px-2 py-0.5 text-xs text-textSecondary">
                {target.status}
              </span>
            </div>

            <div>
              <h3 className="text-base font-semibold text-textPrimary">
                {target.title}
              </h3>
              <p className="mt-1 text-xs text-textMuted">
                {target.completedSubItems} of {target.totalSubItems}{" "}
                {target.kind === "theory" ? "concepts" : "acceptance checks"}{" "}
                completed ({target.progressPct}%)
              </p>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  target.kind === "theory"
                    ? "bg-accentTheory"
                    : "bg-accentPractical"
                }`}
                style={{ width: `${target.progressPct}%` }}
              />
            </div>

            <Link
              href={target.href}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-accentTheory px-4 py-2 text-xs font-semibold text-canvas transition-opacity hover:opacity-90"
            >
              <span>
                {target.status === "Not Started"
                  ? `Start ${target.id}`
                  : `Resume ${target.id}`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
            </Link>
          </div>
        ) : (
          <div className="elevated-surface flex items-start gap-3 p-4">
            <Sparkles
              className="mt-0.5 h-5 w-5 shrink-0 text-accentPractical"
              aria-hidden={true}
            />
            <div>
              <h3 className="text-sm font-semibold text-textPrimary">
                Core Curriculum Complete
              </h3>
              <p className="mt-1 text-xs text-textMuted">
                All 12 Core Theory modules and 5 Practical Projects are verified
                at 100%.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-borderSubtle pt-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-textMuted">
          <Award className="h-3.5 w-3.5 text-accentXp" aria-hidden={true} />
          <span>Next Milestone</span>
        </div>

        {nextMilestone ? (
          <div className="mt-2.5 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-textPrimary">
                {nextMilestone.title}
              </p>
              <span className="font-mono text-xs text-textSecondary">
                {nextMilestone.current} / {nextMilestone.target}
              </span>
            </div>
            <p className="text-xs text-textMuted">
              {nextMilestone.description}
            </p>
            <div
              role="progressbar"
              aria-label={`Next milestone: ${nextMilestone.title}`}
              aria-valuenow={nextMilestone.progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 w-full overflow-hidden rounded-full bg-canvas"
            >
              <div
                className="h-full rounded-full bg-accentXp transition-all duration-500"
                style={{ width: `${nextMilestone.progressPct}%` }}
              />
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs text-accentPractical">
            All foundational Track A milestones achieved.
          </p>
        )}
      </div>
    </section>
  );
}
