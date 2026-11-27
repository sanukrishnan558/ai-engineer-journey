import { z } from "zod";
import { localToday } from "@/lib/domain/dates";
import {
  LEARNER_STATE_SCHEMA_VERSION,
  LearnerStateBodySchema,
  type LearnerState,
} from "@/lib/models/state";
import {
  BACKUP_APP_ID,
  serializeBackupEnvelope,
  type BackupEnvelope,
} from "@/lib/storage/repository";

export { BACKUP_APP_ID, serializeBackupEnvelope, type BackupEnvelope };

export const BackupEnvelopeSchema = z.strictObject({
  appId: z.literal(BACKUP_APP_ID),
  schemaVersion: z.literal(LEARNER_STATE_SCHEMA_VERSION),
  exportedAt: z.iso.datetime(),
  state: LearnerStateBodySchema,
});

export type BackupValidationResult =
  | {
      readonly success: true;
      readonly envelope: BackupEnvelope;
      readonly state: LearnerState;
      readonly exportedAt: string;
    }
  | {
      readonly success: false;
      readonly error: string;
    };

function formatIssuePath(path: readonly PropertyKey[]): string {
  if (path.length === 0) {
    return "root";
  }
  return path.map((segment) => String(segment)).join(".");
}

/**
 * Validates an untrusted `unknown` backup payload against BackupEnvelope v1 rules.
 */
export function validateBackupEnvelope(input: unknown): BackupValidationResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return {
      success: false,
      error: "Backup file must contain a JSON object.",
    };
  }

  const record = input as Record<string, unknown>;
  if ("appId" in record && record.appId !== BACKUP_APP_ID) {
    return {
      success: false,
      error: `Invalid backup application ID "${String(record.appId)}". Expected "${BACKUP_APP_ID}".`,
    };
  }

  if (
    "schemaVersion" in record &&
    record.schemaVersion !== LEARNER_STATE_SCHEMA_VERSION
  ) {
    return {
      success: false,
      error: `Unsupported backup schema version (${String(record.schemaVersion)}). Expected version ${LEARNER_STATE_SCHEMA_VERSION}.`,
    };
  }

  const parsed = BackupEnvelopeSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const detail = firstIssue
      ? `${formatIssuePath(firstIssue.path)}: ${firstIssue.message}`
      : "Invalid backup structure";
    return {
      success: false,
      error: `Backup validation failed (${detail}).`,
    };
  }

  const reconstructedState: LearnerState = {
    schemaVersion: LEARNER_STATE_SCHEMA_VERSION,
    ...(parsed.data.state as Omit<LearnerState, "schemaVersion">),
  };

  return {
    success: true,
    envelope: {
      appId: parsed.data.appId,
      schemaVersion: parsed.data.schemaVersion,
      exportedAt: parsed.data.exportedAt,
      state: parsed.data.state as Omit<LearnerState, "schemaVersion">,
    },
    state: reconstructedState,
    exportedAt: parsed.data.exportedAt,
  };
}

/**
 * Parses raw JSON text (`unknown` boundary) and validates it into a typed LearnerState.
 */
export function parseBackupJson(rawText: string): BackupValidationResult {
  if (rawText.trim() === "") {
    return {
      success: false,
      error: "Backup file is empty.",
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText) as unknown;
  } catch {
    return {
      success: false,
      error: "Invalid JSON syntax. Please select a valid JSON backup file.",
    };
  }

  return validateBackupEnvelope(parsedJson);
}

/**
 * Generates the canonical local-date backup filename.
 */
export function formatBackupFilename(date: Date = new Date()): string {
  return `ai-engineer-journey-backup-${localToday(date)}.json`;
}
