import { AWARENESS_ONLY_NOTE, OPTIONAL_BRIDGE_MODULES } from "./bridge-modules";
import {
  PRACTICAL_PROGRESSION_NOTE,
  PRACTICAL_PROJECTS,
} from "./practical-projects";
import { CORE_THEORY_MODULES } from "./theory-modules";
import type {
  BridgeModuleId,
  CoreModuleId,
  CurriculumCatalog,
  ModuleId,
  PracticalProjectDefinition,
  ProjectId,
  TheoryModuleDefinition,
} from "./types";

export * from "./types";
export { AWARENESS_ONLY_NOTE, OPTIONAL_BRIDGE_MODULES } from "./bridge-modules";
export {
  PRACTICAL_PROGRESSION_NOTE,
  PRACTICAL_PROJECTS,
} from "./practical-projects";
export { CORE_THEORY_MODULES } from "./theory-modules";

export const CORE_MODULE_IDS: readonly CoreModuleId[] = CORE_THEORY_MODULES.map(
  (m) => m.id as CoreModuleId
);

export const BRIDGE_MODULE_IDS: readonly BridgeModuleId[] =
  OPTIONAL_BRIDGE_MODULES.map((m) => m.id as BridgeModuleId);

export const ALL_MODULE_IDS: readonly ModuleId[] = [
  ...CORE_MODULE_IDS,
  ...BRIDGE_MODULE_IDS,
];

export const PROJECT_IDS: readonly ProjectId[] = PRACTICAL_PROJECTS.map(
  (p) => p.id
);

const allModules: readonly TheoryModuleDefinition[] = [
  ...CORE_THEORY_MODULES,
  ...OPTIONAL_BRIDGE_MODULES,
];

function buildModulesById(): Readonly<Record<ModuleId, TheoryModuleDefinition>> {
  const map: Partial<Record<ModuleId, TheoryModuleDefinition>> = {};
  for (const mod of allModules) {
    map[mod.id] = mod;
  }
  return map as Readonly<Record<ModuleId, TheoryModuleDefinition>>;
}

function buildProjectsById(): Readonly<
  Record<ProjectId, PracticalProjectDefinition>
> {
  const map: Partial<Record<ProjectId, PracticalProjectDefinition>> = {};
  for (const project of PRACTICAL_PROJECTS) {
    map[project.id] = project;
  }
  return map as Readonly<Record<ProjectId, PracticalProjectDefinition>>;
}

export const CURRICULUM_CATALOG: CurriculumCatalog = {
  theoryModules: CORE_THEORY_MODULES,
  bridgeModules: OPTIONAL_BRIDGE_MODULES,
  allModules,
  practicalProjects: PRACTICAL_PROJECTS,
  awarenessOnlyNote: AWARENESS_ONLY_NOTE,
  practicalProgressionNote: PRACTICAL_PROGRESSION_NOTE,
  modulesById: buildModulesById(),
  projectsById: buildProjectsById(),
};

export function getModuleDefinition(id: ModuleId): TheoryModuleDefinition {
  return CURRICULUM_CATALOG.modulesById[id];
}

export function getProjectDefinition(id: ProjectId): PracticalProjectDefinition {
  return CURRICULUM_CATALOG.projectsById[id];
}

export function isCoreModuleId(value: string): value is CoreModuleId {
  return (CORE_MODULE_IDS as readonly string[]).includes(value);
}

export function isBridgeModuleId(value: string): value is BridgeModuleId {
  return (BRIDGE_MODULE_IDS as readonly string[]).includes(value);
}

export function isModuleId(value: string): value is ModuleId {
  return isCoreModuleId(value) || isBridgeModuleId(value);
}

export function isProjectId(value: string): value is ProjectId {
  return (PROJECT_IDS as readonly string[]).includes(value);
}
