"use client";

import { useState, type FormEvent } from "react";
import { Check, Clock } from "lucide-react";
import {
  DEFAULT_WEEKLY_TARGET_HOURS,
  MAX_WEEKLY_TARGET_HOURS,
  MIN_WEEKLY_TARGET_HOURS,
  WeeklyTargetHoursSchema,
} from "@/lib/models/state";
import type { MutationResult } from "@/state/learner-state-context";

export interface WeeklyTargetFormProps {
  readonly weeklyTargetHours: number;
  readonly onSaveWeeklyTarget: (hours: number) => Promise<MutationResult>;
}

const PRESET_HOURS = [2, DEFAULT_WEEKLY_TARGET_HOURS, 6, 8] as const;

export function WeeklyTargetForm({
  weeklyTargetHours,
  onSaveWeeklyTarget,
}: WeeklyTargetFormProps) {
  const [prevPropHours, setPrevPropHours] = useState(weeklyTargetHours);
  const [inputValue, setInputValue] = useState(String(weeklyTargetHours));
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (weeklyTargetHours !== prevPropHours) {
    setPrevPropHours(weeklyTargetHours);
    const currentParsed = Number(inputValue);
    if (currentParsed !== weeklyTargetHours) {
      setInputValue(String(weeklyTargetHours));
      setSavedNotice(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedNum = Number(inputValue);
    if (inputValue.trim() === "" || !Number.isFinite(parsedNum)) {
      setError(
        `Weekly target must be a number between ${MIN_WEEKLY_TARGET_HOURS} and ${MAX_WEEKLY_TARGET_HOURS} hours.`
      );
      return;
    }

    const validation = WeeklyTargetHoursSchema.safeParse(parsedNum);
    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ??
          `Weekly target must be between ${MIN_WEEKLY_TARGET_HOURS} and ${MAX_WEEKLY_TARGET_HOURS} hours.`
      );
      return;
    }

    setSaving(true);
    setError(null);
    const result = await onSaveWeeklyTarget(validation.data);
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSavedNotice(true);
  }

  return (
    <section
      aria-labelledby="weekly-target-settings-heading"
      className="card-surface space-y-4 p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accentTheory/30 bg-accentTheory/15 text-accentTheory">
          <Clock className="h-5 w-5" aria-hidden={true} />
        </div>
        <div className="space-y-1">
          <h2
            id="weekly-target-settings-heading"
            className="text-base font-semibold text-textPrimary"
          >
            Weekly Learning Target
          </h2>
          <p className="text-xs text-textSecondary">
            Configure your weekly study goal ({MIN_WEEKLY_TARGET_HOURS}–
            {MAX_WEEKLY_TARGET_HOURS} hours/week, default{" "}
            {DEFAULT_WEEKLY_TARGET_HOURS.toFixed(1)}h). Changes sync immediately
            with your Learning Dashboard.
          </p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full space-y-1.5 sm:max-w-xs">
            <label
              htmlFor="weekly-target-hours-input"
              className="block text-xs font-medium text-textSecondary"
            >
              Weekly Target (hours)
            </label>
            <input
              id="weekly-target-hours-input"
              type="number"
              inputMode="decimal"
              min={MIN_WEEKLY_TARGET_HOURS}
              max={MAX_WEEKLY_TARGET_HOURS}
              step={0.5}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setSavedNotice(false);
                setError(null);
              }}
              className="w-full rounded-xl border border-borderSubtle bg-canvas/80 px-3 py-2.5 font-mono text-sm text-textPrimary"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-accentTheory px-4 py-2 text-xs font-semibold text-canvas transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Weekly Target"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-textMuted">Quick presets:</span>
          {PRESET_HOURS.map((hours) => (
            <button
              key={hours}
              type="button"
              onClick={() => {
                setInputValue(String(hours));
                setSavedNotice(false);
                setError(null);
              }}
              className="rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1 font-mono text-xs text-textSecondary hover:border-borderStrong hover:text-textPrimary"
            >
              {hours}h{hours === DEFAULT_WEEKLY_TARGET_HOURS ? " (Default)" : ""}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-danger">
            {error}
          </p>
        )}

        {savedNotice && !error && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accentPractical"
          >
            <Check className="h-3.5 w-3.5" aria-hidden={true} />
            <span>
              Weekly target updated to {weeklyTargetHours.toFixed(1)} hours/week.
            </span>
          </p>
        )}
      </form>
    </section>
  );
}
