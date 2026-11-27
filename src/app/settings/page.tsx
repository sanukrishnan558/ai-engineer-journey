"use client";

import { Settings } from "lucide-react";
import { BackupControls } from "@/components/data-management/BackupControls";
import { WeeklyTargetForm } from "@/components/data-management/WeeklyTargetForm";
import { useLearnerState } from "@/state/learner-state-context";

export default function SettingsPage() {
  const { state, summary, updateWeeklyTargetHours } = useLearnerState();

  const totalMinutes = state.studySessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );
  const totalHours = (totalMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accentTheory">
            <Settings className="h-3.5 w-3.5" aria-hidden={true} />
            <span>Local-First Data Ownership</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-3xl">
            Data &amp; Settings
          </h1>
          <p className="max-w-2xl text-sm text-textSecondary">
            Manage your weekly learning pace, export complete JSON backups,
            preview and restore backups safely, or reset your local profile.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Overall Core Progress</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-accentTheory">
              {summary.overallCoreProgressPct}%
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Core Completed</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {summary.coreStatusCounts.completed} / 17
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Total Study Hours</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {totalHours} hrs
            </dd>
          </div>
          <div className="card-surface p-3.5">
            <dt className="text-xs text-textMuted">Sessions Logged</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-textPrimary">
              {state.studySessions.length}
            </dd>
          </div>
        </dl>
      </header>

      <WeeklyTargetForm
        weeklyTargetHours={state.settings.weeklyTargetHours}
        onSaveWeeklyTarget={updateWeeklyTargetHours}
      />

      <BackupControls />
    </div>
  );
}
