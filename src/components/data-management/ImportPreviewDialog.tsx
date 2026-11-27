"use client";

import { useId } from "react";
import { AlertTriangle, ArrowRight, FileJson, X } from "lucide-react";
import type { ImportPreviewSummary } from "@/lib/domain/import-preview";
import { AccessibleModal } from "./AccessibleModal";

export interface ImportPreviewDialogProps {
  readonly isOpen: boolean;
  readonly fileName: string;
  readonly preview: ImportPreviewSummary | null;
  readonly busy?: boolean;
  readonly onConfirm: () => Promise<void> | void;
  readonly onCancel: () => void;
}

function formatSignedDelta(value: number, suffix: string): string {
  const rounded = Math.round(value * 100) / 100;
  if (rounded > 0) {
    return `+${rounded}${suffix}`;
  }
  if (rounded < 0) {
    return `${rounded}${suffix}`;
  }
  return `0${suffix}`;
}

export function ImportPreviewDialog({
  isOpen,
  fileName,
  preview,
  busy = false,
  onConfirm,
  onCancel,
}: ImportPreviewDialogProps) {
  const titleId = useId();
  const descId = useId();

  if (!isOpen || !preview) {
    return null;
  }

  const { current, incoming, impact } = preview;

  const comparisonRows = [
    {
      label: "Overall Core Progress",
      currentValue: `${current.overallCorePct}%`,
      incomingValue: `${incoming.overallCorePct}%`,
    },
    {
      label: "Core Theory Completed",
      currentValue: `${current.theoryCompletedCount} / 12`,
      incomingValue: `${incoming.theoryCompletedCount} / 12`,
    },
    {
      label: "Practical Projects Completed",
      currentValue: `${current.practicalCompletedCount} / 5`,
      incomingValue: `${incoming.practicalCompletedCount} / 5`,
    },
    {
      label: "Logged Study Hours",
      currentValue: `${current.totalHours}h (${current.sessionCount} sessions)`,
      incomingValue: `${incoming.totalHours}h (${incoming.sessionCount} sessions)`,
    },
    {
      label: "Derived XP",
      currentValue: `${current.totalXp} XP`,
      incomingValue: `${incoming.totalXp} XP`,
    },
    {
      label: "Weekly Target",
      currentValue: `${current.weeklyTargetHours}h / week`,
      incomingValue: `${incoming.weeklyTargetHours}h / week`,
    },
  ];

  return (
    <AccessibleModal
      isOpen={isOpen}
      labelledBy={titleId}
      describedBy={descId}
      busy={busy}
      onClose={onCancel}
    >
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accentTheory/40 bg-accentTheory/15 text-accentTheory">
              <FileJson className="h-5 w-5" aria-hidden={true} />
            </div>
            <div>
              <h2
                id={titleId}
                className="text-lg font-semibold text-textPrimary"
              >
                Import Backup Preview
              </h2>
              <p className="mt-0.5 text-xs text-textMuted">
                File: <span className="font-mono text-textSecondary">{fileName}</span>{" "}
                · Exported{" "}
                <span className="font-mono text-textSecondary">
                  {impact.exportedAt.slice(0, 10)}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close import preview"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-borderSubtle bg-elevated text-textSecondary hover:text-textPrimary disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden={true} />
          </button>
        </div>

        <div
          id={descId}
          className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs ${
            impact.willOverwriteExistingProgress
              ? "border-accentBridge/50 bg-accentBridge/10 text-textPrimary"
              : "border-borderStrong bg-elevated text-textSecondary"
          }`}
        >
          <AlertTriangle
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              impact.willOverwriteExistingProgress
                ? "text-accentBridge"
                : "text-accentTheory"
            }`}
            aria-hidden={true}
          />
          <div className="space-y-1">
            <p className="font-semibold text-textPrimary">
              Confirming will replace your existing local learning data.
            </p>
            <p className="text-textSecondary">
              {impact.willOverwriteExistingProgress
                ? "You currently have recorded local progress. Replacing it will overwrite all modules, projects, notes, links, and study sessions."
                : "Your current local profile has no recorded progress yet. Importing will restore the backup snapshot below."}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-borderSubtle">
          <table className="w-full text-left text-xs">
            <thead className="bg-elevated text-textMuted">
              <tr>
                <th scope="col" className="px-3.5 py-2.5 font-semibold">
                  Metric
                </th>
                <th scope="col" className="px-3.5 py-2.5 font-semibold">
                  Current Local
                </th>
                <th scope="col" className="px-3.5 py-2.5 font-semibold">
                  Backup File
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSubtle bg-canvas/60">
              {comparisonRows.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className="px-3.5 py-2.5 font-medium text-textSecondary"
                  >
                    {row.label}
                  </th>
                  <td className="px-3.5 py-2.5 font-mono text-textMuted">
                    {row.currentValue}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-textPrimary">
                    {row.incomingValue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="elevated-surface p-3 text-xs">
            <p className="text-textMuted">Deliverables Impact</p>
            <p className="mt-1 font-mono text-sm font-semibold text-textPrimary">
              {formatSignedDelta(impact.deliverablesDelta, " completed")}
            </p>
          </div>
          <div className="elevated-surface p-3 text-xs">
            <p className="text-textMuted">Study Hours Impact</p>
            <p className="mt-1 font-mono text-sm font-semibold text-textPrimary">
              {formatSignedDelta(impact.hoursDelta, " hrs")}
            </p>
          </div>
          <div className="elevated-surface p-3 text-xs">
            <p className="text-textMuted">XP Impact</p>
            <p className="mt-1 font-mono text-sm font-semibold text-textPrimary">
              {formatSignedDelta(impact.xpDelta, " XP")}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-borderSubtle pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-borderStrong bg-elevated px-4 py-2 text-xs font-semibold text-textPrimary hover:bg-canvas disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              void onConfirm();
            }}
            disabled={busy}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-accentTheory px-4 py-2 text-xs font-semibold text-canvas transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <span>
              {busy ? "Replacing Local Data..." : "Confirm Import & Replace"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
}
