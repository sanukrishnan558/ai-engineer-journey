import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { StatusCounts } from "@/lib/domain/progress";
import { ProgressRing, type ProgressRingTone } from "./ProgressRing";

export interface SummaryStatCardProps {
  readonly title: string;
  readonly description: string;
  readonly percentage: number;
  readonly ringSublabel: string;
  readonly tone?: ProgressRingTone;
  readonly statusCounts: StatusCounts;
  readonly footerLink?: {
    readonly href: string;
    readonly label: string;
  };
  readonly badge?: ReactNode;
}

export function SummaryStatCard({
  title,
  description,
  percentage,
  ringSublabel,
  tone = "overall",
  statusCounts,
  footerLink,
  badge,
}: SummaryStatCardProps) {
  return (
    <section className="card-surface flex min-w-0 flex-col justify-between gap-5 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-semibold text-textPrimary">{title}</h2>
          <p className="text-xs leading-relaxed text-textMuted">{description}</p>
        </div>
        {badge}
      </div>

      <div className="flex flex-wrap items-center gap-5 sm:flex-nowrap">
        <ProgressRing
          value={percentage}
          label={title}
          sublabel={ringSublabel}
          tone={tone}
        />

        <dl className="grid min-w-0 flex-1 grid-cols-1 gap-2 text-xs">
          <div className="elevated-surface flex items-center justify-between px-3 py-2">
            <dt className="text-textSecondary">Completed</dt>
            <dd className="font-mono font-semibold text-accentPractical">
              {statusCounts.completed}
            </dd>
          </div>
          <div className="elevated-surface flex items-center justify-between px-3 py-2">
            <dt className="text-textSecondary">In Progress</dt>
            <dd className="font-mono font-semibold text-accentTheory">
              {statusCounts.inProgress}
            </dd>
          </div>
          <div className="elevated-surface flex items-center justify-between px-3 py-2">
            <dt className="text-textSecondary">Not Started</dt>
            <dd className="font-mono font-semibold text-textMuted">
              {statusCounts.notStarted}
            </dd>
          </div>
        </dl>
      </div>

      {footerLink && (
        <div className="border-t border-borderSubtle pt-3">
          <Link
            href={footerLink.href}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accentTheory transition-colors hover:text-textPrimary"
          >
            <span>{footerLink.label}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </Link>
        </div>
      )}
    </section>
  );
}
