import {
  ALL_MODULE_IDS,
  PROJECT_IDS,
  type ModuleId,
  type ProjectId,
} from "@/lib/curriculum";
import {
  DEFAULT_WEEKLY_TARGET_HOURS,
  LEARNER_STATE_SCHEMA_VERSION,
  type LearnerState,
  type ModuleProgressRecord,
  type ProjectProgressRecord,
} from "./state";

/**
 * Creates a clean, zero-progress LearnerState matching initial launch and confirmed reset state.
 */
export function createInitialLearnerState(
  now: Date = new Date()
): LearnerState {
  const moduleProgress: Partial<Record<ModuleId, ModuleProgressRecord>> = {};
  for (const moduleId of ALL_MODULE_IDS) {
    moduleProgress[moduleId] = {
      moduleId,
      completedConceptIds: [],
      notes: "",
      resources: [],
      updatedAt: null,
    };
  }

  const projectProgress: Partial<Record<ProjectId, ProjectProgressRecord>> = {};
  for (const projectId of PROJECT_IDS) {
    projectProgress[projectId] = {
      projectId,
      verifiedCheckIds: [],
      notes: "",
      evidenceSummary: "",
      githubUrl: "",
      updatedAt: null,
    };
  }

  return {
    schemaVersion: LEARNER_STATE_SCHEMA_VERSION,
    settings: {
      weeklyTargetHours: DEFAULT_WEEKLY_TARGET_HOURS,
    },
    moduleProgress: moduleProgress as Readonly<
      Record<ModuleId, ModuleProgressRecord>
    >,
    projectProgress: projectProgress as Readonly<
      Record<ProjectId, ProjectProgressRecord>
    >,
    studySessions: [],
    achievementUnlockTimestamps: {},
    lastUpdatedAt: now.toISOString(),
  };
}
