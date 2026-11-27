"use client";

import { useId } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { AccessibleModal } from "./AccessibleModal";

export interface ResetConfirmDialogProps {
  readonly isOpen: boolean;
  readonly overallCorePct: number;
  readonly sessionCount: number;
  readonly totalHours: number;
  readonly busy?: boolean;
  readonly onConfirm: () => Promise<void> | void;
  readonly onCancel: () => void;
}

export function ResetConfirmDialog({
  isOpen,
  overallCorePct,
  sessionCount,
  totalHours,
  busy = false,
  onConfirm,
  onCancel,
}: ResetConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();

  if (!isOpen) {
    return null;
  }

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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-danger/40 bg-danger/15 text-danger">
              <AlertTriangle className="h-5 w-5" aria-hidden={true} />
            </div>
            <div>
              <h2
                id={titleId}
                className="text-lg font-semibold text-textPrimary"
              >
                Reset All Learning Progress?
              </h2>
              <p className="mt-0.5 text-xs text-textMuted">
                This permanently clears local browser storage back to the clean
                initial state.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close reset confirmation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-borderSubtle bg-elevated text-textSecondary hover:text-textPrimary disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden={true} />
          </button>
        </div>

        <div
          id={descId}
          className="space-y-3 rounded-xl border border-danger/40 bg-danger/10 p-4 text-xs text-textSecondary"
        >
          <p className="font-semibold text-textPrimary">
            The following local records will be erased:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              All completed concepts across Theory (T01–T12) and Optional
              Bridges (B01–B04), plus notes and resource links.
            </li>
            <li>
              All verified Practical Project acceptance checks (P01–P05),
              evidence summaries, and GitHub links.
            </li>
            <li>
              All {sessionCount} logged study sessions ({totalHours} total
              hours) and your current {overallCorePct}% core progress.
            </li>
            <li>
              Weekly study target will reset to the default 4.0 hours/week.
            </li>
          </ul>
          <p className="text-textPrimary">
            Consider exporting a JSON backup before confirming if you may want
            to restore this progress later.
          </p>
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
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2 text-xs font-semibold text-canvas transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
            <span>
              {busy ? "Resetting Storage..." : "Confirm Reset Progress"}
            </span>
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
}
