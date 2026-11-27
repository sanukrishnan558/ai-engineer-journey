"use client";

import { useState, type FormEvent } from "react";
import { Clock, Plus, Trash2 } from "lucide-react";
import type { ModuleId, ProjectId } from "@/lib/curriculum";
import { isValidLocalDate, localToday } from "@/lib/domain/dates";
import type { StudySession, StudyTargetType } from "@/lib/models/state";
import type {
  AddStudySessionInput,
  MutationResult,
} from "@/state/learner-state-context";

export interface SessionLoggerProps {
  readonly targetType: StudyTargetType;
  readonly targetId: ModuleId | ProjectId;
  readonly sessions: readonly StudySession[];
  readonly onAddSession: (input: AddStudySessionInput) => Promise<MutationResult>;
  readonly onDeleteSession: (sessionId: string) => Promise<MutationResult>;
  readonly accentTone?: "theory" | "practical" | "bridge";
}

function formatHoursFromMinutes(minutes: number): string {
  return (minutes / 60).toFixed(2).replace(/\.00$/, ".0");
}

export function SessionLogger({
  targetType,
  targetId,
  sessions,
  onAddSession,
  onDeleteSession,
  accentTone = "theory",
}: SessionLoggerProps) {
  const today = localToday();
  const [date, setDate] = useState(today);
  const [durationInput, setDurationInput] = useState("45");
  const [summaryNote, setSummaryNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const dateInputId = `session-date-${targetId}`;
  const durationInputId = `session-duration-${targetId}`;
  const noteInputId = `session-note-${targetId}`;

  const totalMinutes = sessions.reduce(
    (sum, session) => sum + session.durationMinutes,
    0
  );

  const sortedSessions = [...sessions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });

  const accentIconClass =
    accentTone === "practical"
      ? "text-accentPractical"
      : accentTone === "bridge"
        ? "text-accentBridge"
        : "text-accentTheory";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isValidLocalDate(date)) {
      setError("Please enter a valid calendar date (YYYY-MM-DD).");
      return;
    }

    if (date > localToday()) {
      setError("Study session date cannot be in the future.");
      return;
    }

    const parsedMinutes = Number(durationInput);
    if (
      durationInput.trim() === "" ||
      !Number.isFinite(parsedMinutes) ||
      !Number.isInteger(parsedMinutes) ||
      parsedMinutes < 1 ||
      parsedMinutes > 1440
    ) {
      setError(
        "Duration must be a whole number between 1 and 1440 minutes."
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = await onAddSession({
      targetType,
      targetId,
      date,
      durationMinutes: parsedMinutes,
      summaryNote: summaryNote.trim(),
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSummaryNote("");
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className={`h-4 w-4 ${accentIconClass}`} aria-hidden={true} />
          <h3 className="text-sm font-semibold text-textPrimary">
            Study Sessions
          </h3>
        </div>
        <span className="font-mono text-xs text-textSecondary">
          {totalMinutes} min ({formatHoursFromMinutes(totalMinutes)} hrs)
        </span>
      </div>

      <form noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-2.5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="space-y-1">
            <label
              htmlFor={dateInputId}
              className="block text-xs font-medium text-textSecondary"
            >
              Date
            </label>
            <input
              id={dateInputId}
              type="date"
              max={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-borderSubtle bg-canvas/80 px-2.5 py-2 text-xs text-textPrimary"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={durationInputId}
              className="block text-xs font-medium text-textSecondary"
            >
              Minutes
            </label>
            <input
              id={durationInputId}
              type="number"
              inputMode="numeric"
              min={1}
              max={1440}
              step={1}
              value={durationInput}
              onChange={(e) => {
                setDurationInput(e.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-borderSubtle bg-canvas/80 px-2.5 py-2 font-mono text-xs text-textPrimary"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={noteInputId}
              className="block text-xs font-medium text-textSecondary"
            >
              Reflection Note (optional)
            </label>
            <input
              id={noteInputId}
              type="text"
              maxLength={1000}
              value={summaryNote}
              onChange={(e) => {
                setSummaryNote(e.target.value);
                setError(null);
              }}
              placeholder="What did you practice?"
              className="w-full rounded-lg border border-borderSubtle bg-canvas/80 px-2.5 py-2 text-xs text-textPrimary placeholder:text-textMuted"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-semibold text-textPrimary transition-colors hover:border-accentTheory/50 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden={true} />
          <span>{submitting ? "Logging..." : "Log Study Session"}</span>
        </button>
      </form>

      {sortedSessions.length === 0 ? (
        <p className="rounded-xl border border-dashed border-borderSubtle bg-canvas/40 px-3 py-2.5 text-xs text-textMuted">
          No study sessions logged yet for {targetId}.
        </p>
      ) : (
        <ul
          className="space-y-1.5"
          aria-label={`${targetId} logged study sessions`}
        >
          {sortedSessions.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-borderSubtle bg-canvas/70 px-3 py-2 text-xs"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-textPrimary">
                    {session.date}
                  </span>
                  <span className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-accentTheory">
                    {session.durationMinutes} min
                  </span>
                </div>
                {session.summaryNote && (
                  <p className="truncate text-textMuted">
                    {session.summaryNote}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  void onDeleteSession(session.id);
                }}
                aria-label={`Delete study session from ${session.date} (${session.durationMinutes} minutes)`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-textMuted transition-colors hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
