import type { PracticalProjectDefinition } from "./types";

function acceptanceChecks(projectId: string, labels: readonly string[]) {
  return labels.map((label, index) => ({
    id: `${projectId}.ac${index + 1}`,
    label,
  }));
}

export const PRACTICAL_PROGRESSION_NOTE =
  "Build P01-P04 as increments of the same reference application; P05 hardens and deploys that application.";

export const PRACTICAL_PROJECTS: readonly PracticalProjectDefinition[] = [
  {
    id: "P01",
    order: 1,
    title: "Backend API service",
    sampleBuild:
      "Build a small incident or support-ticket API with CRUD, PostgreSQL persistence and typed requests.",
    acceptanceChecks: acceptanceChecks("P01", [
      "Routes validate input",
      "database queries are parameterized",
      "unit and API tests cover success and failure",
    ]),
    relatedTheoryIds: ["T01", "T02", "T03", "T04", "T05"],
  },
  {
    id: "P02",
    order: 2,
    title: "Structured LLM app",
    sampleBuild:
      "Add incident classification and field extraction with a versioned prompt; call one read-only mock tool when needed.",
    acceptanceChecks: acceptanceChecks("P02", [
      "Output matches a Pydantic schema",
      "missing facts stay unknown",
      "invalid tool arguments and model failures are handled",
      "test cases are recorded",
    ]),
    relatedTheoryIds: ["T06", "T07", "T09"],
  },
  {
    id: "P03",
    order: 3,
    title: "RAG knowledge assistant",
    sampleBuild:
      "Ingest sample manuals and incident notes; answer questions from retrieved passages with source references.",
    acceptanceChecks: acceptanceChecks("P03", [
      "Answers cite supporting passages or decline",
      "private documents stay inaccessible",
      "retrieval and answer quality are checked separately",
    ]),
    relatedTheoryIds: ["T04", "T08", "T09"],
  },
  {
    id: "P04",
    order: 4,
    title: "Bounded LangGraph workflow",
    sampleBuild:
      "Extend the assistant to search knowledge, inspect a mock ticket and request approval before a simulated change.",
    acceptanceChecks: acceptanceChecks("P04", [
      "State can resume",
      "denied actions do not execute",
      "step/cost limits stop loops",
      "replay does not repeat a completed action",
    ]),
    relatedTheoryIds: ["T07", "T10", "T11"],
  },
  {
    id: "P05",
    order: 5,
    title: "Integrated production capstone",
    sampleBuild:
      "Combine API, structured LLM output, RAG and bounded tools; containerize and deploy to an approved test environment with one enterprise-style API integration.",
    acceptanceChecks: acceptanceChecks("P05", [
      "CI runs tests and evaluation",
      "traces show API/retrieval/model/tool steps without secrets",
      "security and failure checks pass",
      "a rollback and recovery path is demonstrated",
    ]),
    relatedTheoryIds: ["T05", "T08", "T09", "T10", "T11", "T12"],
  },
] as const;
