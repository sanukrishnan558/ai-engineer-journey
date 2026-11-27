export type CoreModuleId =
  | "T01"
  | "T02"
  | "T03"
  | "T04"
  | "T05"
  | "T06"
  | "T07"
  | "T08"
  | "T09"
  | "T10"
  | "T11"
  | "T12";

export type BridgeModuleId = "B01" | "B02" | "B03" | "B04";

export type ModuleId = CoreModuleId | BridgeModuleId;

export type ProjectId = "P01" | "P02" | "P03" | "P04" | "P05";

export type ModulePath = "core" | "bridge";

export interface ConceptItem {
  readonly id: string;
  readonly label: string;
}

export interface AcceptanceCheckItem {
  readonly id: string;
  readonly label: string;
}

export interface TheoryModuleDefinition {
  readonly id: ModuleId;
  readonly path: ModulePath;
  readonly order: number;
  readonly topic: string;
  readonly concepts: readonly ConceptItem[];
  readonly tools: readonly string[];
}

export interface PracticalProjectDefinition {
  readonly id: ProjectId;
  readonly order: number;
  readonly title: string;
  readonly sampleBuild: string;
  readonly acceptanceChecks: readonly AcceptanceCheckItem[];
  readonly relatedTheoryIds: readonly CoreModuleId[];
}

export interface CurriculumCatalog {
  readonly theoryModules: readonly TheoryModuleDefinition[];
  readonly bridgeModules: readonly TheoryModuleDefinition[];
  readonly allModules: readonly TheoryModuleDefinition[];
  readonly practicalProjects: readonly PracticalProjectDefinition[];
  readonly awarenessOnlyNote: string;
  readonly practicalProgressionNote: string;
  readonly modulesById: Readonly<Record<ModuleId, TheoryModuleDefinition>>;
  readonly projectsById: Readonly<Record<ProjectId, PracticalProjectDefinition>>;
}
