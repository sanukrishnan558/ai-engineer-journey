"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp, Clock, Wrench } from "lucide-react";
import { ConceptChecklist } from "@/components/roadmap/ConceptChecklist";
import { NotesEditor } from "@/components/roadmap/NotesEditor";
import { ResourceManager } from "@/components/roadmap/ResourceManager";
import { SessionLogger } from "@/components/shared/SessionLogger";
import type { ModuleId } from "@/lib/curriculum";
import type { ModuleSnapshot } from "@/lib/domain/progress";
import type { DeliverableStatus, ModuleProgressRecord } from "@/lib/models/state";
import type {
  AddResourceInput,
  AddStudySessionInput,
  MutationResult,
} from "@/state/learner-state-context";

export interface ModuleCardProps {
  readonly snapshot: ModuleSnapshot;
  readonly record: ModuleProgressRecord;
  readonly expanded?: boolean;
  readonly defaultExpanded?: boolean;
  readonly onToggleExpand?: (moduleId: ModuleId) => void;
  readonly onToggleConcept: (
    moduleId: ModuleId,
    conceptId: string
  ) => Promise<MutationResult>;
  readonly onSaveNotes: (
    moduleId: ModuleId,
    notes: string
  ) => Promise<MutationResult>;
  readonly onAddResource: (
    moduleId: ModuleId,
    input: AddResourceInput
  ) => Promise<MutationResult>;
  readonly onDeleteResource: (
    moduleId: ModuleId,
    resourceId: string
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

export function ModuleCard({
  snapshot,
  record,
  expanded: controlledExpanded,
  defaultExpanded = false,
  onToggleExpand,
  onToggleConcept,
  onSaveNotes,
  onAddResource,
  onDeleteResource,
  onAddSession,
  onDeleteSession,
}: ModuleCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;
  const panelId = useId();
  const headingId = useId();

  const { module: mod, status, completedCount, totalCount, progressPct, totalLoggedMinutes } =
    snapshot;
  const isBridge = mod.path === "bridge";
  const accentTone = isBridge ? "bridge" : "theory";
  const targetType = isBridge ? "bridge" : "theory";

  const idBadgeClass = isBridge
    ? "border-accentBridge/40 bg-accentBridge/15 text-accentBridge"
    : "border-accentTheory/40 bg-accentTheory/15 text-accentTheory";

  const barFillClass =
    status === "Completed"
      ? "bg-accentPractical"
      : isBridge
        ? "bg-accentBridge"
        : "bg-accentTheory";

  function handleToggle() {
    if (onToggleExpand) {
      onToggleExpand(mod.id);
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
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-lg border px-2.5 py-0.5 font-mono text-xs font-bold ${idBadgeClass}`}
              >
                {mod.id}
              </span>
              <span className="rounded-md border border-borderSubtle bg-canvas/70 px-2 py-0.5 text-[11px] font-medium text-textMuted">
                {isBridge ? "Optional bridge" : "Core theory"}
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
            </div>

            <h2
              id={headingId}
              className="text-lg font-semibold tracking-tight text-textPrimary"
            >
              {mod.topic}
            </h2>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-textMuted">
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
              <span className="sr-only">Tools and technologies:</span>
              {mod.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-md border border-borderSubtle bg-canvas/70 px-2 py-0.5 text-[11px] text-textSecondary"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:w-72 lg:flex-col lg:items-end">
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-textMuted">
                  {completedCount} / {totalCount} concepts
                </span>
                <span className="font-mono font-semibold text-textPrimary">
                  {progressPct}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${mod.id} completion`}
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full overflow-hidden rounded-full bg-canvas"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barFillClass}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggle}
              aria-expanded={expanded}
              aria-controls={panelId}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-borderStrong bg-elevated px-3.5 py-2 text-xs font-semibold text-textPrimary transition-colors hover:border-accentTheory/50 sm:w-auto lg:w-full"
            >
              <span>
                {expanded ? `Hide ${mod.id} Details` : `Open ${mod.id} Details`}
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
              <ConceptChecklist
                moduleId={mod.id}
                concepts={mod.concepts}
                completedConceptIds={record.completedConceptIds}
                accentTone={accentTone}
                onToggleConcept={(conceptId) =>
                  onToggleConcept(mod.id, conceptId)
                }
              />
            </div>

            <div className="min-w-0 space-y-6 lg:col-span-7">
              <div className="elevated-surface p-4">
                <NotesEditor
                  key={mod.id}
                  entityId={mod.id}
                  notes={record.notes}
                  onSaveNotes={(nextNotes) => onSaveNotes(mod.id, nextNotes)}
                />
              </div>

              <div className="elevated-surface p-4">
                <ResourceManager
                  moduleId={mod.id}
                  resources={record.resources}
                  onAddResource={(input) => onAddResource(mod.id, input)}
                  onDeleteResource={(resourceId) =>
                    onDeleteResource(mod.id, resourceId)
                  }
                />
              </div>

              <div className="elevated-surface p-4">
                <SessionLogger
                  targetType={targetType}
                  targetId={mod.id}
                  sessions={snapshot.sessions}
                  accentTone={accentTone}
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
