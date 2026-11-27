"use client";

import { CheckSquare } from "lucide-react";
import type { AcceptanceCheckItem, ProjectId } from "@/lib/curriculum";

export interface AcceptanceChecklistProps {
  readonly projectId: ProjectId;
  readonly checks: readonly AcceptanceCheckItem[];
  readonly verifiedCheckIds: readonly string[];
  readonly onToggleCheck: (checkId: string) => Promise<unknown> | void;
}

export function AcceptanceChecklist({
  projectId,
  checks,
  verifiedCheckIds,
  onToggleCheck,
}: AcceptanceChecklistProps) {
  const verifiedSet = new Set(verifiedCheckIds);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckSquare
            className="h-4 w-4 text-accentPractical"
            aria-hidden={true}
          />
          <h3 className="text-sm font-semibold text-textPrimary">
            Acceptance Checks
          </h3>
        </div>
        <span className="font-mono text-xs text-textSecondary">
          {verifiedSet.size} / {checks.length} verified
        </span>
      </div>

      {verifiedSet.size === 0 && (
        <p className="rounded-xl border border-dashed border-borderSubtle bg-canvas/40 px-3 py-2 text-xs text-textMuted">
          Verify each acceptance criterion only after testing it in your actual
          project build.
        </p>
      )}

      <ul
        className="space-y-2"
        aria-label={`${projectId} acceptance checks`}
      >
        {checks.map((check) => {
          const checked = verifiedSet.has(check.id);
          const inputId = `check-${check.id}`;
          return (
            <li key={check.id}>
              <label
                htmlFor={inputId}
                className={`flex min-h-[42px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition-colors ${
                  checked
                    ? "border-accentPractical/45 bg-accentPractical/15 text-textPrimary"
                    : "border-borderSubtle bg-canvas/60 text-textSecondary hover:border-borderStrong hover:text-textPrimary"
                }`}
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    void onToggleCheck(check.id);
                  }}
                  className="h-4 w-4 shrink-0 rounded border-borderStrong bg-surface accent-emerald-400"
                />
                <span className={checked ? "line-through opacity-90" : ""}>
                  {check.label}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
