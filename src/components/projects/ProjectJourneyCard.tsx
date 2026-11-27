"use client";

import { useId, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  GitBranch,
  Layers,
  Wrench,
} from "lucide-react";
import { AcceptanceChecklist } from "@/components/projects/AcceptanceChecklist";
import { EvidenceForm } from "@/components/projects/EvidenceForm";
import { SessionLogger } from "@/components/shared/SessionLogger";
import type { ProjectId, TheoryModuleDefinition } from "@/lib/curriculum";
import type { ProjectSnapshot } from "@/lib/domain/progress";
import type {
  DeliverableStatus,
  ProjectProgressRecord,
} from "@/lib/models/state";
import type {
  AddStudySessionInput,
  MutationResult,
  UpdateProjectDetailsInput,
} from "@/state/learner-state-context";

export interface ProjectJourneyCardProps {
  readonly snapshot: ProjectSnapshot;
  readonly record: ProjectProgressRecord;
  readonly relatedTheoryModules: readonly TheoryModuleDefinition[];
  readonly totalSteps: number;
  readonly expanded?: boolean;
  readonly defaultExpanded?: boolean;
  readonly onToggleExpand?: (projectId: ProjectId) => void;
  readonly onToggleCheck: (
    projectId: ProjectId,
    checkId: string
  ) => Promise<MutationResult>;
  readonly onSaveDetails: (
    projectId: ProjectId,
    input: UpdateProjectDetailsInput
  ) => Promise<MutationResult>;
  readonly onAddSession: (input: AddStudySessionInput) => Promise<MutationResult>;
  readonly onDeleteSession: (sessionId: string) => Promise<MutationResult>;
}

function statusBadgeStyle(status: DeliverableStatus): string {
  if (status === "Completed") {
    return "border-accentPractical/40 bg-accentPractical/15 text-accentPractical";
  }
  if (status === "In Progress") {
    return "border-accentTheory/40 bg-accentTheory/15 text-accentTheory";
  }
  return "border-borderStrong bg-elevated text-textMuted";
}

export function ProjectJourneyCard({
  snapshot,
  record,
  relatedTheoryModules,
  totalSteps,
  expanded: controlledExpanded,
  defaultExpanded = false,
  onToggleExpand,
  onToggleCheck,
  onSaveDetails,
  onAddSession,
  onDeleteSession,
}: ProjectJourneyCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;
  const panelId = useId();
  const headingId = useId();

  const {
    project,
    status,
    verifiedCount,
    totalCount,
    progressPct,
    totalLoggedMinutes,
  } = snapshot;

  const relatedTools = Array.from(
    new Set(relatedTheoryModules.flatMap((mod) => mod.tools))
  );

  function handleToggle() {
    if (onToggleExpand) {
      onToggleExpand(project.id);
    } else {
      setInternalExpanded((prev) => !prev);
    }
  }

  return (
    <article
      aria-labelledby={headingId}
      className="card-surface overflow-hidden transition-colors"
    >
      <div className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-accentPractical/40 bg-accentPractical/15 px-2.5 py-0.5 font-mono text-xs font-bold text-accentPractical">
                {project.id}
              </span>
              <span className="rounded-md border border-borderSubtle bg-canvas/70 px-2 py-0.5 font-mono text-[11px] font-medium text-textSecondary">
                Step {project.order} of {totalSteps}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeStyle(status)}`}
              >
                {status}
              </span>
              {totalLoggedMinutes > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-elevated px-2 py-0.5 font-mono text-xs text-textSecondary">
                  <Clock className="h-3 w-3 text-textMuted" aria-hidden={true} />
                  {totalLoggedMinutes}m logged
                </span>
              )}
              {record.githubUrl && (
                <span className="inline-flex items-center gap-1 rounded-md border border-accentPractical/30 bg-accentPractical/10 px-2 py-0.5 text-[11px] font-medium text-accentPractical">
                  <GitBranch className="h-3 w-3" aria-hidden={true} />
                  Repo linked
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <h2
                id={headingId}
                className="text-lg font-semibold tracking-tight text-textPrimary"
              >
                {project.title}
              </h2>
              <p className="text-sm leading-relaxed text-textSecondary">
                {project.sampleBuild}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 text-textMuted">
                <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
                <span>Related theory (reference only):</span>
                {relatedTheoryModules.map((mod) => (
                  <span
                    key={mod.id}
                    className="rounded-md border border-borderSubtle bg-canvas/70 px-2 py-0.5 font-mono text-[11px] text-accentTheory"
                    title={mod.topic}
                  >
                    {mod.id}
                  </span>
                ))}
              </div>

              {relatedTools.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-textMuted">
                  <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
                  <span className="sr-only">Suggested stack tools:</span>
                  {relatedTools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md border border-borderSubtle bg-canvas/70 px-2 py-0.5 text-[11px] text-textSecondary"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:w-72 lg:flex-col lg:items-end">
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-textMuted">
                  {verifiedCount} / {totalCount} checks
                </span>
                <span className="font-mono font-semibold text-textPrimary">
                  {progressPct}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${project.id} acceptance progress`}
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full overflow-hidden rounded-full bg-canvas"
              >
                <div
                  className="h-full rounded-full bg-accentPractical transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggle}
              aria-expanded={expanded}
              aria-controls={panelId}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-borderStrong bg-elevated px-3.5 py-2 text-xs font-semibold text-textPrimary transition-colors hover:border-accentPractical/50 sm:w-auto lg:w-full"
            >
              <span>
                {expanded
                  ? `Hide ${project.id} Details`
                  : `Open ${project.id} Details`}
              </span>
              {expanded ? (
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden={true} />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden={true} />
              )}
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <div
          id={panelId}
          className="border-t border-borderSubtle bg-surface/70 p-5"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5">
              <AcceptanceChecklist
                projectId={project.id}
                checks={project.acceptanceChecks}
                verifiedCheckIds={record.verifiedCheckIds}
                onToggleCheck={(checkId) =>
                  onToggleCheck(project.id, checkId)
                }
              />
            </div>

            <div className="min-w-0 space-y-6 lg:col-span-7">
              <div className="elevated-surface p-4">
                <EvidenceForm
                  projectId={project.id}
                  notes={record.notes}
                  evidenceSummary={record.evidenceSummary}
                  githubUrl={record.githubUrl}
                  onSaveDetails={(input) => onSaveDetails(project.id, input)}
                />
              </div>

              <div className="elevated-surface p-4">
                <SessionLogger
                  targetType="project"
                  targetId={project.id}
                  sessions={snapshot.sessions}
                  accentTone="practical"
                  onAddSession={onAddSession}
                  onDeleteSession={onDeleteSession}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
