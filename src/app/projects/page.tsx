"use client";

import { useMemo, useState } from "react";
import { FolderGit2, Info, ShieldCheck } from "lucide-react";
import { ProjectJourneyCard } from "@/components/projects/ProjectJourneyCard";
import type { ProjectId } from "@/lib/curriculum";
import type { DeliverableStatus } from "@/lib/models/state";
import { useLearnerState } from "@/state/learner-state-context";

type StatusFilter = "All" | DeliverableStatus;

const FILTER_OPTIONS: readonly StatusFilter[] = [
  "All",
  "Not Started",
  "In Progress",
  "Completed",
];

export default function ProjectsPage() {
  const {
    catalog,
    state,
    summary,
    toggleProjectCheck,
    updateProjectDetails,
    addStudySession,
    deleteStudySession,
  } = useLearnerState();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<ProjectId>>(
    () => new Set()
  );

  const totalChecks = summary.projectSnapshots.reduce(
    (sum, snap) => sum + snap.totalCount,
    0
  );
  const verifiedChecks = summary.projectSnapshots.reduce(
    (sum, snap) => sum + snap.verifiedCount,
    0
  );
  const totalProjectMinutes = summary.projectSnapshots.reduce(
    (sum, snap) => sum + snap.totalLoggedMinutes,
    0
  );
  const totalProjectHours = (totalProjectMinutes / 60).toFixed(1);

  const isAllUntouched =
    verifiedChecks === 0 &&
    summary.practicalStatusCounts.inProgress === 0 &&
    totalProjectMinutes === 0;

  const filterCounts: Record<StatusFilter, number> = {
    All: summary.projectSnapshots.length,
    "Not Started": summary.practicalStatusCounts.notStarted,
    "In Progress": summary.practicalStatusCounts.inProgress,
    Completed: summary.practicalStatusCounts.completed,
  };

  const filteredSnapshots = useMemo(() => {
    if (statusFilter === "All") {
      return summary.projectSnapshots;
    }
    return summary.projectSnapshots.filter(
      (snap) => snap.status === statusFilter
    );
  }, [summary.projectSnapshots, statusFilter]);

  function handleToggleExpand(projectId: ProjectId) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accentPractical">
              <FolderGit2 className="h-3.5 w-3.5" aria-hidden={true} />
              <span>Track A · Hands-On Build Journey</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-3xl">
              Progressive Practical Projects
            </h1>
            <p className="max-w-2xl text-sm text-textSecondary">
              Five progressive builds (P01–P05). Verify each acceptance check
              independently from real tests and attach your repository link and
              evidence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setExpandedIds(
                  new Set(summary.projectSnapshots.map((s) => s.project.id))
                )
              }
              className="rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-medium text-textSecondary hover:text-textPrimary"
            >
              Expand all
            </button>
            <button
              type="button"
              onClick={() => setExpandedIds(new Set())}
              className="rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-medium text-textSecondary hover:text-textPrimary"
            >
              Collapse all
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="card-surface flex items-start gap-3 border-accentPractical/30 p-4">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-accentPractical"
              aria-hidden={true}
            />
            <div className="min-w-0 space-y-1 text-xs">
              <p className="font-semibold text-textPrimary">
                Curriculum Progression Note
              </p>
              <p className="text-textSecondary">
                {catalog.practicalProgressionNote}
              </p>
            </div>
          </div>

          <div className="card-surface flex items-start gap-3 border-borderStrong p-4">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-accentTheory"
              aria-hidden={true}
            />
            <div className="min-w-0 space-y-1 text-xs">
              <p className="font-semibold text-textPrimary">
                Independent Verification Rule
              </p>
              <p className="text-textSecondary">
                Completing Core Theory (T01–T12) or Optional Bridges (B01–B04)
                never auto-completes Practical Projects. Only verified
                acceptance checks advance P01–P05.
              </p>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Practical Progress</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-accentPractical">
              {summary.practicalProgressPct}%
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Projects Completed</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {summary.practicalStatusCounts.completed} / 5
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Checks Verified</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {verifiedChecks} / {totalChecks}
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Project Study Time</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {totalProjectHours} hrs
            </dd>
          </div>
        </dl>
      </header>

      {isAllUntouched && (
        <section
          aria-label="Practical projects clean initial state"
          className="card-surface border-dashed border-borderStrong p-4 text-xs text-textSecondary"
        >
          No practical projects started yet. Open <strong className="text-textPrimary">P01 — Backend API service</strong> to begin your incremental reference application.
        </section>
      )}

      <section
        aria-label="Filter practical projects by status"
        className="card-surface flex flex-wrap items-center justify-between gap-3 p-4"
      >
        <div
          role="group"
          aria-label="Project status filter"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(option)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-accentPractical/50 bg-accentPractical/15 text-textPrimary"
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
      </section>

      {filteredSnapshots.length === 0 ? (
        <section
          aria-label="No matching practical projects"
          className="card-surface flex flex-col items-center gap-3 p-8 text-center"
        >
          <p className="text-sm font-semibold text-textPrimary">
            No practical projects match the &ldquo;{statusFilter}&rdquo; filter.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter("All")}
            className="rounded-xl border border-borderStrong bg-elevated px-4 py-2 text-xs font-semibold text-textPrimary hover:border-accentPractical/50"
          >
            Show all projects
          </button>
        </section>
      ) : (
        <section
          aria-label="Progressive practical projects journey"
          className="space-y-4"
        >
          {filteredSnapshots.map((snapshot) => {
            const relatedModules = snapshot.project.relatedTheoryIds.map(
              (id) => catalog.modulesById[id]
            );
            return (
              <ProjectJourneyCard
                key={snapshot.project.id}
                snapshot={snapshot}
                record={state.projectProgress[snapshot.project.id]}
                relatedTheoryModules={relatedModules}
                totalSteps={catalog.practicalProjects.length}
                expanded={expandedIds.has(snapshot.project.id)}
                onToggleExpand={handleToggleExpand}
                onToggleCheck={toggleProjectCheck}
                onSaveDetails={updateProjectDetails}
                onAddSession={addStudySession}
                onDeleteSession={deleteStudySession}
              />
            );
          })}
        </section>
      )}
    </div>
  );
}
