"use client";

import { useState } from "react";
import { Check, FileText } from "lucide-react";
import type { MutationResult } from "@/state/learner-state-context";

export interface NotesEditorProps {
  readonly entityId: string;
  readonly notes: string;
  readonly onSaveNotes: (notes: string) => Promise<MutationResult>;
  readonly label?: string;
  readonly placeholder?: string;
}

export function NotesEditor({
  entityId,
  notes,
  onSaveNotes,
  label = "Module Notes",
  placeholder = "Capture key takeaways, architecture patterns, or questions to revisit.",
}: NotesEditorProps) {
  const [prevPropNotes, setPrevPropNotes] = useState(notes);
  const [draft, setDraft] = useState(notes);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (notes !== prevPropNotes) {
    setPrevPropNotes(notes);
    if (notes !== draft) {
      setDraft(notes);
      setSavedNotice(false);
    }
  }

  const textareaId = `notes-${entityId}`;
  const isDirty = draft !== notes;

  async function handleSave() {
    if (draft.length > 20_000) {
      setError("Notes cannot exceed 20,000 characters.");
      return;
    }
    setSaving(true);
    setError(null);
    const result = await onSaveNotes(draft);
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSavedNotice(true);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={textareaId}
          className="flex items-center gap-2 text-sm font-semibold text-textPrimary"
        >
          <FileText className="h-4 w-4 text-accentTheory" aria-hidden={true} />
          <span>{label}</span>
        </label>

        <span className="font-mono text-[11px] text-textMuted">
          {draft.length.toLocaleString()} / 20,000
        </span>
      </div>

      <textarea
        id={textareaId}
        rows={4}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setSavedNotice(false);
          setError(null);
        }}
        placeholder={placeholder}
        className="w-full rounded-xl border border-borderSubtle bg-canvas/80 px-3 py-2.5 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentTheory"
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-textMuted">
          {isDirty ? (
            "Unsaved changes"
          ) : savedNotice ? (
            <span className="inline-flex items-center gap-1 text-accentPractical">
              <Check className="h-3.5 w-3.5" aria-hidden={true} />
              Saved locally
            </span>
          ) : notes.trim() === "" ? (
            "No notes saved yet."
          ) : (
            "Up to date"
          )}
        </span>

        <button
          type="button"
          onClick={() => {
            void handleSave();
          }}
          disabled={saving || !isDirty}
          className="inline-flex min-h-[36px] items-center rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-semibold text-textPrimary transition-colors hover:border-accentTheory/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Notes"}
        </button>
      </div>
    </div>
  );
}
