"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  CURRICULUM_CATALOG,
  type CurriculumCatalog,
  type ModuleId,
  type ProjectId,
} from "@/lib/curriculum";
import { localToday } from "@/lib/domain/dates";
import {
  evaluateGamification,
  syncAchievementUnlockTimestamps,
  type GamificationSnapshot,
} from "@/lib/domain/gamification";
import {
  computeDashboardSummary,
  type DashboardSummary,
} from "@/lib/domain/progress";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import {
  ProjectProgressRecordSchema,
  ResourceLinkSchema,
  StudySessionSchema,
  WeeklyTargetHoursSchema,
  safeParseLearnerState,
  type LearnerState,
  type ResourceLink,
  type StudySession,
  type StudyTargetType,
} from "@/lib/models/state";
import { createDefaultProgressRepository } from "@/lib/storage/indexeddb-repository";
import type { ProgressRepository } from "@/lib/storage/repository";

export type StorageStatus = "loading" | "empty" | "ok" | "corrupted";

export interface StorageErrorInfo {
  readonly message: string;
  readonly rawBackupHint?: string;
}

export type MutationResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: string };

export interface AddResourceInput {
  readonly title: string;
  readonly url: string;
}

export interface UpdateProjectDetailsInput {
  readonly notes?: string;
  readonly evidenceSummary?: string;
  readonly githubUrl?: string;
}

export interface AddStudySessionInput {
  readonly targetType: StudyTargetType;
  readonly targetId: ModuleId | ProjectId;
  readonly date: string;
  readonly durationMinutes: number;
  readonly summaryNote?: string;
}

export interface LearnerStateContextValue {
  readonly catalog: CurriculumCatalog;
  readonly state: LearnerState;
  readonly referenceDate: string;
  readonly summary: DashboardSummary;
  readonly gamification: GamificationSnapshot;
  readonly isHydrated: boolean;
  readonly storageStatus: StorageStatus;
  readonly storageError: StorageErrorInfo | null;
  readonly persistenceError: string | null;
  readonly dismissStorageError: () => void;
  readonly clearPersistenceError: () => void;
  readonly toggleConcept: (
    moduleId: ModuleId,
    conceptId: string
  ) => Promise<MutationResult>;
  readonly updateModuleNotes: (
    moduleId: ModuleId,
    notes: string
  ) => Promise<MutationResult>;
  readonly addModuleResource: (
    moduleId: ModuleId,
    input: AddResourceInput
  ) => Promise<MutationResult>;
  readonly deleteModuleResource: (
    moduleId: ModuleId,
    resourceId: string
  ) => Promise<MutationResult>;
  readonly toggleProjectCheck: (
    projectId: ProjectId,
    checkId: string
  ) => Promise<MutationResult>;
  readonly updateProjectDetails: (
    projectId: ProjectId,
    input: UpdateProjectDetailsInput
  ) => Promise<MutationResult>;
  readonly addStudySession: (
    input: AddStudySessionInput
  ) => Promise<MutationResult>;
  readonly deleteStudySession: (sessionId: string) => Promise<MutationResult>;
  readonly updateWeeklyTargetHours: (
    weeklyTargetHours: number
  ) => Promise<MutationResult>;
  readonly replaceState: (incomingState: unknown) => Promise<MutationResult>;
  readonly resetProgress: () => Promise<MutationResult>;
  readonly exportBackupJson: () => string;
}

const LearnerStateContext = createContext<LearnerStateContextValue | null>(
  null
);

function generateId(prefix: string): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatZodIssue(
  issues: readonly { readonly path: readonly PropertyKey[]; readonly message: string }[],
  fallback: string
): string {
  const first = issues[0];
  if (!first) {
    return fallback;
  }
  return first.message;
}

export interface LearnerStateProviderProps {
  readonly children: ReactNode;
  readonly repository?: ProgressRepository;
  readonly referenceDate?: string;
}

export function LearnerStateProvider({
  children,
  repository,
  referenceDate,
}: LearnerStateProviderProps) {
  const activeRepo = useMemo(
    () => repository ?? createDefaultProgressRepository(),
    [repository]
  );

  const [state, setState] = useState<LearnerState>(() =>
    createInitialLearnerState()
  );
  const [storageStatus, setStorageStatus] = useState<StorageStatus>("loading");
  const [storageError, setStorageError] = useState<StorageErrorInfo | null>(
    null
  );
  const [persistenceError, setPersistenceError] = useState<string | null>(null);

  const stateRef = useRef<LearnerState>(state);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const result = await activeRepo.loadState();
      if (!active) {
        return;
      }

      if (result.status === "empty") {
        stateRef.current = result.state;
        setState(result.state);
        setStorageStatus("empty");
        setStorageError(null);
      } else if (result.status === "ok") {
        stateRef.current = result.state;
        setState(result.state);
        setStorageStatus("ok");
        setStorageError(null);
      } else {
        const clean = createInitialLearnerState();
        stateRef.current = clean;
        setState(clean);
        setStorageStatus("corrupted");
        setStorageError(
          result.rawBackupHint !== undefined
            ? {
                message: result.errorMessage,
                rawBackupHint: result.rawBackupHint,
              }
            : { message: result.errorMessage }
        );
      }
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, [activeRepo]);

  const commitState = useCallback(
    async (
      computeNext: (current: LearnerState) => LearnerState | null
    ): Promise<MutationResult> => {
      const nextState = computeNext(stateRef.current);
      if (!nextState) {
        return { ok: false, error: "Requested state change is invalid." };
      }

      const syncedState: LearnerState = {
        ...nextState,
        achievementUnlockTimestamps: syncAchievementUnlockTimestamps(
          CURRICULUM_CATALOG,
          nextState,
          nextState.lastUpdatedAt
        ),
      };

      const validated = safeParseLearnerState(syncedState);
      if (!validated.success) {
        return {
          ok: false,
          error: formatZodIssue(
            validated.error.issues,
            "Invalid state update."
          ),
        };
      }

      const previousState = stateRef.current;
      stateRef.current = validated.data;
      setState(validated.data);
      setPersistenceError(null);

      const writeTask = writeQueueRef.current.then(async () => {
        await activeRepo.saveState(validated.data);
      });

      writeQueueRef.current = writeTask.catch(() => undefined);

      try {
        await writeTask;
        setStorageStatus("ok");
        setStorageError(null);
        return { ok: true };
      } catch (error) {
        stateRef.current = previousState;
        setState(previousState);
        const message =
          error instanceof Error
            ? error.message
            : "Failed to persist changes to local storage.";
        setPersistenceError(message);
        return { ok: false, error: message };
      }
    },
    [activeRepo]
  );

  const toggleConcept = useCallback(
    async (moduleId: ModuleId, conceptId: string): Promise<MutationResult> => {
      const moduleDef = CURRICULUM_CATALOG.modulesById[moduleId];
      const validIds = new Set(moduleDef.concepts.map((c) => c.id));
      if (!validIds.has(conceptId)) {
        return {
          ok: false,
          error: `Concept "${conceptId}" does not belong to ${moduleId}.`,
        };
      }

      const nowIso = new Date().toISOString();
      return commitState((current) => {
        const currentRecord = current.moduleProgress[moduleId];
        const currentSet = new Set(currentRecord.completedConceptIds);
        if (currentSet.has(conceptId)) {
          currentSet.delete(conceptId);
        } else {
          currentSet.add(conceptId);
        }

        const orderedCompletedIds = moduleDef.concepts
          .map((c) => c.id)
          .filter((id) => currentSet.has(id));

        return {
          ...current,
          moduleProgress: {
            ...current.moduleProgress,
            [moduleId]: {
              ...currentRecord,
              completedConceptIds: orderedCompletedIds,
              updatedAt: nowIso,
            },
          },
          lastUpdatedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const updateModuleNotes = useCallback(
    async (moduleId: ModuleId, notes: string): Promise<MutationResult> => {
      if (notes.length > 20_000) {
        return {
          ok: false,
          error: "Module notes cannot exceed 20,000 characters.",
        };
      }

      const nowIso = new Date().toISOString();
      return commitState((current) => ({
        ...current,
        moduleProgress: {
          ...current.moduleProgress,
          [moduleId]: {
            ...current.moduleProgress[moduleId],
            notes,
            updatedAt: nowIso,
          },
        },
        lastUpdatedAt: nowIso,
      }));
    },
    [commitState]
  );

  const addModuleResource = useCallback(
    async (
      moduleId: ModuleId,
      input: AddResourceInput
    ): Promise<MutationResult> => {
      const nowIso = new Date().toISOString();
      const candidate: ResourceLink = {
        id: generateId("res"),
        title: input.title.trim(),
        url: input.url.trim(),
        createdAt: nowIso,
      };

      const parsed = ResourceLinkSchema.safeParse(candidate);
      if (!parsed.success) {
        return {
          ok: false,
          error: formatZodIssue(parsed.error.issues, "Invalid resource link."),
        };
      }

      return commitState((current) => {
        const currentRecord = current.moduleProgress[moduleId];
        return {
          ...current,
          moduleProgress: {
            ...current.moduleProgress,
            [moduleId]: {
              ...currentRecord,
              resources: [...currentRecord.resources, parsed.data],
              updatedAt: nowIso,
            },
          },
          lastUpdatedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const deleteModuleResource = useCallback(
    async (moduleId: ModuleId, resourceId: string): Promise<MutationResult> => {
      const nowIso = new Date().toISOString();
      return commitState((current) => {
        const currentRecord = current.moduleProgress[moduleId];
        return {
          ...current,
          moduleProgress: {
            ...current.moduleProgress,
            [moduleId]: {
              ...currentRecord,
              resources: currentRecord.resources.filter(
                (r) => r.id !== resourceId
              ),
              updatedAt: nowIso,
            },
          },
          lastUpdatedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const toggleProjectCheck = useCallback(
    async (projectId: ProjectId, checkId: string): Promise<MutationResult> => {
      const projectDef = CURRICULUM_CATALOG.projectsById[projectId];
      const validIds = new Set(projectDef.acceptanceChecks.map((c) => c.id));
      if (!validIds.has(checkId)) {
        return {
          ok: false,
          error: `Acceptance check "${checkId}" does not belong to ${projectId}.`,
        };
      }

      const nowIso = new Date().toISOString();
      return commitState((current) => {
        const currentRecord = current.projectProgress[projectId];
        const currentSet = new Set(currentRecord.verifiedCheckIds);
        if (currentSet.has(checkId)) {
          currentSet.delete(checkId);
        } else {
          currentSet.add(checkId);
        }

        const orderedVerifiedIds = projectDef.acceptanceChecks
          .map((c) => c.id)
          .filter((id) => currentSet.has(id));

        return {
          ...current,
          projectProgress: {
            ...current.projectProgress,
            [projectId]: {
              ...currentRecord,
              verifiedCheckIds: orderedVerifiedIds,
              updatedAt: nowIso,
            },
          },
          lastUpdatedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const updateProjectDetails = useCallback(
    async (
      projectId: ProjectId,
      input: UpdateProjectDetailsInput
    ): Promise<MutationResult> => {
      const nowIso = new Date().toISOString();
      const currentRecord = stateRef.current.projectProgress[projectId];
      const candidate = {
        ...currentRecord,
        notes: input.notes !== undefined ? input.notes : currentRecord.notes,
        evidenceSummary:
          input.evidenceSummary !== undefined
            ? input.evidenceSummary
            : currentRecord.evidenceSummary,
        githubUrl:
          input.githubUrl !== undefined
            ? input.githubUrl.trim()
            : currentRecord.githubUrl,
        updatedAt: nowIso,
      };

      const parsed = ProjectProgressRecordSchema.safeParse(candidate);
      if (!parsed.success) {
        return {
          ok: false,
          error: formatZodIssue(
            parsed.error.issues,
            "Invalid project details."
          ),
        };
      }

      return commitState((current) => ({
        ...current,
        projectProgress: {
          ...current.projectProgress,
          [projectId]: {
            ...current.projectProgress[projectId],
            notes: parsed.data.notes,
            evidenceSummary: parsed.data.evidenceSummary,
            githubUrl: parsed.data.githubUrl,
            updatedAt: nowIso,
          },
        },
        lastUpdatedAt: nowIso,
      }));
    },
    [commitState]
  );

  const addStudySession = useCallback(
    async (input: AddStudySessionInput): Promise<MutationResult> => {
      const nowIso = new Date().toISOString();
      const candidate: StudySession = {
        id: generateId("sess"),
        targetType: input.targetType,
        targetId: input.targetId,
        date: input.date,
        durationMinutes: input.durationMinutes,
        summaryNote: (input.summaryNote ?? "").trim(),
        createdAt: nowIso,
      };

      const parsed = StudySessionSchema.safeParse(candidate);
      if (!parsed.success) {
        return {
          ok: false,
          error: formatZodIssue(parsed.error.issues, "Invalid study session."),
        };
      }

      return commitState((current) => ({
        ...current,
        studySessions: [...current.studySessions, parsed.data],
        lastUpdatedAt: nowIso,
      }));
    },
    [commitState]
  );

  const deleteStudySession = useCallback(
    async (sessionId: string): Promise<MutationResult> => {
      const nowIso = new Date().toISOString();
      return commitState((current) => ({
        ...current,
        studySessions: current.studySessions.filter((s) => s.id !== sessionId),
        lastUpdatedAt: nowIso,
      }));
    },
    [commitState]
  );

  const updateWeeklyTargetHours = useCallback(
    async (weeklyTargetHours: number): Promise<MutationResult> => {
      const parsed = WeeklyTargetHoursSchema.safeParse(weeklyTargetHours);
      if (!parsed.success) {
        return {
          ok: false,
          error: formatZodIssue(
            parsed.error.issues,
            "Weekly target hours must be between 0.5 and 80."
          ),
        };
      }

      const nowIso = new Date().toISOString();
      return commitState((current) => ({
        ...current,
        settings: {
          ...current.settings,
          weeklyTargetHours: parsed.data,
        },
        lastUpdatedAt: nowIso,
      }));
    },
    [commitState]
  );

  const replaceState = useCallback(
    async (incomingState: unknown): Promise<MutationResult> => {
      const parsed = safeParseLearnerState(incomingState);
      if (!parsed.success) {
        return {
          ok: false,
          error: formatZodIssue(
            parsed.error.issues,
            "Incoming state failed schema validation."
          ),
        };
      }

      return commitState(() => parsed.data);
    },
    [commitState]
  );

  const resetProgress = useCallback(async (): Promise<MutationResult> => {
    try {
      const resetTask = writeQueueRef.current.then(() =>
        activeRepo.resetState()
      );
      writeQueueRef.current = resetTask.then(() => undefined, () => undefined);
      const clean = await resetTask;
      stateRef.current = clean;
      setState(clean);
      setStorageStatus("ok");
      setStorageError(null);
      setPersistenceError(null);
      return { ok: true };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to reset local storage.";
      setPersistenceError(message);
      return { ok: false, error: message };
    }
  }, [activeRepo]);

  const exportBackupJson = useCallback((): string => {
    return activeRepo.exportStateJson(stateRef.current);
  }, [activeRepo]);

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const clearPersistenceError = useCallback(() => {
    setPersistenceError(null);
  }, []);

  const effectiveDate = referenceDate ?? localToday();
  const summary = useMemo(
    () => computeDashboardSummary(CURRICULUM_CATALOG, state, effectiveDate),
    [state, effectiveDate]
  );
  const gamification = useMemo(
    () => evaluateGamification(CURRICULUM_CATALOG, state, effectiveDate),
    [state, effectiveDate]
  );

  const value: LearnerStateContextValue = useMemo(
    () => ({
      catalog: CURRICULUM_CATALOG,
      state,
      referenceDate: effectiveDate,
      summary,
      gamification,
      isHydrated: storageStatus !== "loading",
      storageStatus,
      storageError,
      persistenceError,
      dismissStorageError,
      clearPersistenceError,
      toggleConcept,
      updateModuleNotes,
      addModuleResource,
      deleteModuleResource,
      toggleProjectCheck,
      updateProjectDetails,
      addStudySession,
      deleteStudySession,
      updateWeeklyTargetHours,
      replaceState,
      resetProgress,
      exportBackupJson,
    }),
    [
      state,
      effectiveDate,
      summary,
      gamification,
      storageStatus,
      storageError,
      persistenceError,
      dismissStorageError,
      clearPersistenceError,
      toggleConcept,
      updateModuleNotes,
      addModuleResource,
      deleteModuleResource,
      toggleProjectCheck,
      updateProjectDetails,
      addStudySession,
      deleteStudySession,
      updateWeeklyTargetHours,
      replaceState,
      resetProgress,
      exportBackupJson,
    ]
  );

  return (
    <LearnerStateContext.Provider value={value}>
      {children}
    </LearnerStateContext.Provider>
  );
}

export function useLearnerState(): LearnerStateContextValue {
  const ctx = useContext(LearnerStateContext);
  if (!ctx) {
    throw new Error(
      "useLearnerState must be used within a LearnerStateProvider"
    );
  }
  return ctx;
}
