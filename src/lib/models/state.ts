import { z } from "zod";
import {
  ALL_MODULE_IDS,
  CURRICULUM_CATALOG,
  PROJECT_IDS,
  isBridgeModuleId,
  isCoreModuleId,
  isModuleId,
  isProjectId,
  type ModuleId,
  type ProjectId,
} from "@/lib/curriculum";
import { isValidLocalDate, localToday } from "@/lib/domain/dates";

export const LEARNER_STATE_SCHEMA_VERSION = 1 as const;
export const DEFAULT_WEEKLY_TARGET_HOURS = 4;
export const MIN_WEEKLY_TARGET_HOURS = 0.5;
export const MAX_WEEKLY_TARGET_HOURS = 80;

export const ACHIEVEMENT_IDS = [
  "first-spark",
  "deep-work-starter",
  "weekly-target-met",
  "module-master",
  "halfway-theorist",
  "theory-graduate",
  "first-build-shipped",
  "llm-craftsman",
  "agentic-architect",
  "ai-engineer-capstone",
  "bridge-builder",
  "full-journey-complete",
] as const;

export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export type StudyTargetType = "theory" | "project" | "bridge";

export type DeliverableStatus = "Not Started" | "In Progress" | "Completed";

export interface ResourceLink {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly createdAt: string;
}

export interface ModuleProgressRecord {
  readonly moduleId: ModuleId;
  readonly completedConceptIds: readonly string[];
  readonly notes: string;
  readonly resources: readonly ResourceLink[];
  readonly updatedAt: string | null;
}

export interface ProjectProgressRecord {
  readonly projectId: ProjectId;
  readonly verifiedCheckIds: readonly string[];
  readonly notes: string;
  readonly evidenceSummary: string;
  readonly githubUrl: string;
  readonly updatedAt: string | null;
}

export interface StudySession {
  readonly id: string;
  readonly targetType: StudyTargetType;
  readonly targetId: ModuleId | ProjectId;
  readonly date: string;
  readonly durationMinutes: number;
  readonly summaryNote: string;
  readonly createdAt: string;
}

export interface LearnerSettings {
  readonly weeklyTargetHours: number;
}

export interface LearnerState {
  readonly schemaVersion: typeof LEARNER_STATE_SCHEMA_VERSION;
  readonly settings: LearnerSettings;
  readonly moduleProgress: Readonly<Record<ModuleId, ModuleProgressRecord>>;
  readonly projectProgress: Readonly<Record<ProjectId, ProjectProgressRecord>>;
  readonly studySessions: readonly StudySession[];
  readonly achievementUnlockTimestamps: Readonly<
    Partial<Record<AchievementId, string>>
  >;
  readonly lastUpdatedAt: string;
}

export const HttpUrlSchema = z
  .url({
    protocol: /^https?$/,
    message: "URL must start with http:// or https://",
  })
  .refine((val) => val.trim() === val, {
    message: "URL must not have leading or trailing whitespace",
  });

export const WeeklyTargetHoursSchema = z
  .number()
  .finite()
  .min(
    MIN_WEEKLY_TARGET_HOURS,
    `Weekly target must be at least ${MIN_WEEKLY_TARGET_HOURS} hours`
  )
  .max(
    MAX_WEEKLY_TARGET_HOURS,
    `Weekly target cannot exceed ${MAX_WEEKLY_TARGET_HOURS} hours`
  );

export const LearnerSettingsSchema = z.strictObject({
  weeklyTargetHours: WeeklyTargetHoursSchema,
});

export const ResourceLinkSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Title is required").max(160),
  url: HttpUrlSchema,
  createdAt: z.iso.datetime(),
});

export const ModuleIdSchema = z
  .string()
  .refine((val): val is ModuleId => isModuleId(val), {
    message: "Unknown curriculum module ID",
  });

export const ProjectIdSchema = z
  .string()
  .refine((val): val is ProjectId => isProjectId(val), {
    message: "Unknown practical project ID",
  });

export const AchievementIdSchema = z.enum(ACHIEVEMENT_IDS);

export const ModuleProgressRecordSchema = z
  .strictObject({
    moduleId: ModuleIdSchema,
    completedConceptIds: z.array(z.string().min(1)),
    notes: z.string().max(20_000),
    resources: z.array(ResourceLinkSchema),
    updatedAt: z.iso.datetime().nullable(),
  })
  .superRefine((record, ctx) => {
    const modDef = CURRICULUM_CATALOG.modulesById[record.moduleId];
    const validConceptIds = new Set(modDef.concepts.map((c) => c.id));
    const seen = new Set<string>();

    record.completedConceptIds.forEach((conceptId, index) => {
      if (!validConceptIds.has(conceptId)) {
        ctx.addIssue({
          code: "custom",
          path: ["completedConceptIds", index],
          message: `Concept ID "${conceptId}" does not belong to module ${record.moduleId}`,
        });
      }
      if (seen.has(conceptId)) {
        ctx.addIssue({
          code: "custom",
          path: ["completedConceptIds", index],
          message: `Duplicate concept ID "${conceptId}" in module ${record.moduleId}`,
        });
      }
      seen.add(conceptId);
    });
  });

export const ProjectProgressRecordSchema = z
  .strictObject({
    projectId: ProjectIdSchema,
    verifiedCheckIds: z.array(z.string().min(1)),
    notes: z.string().max(20_000),
    evidenceSummary: z.string().max(10_000),
    githubUrl: z.union([z.literal(""), HttpUrlSchema]),
    updatedAt: z.iso.datetime().nullable(),
  })
  .superRefine((record, ctx) => {
    const projectDef = CURRICULUM_CATALOG.projectsById[record.projectId];
    const validCheckIds = new Set(projectDef.acceptanceChecks.map((c) => c.id));
    const seen = new Set<string>();

    record.verifiedCheckIds.forEach((checkId, index) => {
      if (!validCheckIds.has(checkId)) {
        ctx.addIssue({
          code: "custom",
          path: ["verifiedCheckIds", index],
          message: `Acceptance check ID "${checkId}" does not belong to project ${record.projectId}`,
        });
      }
      if (seen.has(checkId)) {
        ctx.addIssue({
          code: "custom",
          path: ["verifiedCheckIds", index],
          message: `Duplicate acceptance check ID "${checkId}" in project ${record.projectId}`,
        });
      }
      seen.add(checkId);
    });
  });

export const LocalDateStringSchema = z
  .string()
  .refine((val) => isValidLocalDate(val), {
    message: "Date must be a valid YYYY-MM-DD local calendar date",
  });

export const StudySessionSchema = z
  .strictObject({
    id: z.string().min(1),
    targetType: z.enum(["theory", "project", "bridge"]),
    targetId: z.string().refine((val): val is ModuleId | ProjectId => {
      return isModuleId(val) || isProjectId(val);
    }, "Unknown study target ID"),
    date: LocalDateStringSchema,
    durationMinutes: z
      .number()
      .int("Duration must be a whole number of minutes")
      .min(1, "Duration must be at least 1 minute")
      .max(1440, "Duration cannot exceed 1440 minutes (24 hours)"),
    summaryNote: z.string().max(1000),
    createdAt: z.iso.datetime(),
  })
  .superRefine((session, ctx) => {
    const validCategory =
      (session.targetType === "theory" && isCoreModuleId(session.targetId)) ||
      (session.targetType === "bridge" && isBridgeModuleId(session.targetId)) ||
      (session.targetType === "project" && isProjectId(session.targetId));

    if (!validCategory) {
      ctx.addIssue({
        code: "custom",
        path: ["targetId"],
        message: `Target "${session.targetId}" does not match targetType "${session.targetType}"`,
      });
    }

    if (session.date > localToday()) {
      ctx.addIssue({
        code: "custom",
        path: ["date"],
        message: "Study session date cannot be in the future",
      });
    }
  });

function validateCurriculumCompleteness(
  body: {
    moduleProgress: Record<string, ModuleProgressRecord>;
    projectProgress: Record<string, ProjectProgressRecord>;
  },
  ctx: z.RefinementCtx
): void {
  for (const moduleId of ALL_MODULE_IDS) {
    const rec = body.moduleProgress[moduleId];
    if (!rec) {
      ctx.addIssue({
        code: "custom",
        path: ["moduleProgress", moduleId],
        message: `Missing module progress record for ${moduleId}`,
      });
    } else if (rec.moduleId !== moduleId) {
      ctx.addIssue({
        code: "custom",
        path: ["moduleProgress", moduleId, "moduleId"],
        message: `Module record key "${moduleId}" does not match moduleId "${rec.moduleId}"`,
      });
    }
  }

  for (const projectId of PROJECT_IDS) {
    const rec = body.projectProgress[projectId];
    if (!rec) {
      ctx.addIssue({
        code: "custom",
        path: ["projectProgress", projectId],
        message: `Missing project progress record for ${projectId}`,
      });
    } else if (rec.projectId !== projectId) {
      ctx.addIssue({
        code: "custom",
        path: ["projectProgress", projectId, "projectId"],
        message: `Project record key "${projectId}" does not match projectId "${rec.projectId}"`,
      });
    }
  }
}

export const LearnerStateBodySchema = z
  .strictObject({
    settings: LearnerSettingsSchema,
    moduleProgress: z.record(ModuleIdSchema, ModuleProgressRecordSchema),
    projectProgress: z.record(ProjectIdSchema, ProjectProgressRecordSchema),
    studySessions: z.array(StudySessionSchema),
    achievementUnlockTimestamps: z.partialRecord(
      AchievementIdSchema,
      z.iso.datetime()
    ),
    lastUpdatedAt: z.iso.datetime(),
  })
  .superRefine(validateCurriculumCompleteness);

export const LearnerStateSchema = z
  .strictObject({
    schemaVersion: z.literal(LEARNER_STATE_SCHEMA_VERSION),
    ...LearnerStateBodySchema.shape,
  })
  .superRefine(validateCurriculumCompleteness);

export type SafeParseLearnerStateResult =
  | { readonly success: true; readonly data: LearnerState }
  | { readonly success: false; readonly error: z.ZodError };

export function safeParseLearnerState(
  input: unknown
): SafeParseLearnerStateResult {
  const result = LearnerStateSchema.safeParse(input);
  if (!result.success) {
    return { success: false, error: result.error };
  }
  return { success: true, data: result.data as LearnerState };
}

export function parseLearnerState(input: unknown): LearnerState {
  return LearnerStateSchema.parse(input) as LearnerState;
}
