"use client";

import { useState, type FormEvent } from "react";
import { Check, ExternalLink, FileCheck2, GitBranch } from "lucide-react";
import type { ProjectId } from "@/lib/curriculum";
import { HttpUrlSchema } from "@/lib/models/state";
import type {
  MutationResult,
  UpdateProjectDetailsInput,
} from "@/state/learner-state-context";

export interface EvidenceFormProps {
  readonly projectId: ProjectId;
  readonly notes: string;
  readonly evidenceSummary: string;
  readonly githubUrl: string;
  readonly onSaveDetails: (
    input: UpdateProjectDetailsInput
  ) => Promise<MutationResult>;
}

export function EvidenceForm({
  projectId,
  notes,
  evidenceSummary,
  githubUrl,
  onSaveDetails,
}: EvidenceFormProps) {
  const [prevProps, setPrevProps] = useState({
    notes,
    evidenceSummary,
    githubUrl,
  });

  const [draftNotes, setDraftNotes] = useState(notes);
  const [draftEvidence, setDraftEvidence] = useState(evidenceSummary);
  const [draftGithubUrl, setDraftGithubUrl] = useState(githubUrl);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (
    notes !== prevProps.notes ||
    evidenceSummary !== prevProps.evidenceSummary ||
    githubUrl !== prevProps.githubUrl
  ) {
    setPrevProps({ notes, evidenceSummary, githubUrl });
    if (notes !== draftNotes) {
      setDraftNotes(notes);
      setSavedNotice(false);
    }
    if (evidenceSummary !== draftEvidence) {
      setDraftEvidence(evidenceSummary);
      setSavedNotice(false);
    }
    if (githubUrl !== draftGithubUrl) {
      setDraftGithubUrl(githubUrl);
      setSavedNotice(false);
    }
  }

  const githubInputId = `project-github-${projectId}`;
  const evidenceInputId = `project-evidence-${projectId}`;
  const notesInputId = `project-notes-${projectId}`;

  const isDirty =
    draftNotes !== notes ||
    draftEvidence !== evidenceSummary ||
    draftGithubUrl.trim() !== githubUrl;

  const hasSavedGithubUrl =
    githubUrl.trim() !== "" && HttpUrlSchema.safeParse(githubUrl).success;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUrl = draftGithubUrl.trim();
    if (trimmedUrl !== "") {
      const urlCheck = HttpUrlSchema.safeParse(trimmedUrl);
      if (!urlCheck.success) {
        setError(
          urlCheck.error.issues[0]?.message ??
            "GitHub URL must start with http:// or https://"
        );
        return;
      }
    }

    if (draftEvidence.length > 10_000) {
      setError("Evidence summary cannot exceed 10,000 characters.");
      return;
    }

    if (draftNotes.length > 20_000) {
      setError("Project notes cannot exceed 20,000 characters.");
      return;
    }

    setSaving(true);
    setError(null);
    const result = await onSaveDetails({
      githubUrl: trimmedUrl,
      evidenceSummary: draftEvidence,
      notes: draftNotes,
    });
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setDraftGithubUrl(trimmedUrl);
    setSavedNotice(true);
  }

  return (
    <form
      noValidate
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-4"
    >
      <div className="flex items-center gap-2">
        <FileCheck2
          className="h-4 w-4 text-accentPractical"
          aria-hidden={true}
        />
        <h3 className="text-sm font-semibold text-textPrimary">
          Verification Evidence &amp; Repository
        </h3>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={githubInputId}
            className="flex items-center gap-1.5 text-xs font-medium text-textSecondary"
          >
            <GitBranch className="h-3.5 w-3.5 text-textMuted" aria-hidden={true} />
            <span>GitHub / Repository URL</span>
          </label>
          {hasSavedGithubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-accentPractical hover:underline"
            >
              <span>Open repository</span>
              <ExternalLink className="h-3 w-3" aria-hidden={true} />
            </a>
          )}
        </div>

        <input
          id={githubInputId}
          type="text"
          inputMode="url"
          value={draftGithubUrl}
          onChange={(e) => {
            setDraftGithubUrl(e.target.value);
            setSavedNotice(false);
            setError(null);
          }}
          placeholder="https://github.com/username/project-repo"
          className="w-full rounded-xl border border-borderSubtle bg-canvas/80 px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={evidenceInputId}
            className="text-xs font-medium text-textSecondary"
          >
            Verification Evidence Summary
          </label>
          <span className="font-mono text-[11px] text-textMuted">
            {draftEvidence.length.toLocaleString()} / 10,000
          </span>
        </div>

        <textarea
          id={evidenceInputId}
          rows={3}
          value={draftEvidence}
          onChange={(e) => {
            setDraftEvidence(e.target.value);
            setSavedNotice(false);
            setError(null);
          }}
          placeholder="Summarize pytest results, API responses, evaluation metrics, or rollback test evidence."
          className="w-full rounded-xl border border-borderSubtle bg-canvas/80 px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={notesInputId}
            className="text-xs font-medium text-textSecondary"
          >
            Project Notes
          </label>
          <span className="font-mono text-[11px] text-textMuted">
            {draftNotes.length.toLocaleString()} / 20,000
          </span>
        </div>

        <textarea
          id={notesInputId}
          rows={3}
          value={draftNotes}
          onChange={(e) => {
            setDraftNotes(e.target.value);
            setSavedNotice(false);
            setError(null);
          }}
          placeholder="Capture design decisions, schema tradeoffs, or remaining edge cases."
          className="w-full rounded-xl border border-borderSubtle bg-canvas/80 px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted"
        />
      </div>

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
          ) : notes.trim() === "" &&
            evidenceSummary.trim() === "" &&
            githubUrl.trim() === "" ? (
            "No evidence or repository recorded yet."
          ) : (
            "Up to date"
          )}
        </span>

        <button
          type="submit"
          disabled={saving || !isDirty}
          className="inline-flex min-h-[36px] items-center rounded-lg border border-borderStrong bg-elevated px-3.5 py-1.5 text-xs font-semibold text-textPrimary transition-colors hover:border-accentPractical/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Project Details"}
        </button>
      </div>
    </form>
  );
}
