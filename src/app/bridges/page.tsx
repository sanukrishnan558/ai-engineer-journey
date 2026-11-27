"use client";

import { useMemo, useState } from "react";
import { Compass, Info, Search, ShieldCheck, X } from "lucide-react";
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

export default function BridgesPage() {
  const {
    catalog,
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

  const totalConcepts = summary.bridgeSnapshots.reduce(
    (sum, s) => sum + s.totalCount,
    0
  );
  const completedConcepts = summary.bridgeSnapshots.reduce(
    (sum, s) => sum + s.completedCount,
    0
  );
  const totalBridgeMinutes = summary.bridgeSnapshots.reduce(
    (sum, s) => sum + s.totalLoggedMinutes,
    0
  );
  const totalBridgeHours = (totalBridgeMinutes / 60).toFixed(1);

  const isAllUntouched =
    completedConcepts === 0 &&
    summary.bridgeStatusCounts.inProgress === 0 &&
    totalBridgeMinutes === 0;

  const filterCounts: Record<StatusFilter, number> = {
    All: summary.bridgeSnapshots.length,
    "Not Started": summary.bridgeStatusCounts.notStarted,
    "In Progress": summary.bridgeStatusCounts.inProgress,
    Completed: summary.bridgeStatusCounts.completed,
  };

  const filteredSnapshots = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return summary.bridgeSnapshots.filter((snap) => {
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
  }, [summary.bridgeSnapshots, statusFilter, searchQuery]);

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
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accentBridge">
              <Compass className="h-3.5 w-3.5" aria-hidden={true} />
              <span>Optional Prerequisite Bridges · B01–B04</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-3xl">
              Optional Prerequisite Bridges
            </h1>
            <p className="max-w-2xl text-sm text-textSecondary">
              Targeted foundational refreshers (B01–B04) for learners brushing up
              on Python, Git/APIs, SQL, or async testing. Completely optional
              and never blocks core Track A modules or projects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setExpandedIds(
                  new Set(summary.bridgeSnapshots.map((s) => s.module.id))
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
          <div className="card-surface flex items-start gap-3 border-accentBridge/30 p-4">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-accentBridge"
              aria-hidden={true}
            />
            <div className="min-w-0 space-y-1 text-xs">
              <p className="font-semibold text-textPrimary">Awareness only</p>
              <p className="text-textSecondary">{catalog.awarenessOnlyNote}</p>
            </div>
          </div>

          <div className="card-surface flex items-start gap-3 border-borderStrong p-4">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-accentTheory"
              aria-hidden={true}
            />
            <div className="min-w-0 space-y-1 text-xs">
              <p className="font-semibold text-textPrimary">
                Isolated from Core Metrics
              </p>
              <p className="text-textSecondary">
                Completing B01–B04 updates your Bridges progress only and never
                inflates Core Theory (T01–T12), Practical Projects (P01–P05), or
                Overall Core Progress (1/17).
              </p>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Bridges Progress</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-accentBridge">
              {summary.bridgesProgressPct}%
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Bridges Completed</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {summary.bridgeStatusCounts.completed} / 4
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Concepts Checked</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {completedConcepts} / {totalConcepts}
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Bridge Study Time</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {totalBridgeHours} hrs
            </dd>
          </div>
        </dl>
      </header>

      {isAllUntouched && (
        <section
          aria-label="Optional bridges initial guidance"
          className="card-surface border-dashed border-borderStrong p-4 text-xs text-textSecondary"
        >
          No optional bridges started yet. You can skip directly to Core Theory
          (T01–T12) anytime, or expand any refresher below when needed.
        </section>
      )}

      <section
        aria-label="Filter and search optional bridge modules"
        className="card-surface flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          role="group"
          aria-label="Filter bridges by status"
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
                    ? "border-accentBridge/50 bg-accentBridge/15 text-textPrimary"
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
          <label htmlFor="bridges-search" className="sr-only">
            Search optional bridges by ID, topic, concept, or tool
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-textMuted"
            aria-hidden={true}
          />
          <input
            id="bridges-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search B01–B04, concepts, tools..."
            className="w-full rounded-xl border border-borderSubtle bg-canvas/80 py-2 pl-9 pr-9 text-xs text-textPrimary placeholder:text-textMuted"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear bridge search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-textMuted hover:text-textPrimary"
            >
              <X className="h-3.5 w-3.5" aria-hidden={true} />
            </button>
          )}
        </div>
      </section>

      {filteredSnapshots.length === 0 ? (
        <section
          aria-label="No matching optional bridges"
          className="card-surface flex flex-col items-center gap-3 p-8 text-center"
        >
          <p className="text-sm font-semibold text-textPrimary">
            No optional bridges match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter("All");
              setSearchQuery("");
            }}
            className="rounded-xl border border-borderStrong bg-elevated px-4 py-2 text-xs font-semibold text-textPrimary hover:border-accentBridge/50"
          >
            Reset filters
          </button>
        </section>
      ) : (
        <section
          aria-label="Optional prerequisite bridge modules list"
          className="space-y-4"
        >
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
