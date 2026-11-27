"use client";

import { useState, type FormEvent } from "react";
import { ExternalLink, Link2, Plus, Trash2 } from "lucide-react";
import type { ModuleId } from "@/lib/curriculum";
import { HttpUrlSchema, type ResourceLink } from "@/lib/models/state";
import type {
  AddResourceInput,
  MutationResult,
} from "@/state/learner-state-context";

export interface ResourceManagerProps {
  readonly moduleId: ModuleId;
  readonly resources: readonly ResourceLink[];
  readonly onAddResource: (input: AddResourceInput) => Promise<MutationResult>;
  readonly onDeleteResource: (resourceId: string) => Promise<MutationResult>;
}

export function ResourceManager({
  moduleId,
  resources,
  onAddResource,
  onDeleteResource,
}: ResourceManagerProps) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const titleInputId = `resource-title-${moduleId}`;
  const urlInputId = `resource-url-${moduleId}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedUrl = url.trim();

    if (!trimmedTitle) {
      setError("Resource title is required.");
      return;
    }
    if (trimmedTitle.length > 160) {
      setError("Resource title cannot exceed 160 characters.");
      return;
    }

    const urlCheck = HttpUrlSchema.safeParse(trimmedUrl);
    if (!urlCheck.success) {
      setError(
        urlCheck.error.issues[0]?.message ??
          "URL must start with http:// or https://"
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = await onAddResource({
      title: trimmedTitle,
      url: trimmedUrl,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setTitle("");
    setUrl("");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-accentTheory" aria-hidden={true} />
          <h3 className="text-sm font-semibold text-textPrimary">
            Learning Resources
          </h3>
        </div>
        <span className="font-mono text-xs text-textMuted">
          {resources.length} saved
        </span>
      </div>

      {resources.length === 0 ? (
        <p className="rounded-xl border border-dashed border-borderSubtle bg-canvas/40 px-3 py-2.5 text-xs text-textMuted">
          No reference links added yet. Save docs, repos, or articles for this
          module.
        </p>
      ) : (
        <ul
          className="space-y-2"
          aria-label={`${moduleId} saved resources`}
        >
          {resources.map((resource) => (
            <li
              key={resource.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-borderSubtle bg-canvas/70 px-3 py-2"
            >
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium text-accentTheory hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
                <span className="truncate">{resource.title}</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  void onDeleteResource(resource.id);
                }}
                aria-label={`Remove resource ${resource.title}`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-textMuted transition-colors hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-2.5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor={titleInputId}
              className="block text-xs font-medium text-textSecondary"
            >
              Resource Title
            </label>
            <input
              id={titleInputId}
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder="e.g., Official Python Async Docs"
              className="w-full rounded-lg border border-borderSubtle bg-canvas/80 px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={urlInputId}
              className="block text-xs font-medium text-textSecondary"
            >
              Resource URL
            </label>
            <input
              id={urlInputId}
              type="text"
              inputMode="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
              placeholder="https://docs.python.org/3/"
              className="w-full rounded-lg border border-borderSubtle bg-canvas/80 px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted"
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
          <span>{submitting ? "Adding..." : "Add Resource"}</span>
        </button>
      </form>
    </div>
  );
}
