"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { ModuleCard } from "@/components/shared/ModuleCard";
import type { ModuleId } from "@/lib/curriculum";
import type { DeliverableStatus } from "@/lib/models/state";
import { useLearnerState } from "@/state/learner-state-context";

type StatusFilter = "All" | DeliverableStatus;

const FILTER_OPTIONS: readonly StatusFilter[] = [
  "All",
  "Not Started",
  "In Progress",
  "Completed",
];

export default function RoadmapPage() {
  const {
    state,
    summary,
    toggleConcept,
    updateModuleNotes,
    addModuleResource,
    deleteModuleResource,
    addStudySession,
    deleteStudySession,
  } = useLearnerState();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<ModuleId>>(
    () => new Set()
  );

  const totalConcepts = summary.moduleSnapshots.reduce(
    (sum, s) => sum + s.totalCount,
    0
  );
  const completedConcepts = summary.moduleSnapshots.reduce(
    (sum, s) => sum + s.completedCount,
    0
  );
  const totalTheoryMinutes = summary.moduleSnapshots.reduce(
    (sum, s) => sum + s.totalLoggedMinutes,
    0
  );
  const totalTheoryHours = (totalTheoryMinutes / 60).toFixed(1);

  const filterCounts: Record<StatusFilter, number> = {
    All: summary.moduleSnapshots.length,
    "Not Started": summary.theoryStatusCounts.notStarted,
    "In Progress": summary.theoryStatusCounts.inProgress,
    Completed: summary.theoryStatusCounts.completed,
  };

  const filteredSnapshots = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return summary.moduleSnapshots.filter((snap) => {
      if (statusFilter !== "All" && snap.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      const inId = snap.module.id.toLowerCase().includes(query);
      const inTopic = snap.module.topic.toLowerCase().includes(query);
      const inConcepts = snap.module.concepts.some((c) =>
        c.label.toLowerCase().includes(query)
      );
      const inTools = snap.module.tools.some((t) =>
        t.toLowerCase().includes(query)
      );
      return inId || inTopic || inConcepts || inTools;
    });
  }, [summary.moduleSnapshots, statusFilter, searchQuery]);

  function handleToggleExpand(moduleId: ModuleId) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accentTheory">
              <BookOpen className="h-3.5 w-3.5" aria-hidden={true} />
              <span>Track A · Core Curriculum</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-3xl">
              Core Theory Roadmap
            </h1>
            <p className="max-w-2xl text-sm text-textSecondary">
              All 12 Core Theory modules (T01–T12). Expand any module to check
              off concepts, save notes and references, and log dated study
              sessions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setExpandedIds(
                  new Set(summary.moduleSnapshots.map((s) => s.module.id))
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

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Theory Progress</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-accentTheory">
              {summary.coreTheoryProgressPct}%
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Modules Completed</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {summary.theoryStatusCounts.completed} / 12
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Concepts Checked</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {completedConcepts} / {totalConcepts}
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Theory Study Time</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {totalTheoryHours} hrs
            </dd>
          </div>
        </dl>
      </header>

      <section
        aria-label="Filter and search theory modules"
        className="card-surface flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          role="group"
          aria-label="Filter modules by status"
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
                    ? "border-accentTheory/50 bg-accentTheory/15 text-textPrimary"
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

        <div className="relative w-full lg:w-80">
          <label htmlFor="roadmap-search" className="sr-only">
            Search theory modules by ID, topic, concept, or tool
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-textMuted"
            aria-hidden={true}
          />
          <input
            id="roadmap-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search T01–T12, concepts, tools..."
            className="w-full rounded-xl border border-borderSubtle bg-canvas/80 py-2 pl-9 pr-9 text-xs text-textPrimary placeholder:text-textMuted"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-textMuted hover:text-textPrimary"
            >
              <X className="h-3.5 w-3.5" aria-hidden={true} />
            </button>
          )}
        </div>
      </section>

      {filteredSnapshots.length === 0 ? (
        <section
          aria-label="No matching modules"
          className="card-surface flex flex-col items-center gap-3 p-8 text-center"
        >
          <p className="text-sm font-semibold text-textPrimary">
            No theory modules match your current filter.
          </p>
          <p className="text-xs text-textMuted">
            Try clearing your search query or switching back to All modules.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter("All");
              setSearchQuery("");
            }}
            className="rounded-xl border border-borderStrong bg-elevated px-4 py-2 text-xs font-semibold text-textPrimary hover:border-accentTheory/50"
          >
            Reset filters
          </button>
        </section>
      ) : (
        <section aria-label="Core theory modules list" className="space-y-4">
          {filteredSnapshots.map((snapshot) => (
            <ModuleCard
              key={snapshot.module.id}
              snapshot={snapshot}
              record={state.moduleProgress[snapshot.module.id]}
              expanded={expandedIds.has(snapshot.module.id)}
              onToggleExpand={handleToggleExpand}
              onToggleConcept={toggleConcept}
              onSaveNotes={updateModuleNotes}
              onAddResource={addModuleResource}
              onDeleteResource={deleteModuleResource}
              onAddSession={addStudySession}
              onDeleteSession={deleteStudySession}
            />
          ))}
        </section>
      )}
    </div>
  );
}
