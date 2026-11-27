import type { TheoryModuleDefinition } from "./types";

function bridgeConcepts(moduleId: string, labels: readonly string[]) {
  return labels.map((label, index) => ({
    id: `${moduleId}.c${index + 1}`,
    label,
  }));
}

export const AWARENESS_ONLY_NOTE =
  "Kubernetes, Terraform and MCP/connectors when the project requires them.";

export const OPTIONAL_BRIDGE_MODULES: readonly TheoryModuleDefinition[] = [
  {
    id: "B01",
    path: "bridge",
    order: 1,
    topic: "Python refresh",
    concepts: bridgeConcepts("B01", [
      "Functions",
      "collections",
      "file handling",
      "errors needed for the shared AI examples",
    ]),
    tools: ["Python 3", "editor"],
  },
  {
    id: "B02",
    path: "bridge",
    order: 2,
    topic: "Git and API refresh",
    concepts: bridgeConcepts("B02", [
      "Branches",
      "packages",
      "HTTP requests",
      "JSON fields",
      "basic validation",
    ]),
    tools: ["Git", "Python venv", "FastAPI", "Pydantic"],
  },
  {
    id: "B03",
    path: "bridge",
    order: 3,
    topic: "SQL and access refresh",
    concepts: bridgeConcepts("B03", [
      "Tables",
      "joins",
      "safe queries",
      "pagination",
      "user-scoped records",
    ]),
    tools: ["PostgreSQL", "SQL"],
  },
  {
    id: "B04",
    path: "bridge",
    order: 4,
    topic: "Tests and background work refresh",
    concepts: bridgeConcepts("B04", [
      "Fixtures",
      "API tests",
      "async work",
      "time limits",
      "retries and cancellation",
    ]),
    tools: ["pytest", "Python async", "FastAPI"],
  },
] as const;
