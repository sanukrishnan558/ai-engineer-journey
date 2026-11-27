"use client";

import { CheckSquare } from "lucide-react";
import type { ConceptItem, ModuleId } from "@/lib/curriculum";

export interface ConceptChecklistProps {
  readonly moduleId: ModuleId;
  readonly concepts: readonly ConceptItem[];
  readonly completedConceptIds: readonly string[];
  readonly onToggleConcept: (conceptId: string) => Promise<unknown> | void;
  readonly accentTone?: "theory" | "bridge";
}

export function ConceptChecklist({
  moduleId,
  concepts,
  completedConceptIds,
  onToggleConcept,
  accentTone = "theory",
}: ConceptChecklistProps) {
  const completedSet = new Set(completedConceptIds);
  const accentColorClass =
    accentTone === "bridge" ? "text-accentBridge" : "text-accentTheory";
  const checkboxAccentClass =
    accentTone === "bridge" ? "accent-amber-400" : "accent-sky-400";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckSquare
            className={`h-4 w-4 ${accentColorClass}`}
            aria-hidden={true}
          />
          <h3 className="text-sm font-semibold text-textPrimary">Concepts</h3>
        </div>
        <span className="font-mono text-xs text-textSecondary">
          {completedSet.size} / {concepts.length} checked
        </span>
      </div>

      <ul className="space-y-1.5" aria-label={`${moduleId} concepts checklist`}>
        {concepts.map((concept) => {
          const checked = completedSet.has(concept.id);
          const inputId = `concept-${concept.id}`;
          return (
            <li key={concept.id}>
              <label
                htmlFor={inputId}
                className={`flex min-h-[40px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition-colors ${
                  checked
                    ? "border-accentPractical/35 bg-accentPractical/10 text-textPrimary"
                    : "border-borderSubtle bg-canvas/60 text-textSecondary hover:border-borderStrong hover:text-textPrimary"
                }`}
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    void onToggleConcept(concept.id);
                  }}
                  className={`h-4 w-4 shrink-0 rounded border-borderStrong bg-surface ${checkboxAccentClass}`}
                />
                <span className={checked ? "line-through opacity-85" : ""}>
                  {concept.label}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
