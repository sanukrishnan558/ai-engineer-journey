"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  CheckCircle2,
  Download,
  RotateCcw,
  ShieldAlert,
  Upload,
} from "lucide-react";
import {
  computeImportPreview,
  type ImportPreviewSummary,
} from "@/lib/domain/import-preview";
import {
  formatBackupFilename,
  parseBackupJson,
} from "@/lib/models/backup";
import type { LearnerState } from "@/lib/models/state";
import { useLearnerState } from "@/state/learner-state-context";
import { ImportPreviewDialog } from "./ImportPreviewDialog";
import { ResetConfirmDialog } from "./ResetConfirmDialog";

interface PendingImport {
  readonly fileName: string;
  readonly incomingState: LearnerState;
  readonly preview: ImportPreviewSummary;
}

async function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === "function") {
    return file.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () =>
      reject(reader.error ?? new Error("Failed to read file."));
    reader.readAsText(file);
  });
}

export function BackupControls() {
  const {
    catalog,
    state,
    summary,
    exportBackupJson,
    replaceState,
    resetProgress,
  } = useLearnerState();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const [importing, setImporting] = useState(false);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const totalMinutes = state.studySessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );
  const totalHours = Math.round((totalMinutes / 60) * 100) / 100;

  function handleExportJson() {
    setImportError(null);
    const jsonText = exportBackupJson();
    const filename = formatBackupFilename();

    const blob = new Blob([jsonText], { type: "application/json" });
    const objectUrl = URL.createObjectURL(blob);
    try {
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } finally {
      URL.revokeObjectURL(objectUrl);
    }

    setStatusMessage(`Exported backup file ${filename}.`);
  }

  async function processSelectedFile(file: File) {
    setImportError(null);
    setStatusMessage(null);

    try {
      const rawText = await readFileAsText(file);
      const parsed = parseBackupJson(rawText);

      if (!parsed.success) {
        setImportError(parsed.error);
        return;
      }

      const preview = computeImportPreview(
        catalog,
        state,
        parsed.state,
        parsed.exportedAt
      );

      setPendingImport({
        fileName: file.name,
        incomingState: parsed.state,
        preview,
      });
    } catch {
      setImportError(
        "Unable to read the selected file. Please verify it is a readable JSON backup."
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  }

  async function handleConfirmImport() {
    if (!pendingImport) {
      return;
    }

    setImporting(true);
    const result = await replaceState(pendingImport.incomingState);
    setImporting(false);

    if (!result.ok) {
      setImportError(result.error);
      setPendingImport(null);
      return;
    }

    const restoredFileName = pendingImport.fileName;
    setPendingImport(null);
    setImportError(null);
    setStatusMessage(
      `Imported backup "${restoredFileName}" and replaced local learning progress.`
    );
  }

  function handleCancelImport() {
    setPendingImport(null);
    setStatusMessage("Import cancelled. Existing local progress was unchanged.");
  }

  async function handleConfirmReset() {
    setResetting(true);
    const result = await resetProgress();
    setResetting(false);

    if (!result.ok) {
      setImportError(result.error);
      setResetOpen(false);
      return;
    }

    setResetOpen(false);
    setImportError(null);
    setStatusMessage(
      "All local learning progress has been reset to the clean initial state."
    );
  }

  function handleCancelReset() {
    setResetOpen(false);
    setStatusMessage("Reset cancelled. Existing local progress was preserved.");
  }

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div
          role="status"
          className="card-surface flex items-center gap-3 border-accentPractical/40 bg-accentPractical/10 p-4 text-xs font-medium text-textPrimary"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-accentPractical"
            aria-hidden={true}
          />
          <span>{statusMessage}</span>
        </div>
      )}

      {importError && (
        <div
          role="alert"
          className="card-surface flex items-start gap-3 border-danger/40 bg-danger/10 p-4 text-xs font-medium text-textPrimary"
        >
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-danger"
            aria-hidden={true}
          />
          <div className="space-y-1">
            <p className="font-semibold text-textPrimary">
              Backup Validation Failed
            </p>
            <p className="text-textSecondary">{importError}</p>
            <p className="text-textMuted">
              Your existing local progress was not modified.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="export-backup-heading"
          className="card-surface flex flex-col justify-between gap-4 p-5"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Download
                className="h-4 w-4 text-accentTheory"
                aria-hidden={true}
              />
              <h2
                id="export-backup-heading"
                className="text-base font-semibold text-textPrimary"
              >
                Export JSON Backup
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-textSecondary">
              Download a human-readable, schema-versioned (v1) JSON snapshot of
              your modules, practical projects, notes, links, study sessions,
              and settings. All data stays on your device.
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-accentTheory px-4 py-2 text-xs font-semibold text-canvas transition-opacity hover:opacity-90"
            >
              <Download className="h-4 w-4" aria-hidden={true} />
              <span>Export JSON Backup</span>
            </button>
          </div>
        </section>

        <section
          aria-labelledby="import-backup-heading"
          className="card-surface space-y-4 p-5"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Upload
                className="h-4 w-4 text-accentPractical"
                aria-hidden={true}
              />
              <h2
                id="import-backup-heading"
                className="text-base font-semibold text-textPrimary"
              >
                Import JSON Backup
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-textSecondary">
              Select a previously exported backup file. Every payload is
              schema-validated and shown in an Import Preview comparison before
              replacing local progress.
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border border-dashed p-5 text-center transition-colors ${
              isDragging
                ? "border-accentPractical bg-accentPractical/10"
                : "border-borderStrong bg-canvas/50"
            }`}
          >
            <label
              htmlFor="backup-file-input"
              className="flex cursor-pointer flex-col items-center gap-2"
            >
              <Upload
                className="h-6 w-6 text-accentPractical"
                aria-hidden={true}
              />
              <span className="text-xs font-semibold text-textPrimary">
                Choose a JSON backup file or drag &amp; drop here
              </span>
              <span className="text-[11px] text-textMuted">
                Requires AI Engineer Journey schemaVersion 1 (.json)
              </span>
            </label>
            <input
              ref={fileInputRef}
              id="backup-file-input"
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>
        </section>
      </div>

      <section
        aria-labelledby="danger-zone-heading"
        className="card-surface space-y-4 border-danger/35 p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <RotateCcw
                className="h-4 w-4 text-danger"
                aria-hidden={true}
              />
              <h2
                id="danger-zone-heading"
                className="text-base font-semibold text-textPrimary"
              >
                Reset Local Progress
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-textSecondary">
              Permanently erase all recorded concepts, practical project checks,
              notes, links, and study sessions, returning to the clean 0%
              initial state. Requires explicit confirmation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-danger/50 bg-danger/15 px-4 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-canvas"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
            <span>Reset Progress</span>
          </button>
        </div>
      </section>

      <ImportPreviewDialog
        isOpen={pendingImport !== null}
        fileName={pendingImport?.fileName ?? ""}
        preview={pendingImport?.preview ?? null}
        busy={importing}
        onConfirm={handleConfirmImport}
        onCancel={handleCancelImport}
      />

      <ResetConfirmDialog
        isOpen={resetOpen}
        overallCorePct={summary.overallCoreProgressPct}
        sessionCount={state.studySessions.length}
        totalHours={totalHours}
        busy={resetting}
        onConfirm={handleConfirmReset}
        onCancel={handleCancelReset}
      />
    </div>
  );
}
