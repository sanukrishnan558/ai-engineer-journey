import type { AnchorHTMLAttributes, ReactNode } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SettingsPage from "@/app/settings/page";
import { AppShell } from "@/components/layout/AppShell";
import { localToday } from "@/lib/domain/dates";
import { parseBackupJson, serializeBackupEnvelope } from "@/lib/models/backup";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";
import { InMemoryRepository } from "@/lib/storage/repository";
import {
  LearnerStateProvider,
  useLearnerState,
} from "@/state/learner-state-context";

vi.mock("next/navigation", () => ({
  usePathname: () => "/settings",
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    readonly href: string;
    readonly children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

function readBlobText(blob: Blob): Promise<string> {
  if (typeof blob.text === "function") {
    return blob.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () =>
      reject(reader.error ?? new Error("Failed to read blob"));
    reader.readAsText(blob);
  });
}

function makeSeededState(): LearnerState {
  const initial = createInitialLearnerState(
    new Date("2026-11-27T10:00:00.000Z")
  );
  const today = localToday();
  return {
    ...initial,
    settings: { weeklyTargetHours: 6 },
    moduleProgress: {
      ...initial.moduleProgress,
      T01: {
        ...initial.moduleProgress.T01,
        completedConceptIds: ["T01.c1", "T01.c2", "T01.c3"],
        notes: "Python structure notes",
        updatedAt: "2026-11-27T09:00:00.000Z",
      },
    },
    projectProgress: {
      ...initial.projectProgress,
      P01: {
        ...initial.projectProgress.P01,
        verifiedCheckIds: ["P01.ac1"],
        githubUrl: "https://github.com/example/p01",
        updatedAt: "2026-11-27T09:30:00.000Z",
      },
    },
    studySessions: [
      {
        id: "sess-1",
        targetType: "theory",
        targetId: "T01",
        date: today,
        durationMinutes: 90,
        summaryNote: "Studied modules",
        createdAt: "2026-11-27T09:35:00.000Z",
      },
    ],
  };
}

function StateSummaryProbe() {
  const { summary, state } = useLearnerState();
  return (
    <div>
      <span data-testid="probe-overall">{summary.overallCoreProgressPct}</span>
      <span data-testid="probe-target">{summary.weeklyTargetHours}</span>
      <span data-testid="probe-sessions">{state.studySessions.length}</span>
      <span data-testid="probe-notes">{state.moduleProgress.T01.notes}</span>
    </div>
  );
}

describe("Data Management & Settings Page (US7)", () => {
  it("validates WeeklyTargetForm (0.5..80) and updates summary immediately", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <StateSummaryProbe />
          <SettingsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Data & Settings" })
      ).toBeInTheDocument();
    });

    const targetInput = screen.getByLabelText("Weekly Target (hours)");

    // Invalid value (0.25)
    await user.clear(targetInput);
    await user.type(targetInput, "0.25");
    await user.click(screen.getByRole("button", { name: "Save Weekly Target" }));
    expect(screen.getByRole("alert")).toHaveTextContent("at least 0.5");
    expect(screen.getByTestId("probe-target")).toHaveTextContent("4");

    // Valid value (7.5)
    await user.clear(targetInput);
    await user.type(targetInput, "7.5");
    await user.click(screen.getByRole("button", { name: "Save Weekly Target" }));

    await waitFor(() => {
      expect(screen.getByTestId("probe-target")).toHaveTextContent("7.5");
      expect(screen.getByText(/Weekly target updated to 7.5/)).toBeInTheDocument();
    });

    await expect(container).toHaveNoAxeViolations();
  });

  it("exports valid BackupEnvelope JSON and requires explicit confirmation for Reset Progress", async () => {
    const seeded = makeSeededState();
    const repo = new InMemoryRepository(seeded);
    const user = userEvent.setup();

    const capturedBlobs: Blob[] = [];
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    const createObjectUrlSpy = vi.fn((obj: Blob | MediaSource) => {
      if (obj instanceof Blob) {
        capturedBlobs.push(obj);
      }
      return "blob:mock-backup";
    });
    const revokeObjectUrlSpy = vi.fn();
    URL.createObjectURL = createObjectUrlSpy;
    URL.revokeObjectURL = revokeObjectUrlSpy;

    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    try {
      const { container } = render(
        <LearnerStateProvider repository={repo} referenceDate={localToday()}>
          <AppShell>
            <StateSummaryProbe />
            <SettingsPage />
          </AppShell>
        </LearnerStateProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId("probe-overall")).toHaveTextContent("3.9");
      });

      // 1. Export JSON Backup
      await user.click(
        screen.getByRole("button", { name: "Export JSON Backup" })
      );

      expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
      expect(anchorClickSpy).toHaveBeenCalledTimes(1);
      expect(capturedBlobs).toHaveLength(1);

      const exportedText = await readBlobText(capturedBlobs[0]!);
      const parsedExport = parseBackupJson(exportedText);
      expect(parsedExport.success).toBe(true);
      if (parsedExport.success) {
        expect(parsedExport.state).toEqual(seeded);
      }

      // 2. Trigger Reset Progress and Cancel -> state preserved
      await user.click(screen.getByRole("button", { name: "Reset Progress" }));
      const resetDialog = screen.getByRole("dialog", {
        name: "Reset All Learning Progress?",
      });
      await expect(container).toHaveNoAxeViolations();

      await user.click(
        within(resetDialog).getByRole("button", { name: "Cancel" })
      );
      expect(
        screen.queryByRole("dialog", { name: "Reset All Learning Progress?" })
      ).not.toBeInTheDocument();
      expect(screen.getByTestId("probe-overall")).toHaveTextContent("3.9");
      expect(screen.getByTestId("probe-sessions")).toHaveTextContent("1");

      // 3. Trigger Reset Progress and Confirm -> restores clean 0% initial state
      await user.click(screen.getByRole("button", { name: "Reset Progress" }));
      const confirmDialog = screen.getByRole("dialog", {
        name: "Reset All Learning Progress?",
      });
      await user.click(
        within(confirmDialog).getByRole("button", {
          name: "Confirm Reset Progress",
        })
      );

      await waitFor(() => {
        expect(screen.getByTestId("probe-overall")).toHaveTextContent("0");
        expect(screen.getByTestId("probe-target")).toHaveTextContent("4");
        expect(screen.getByTestId("probe-sessions")).toHaveTextContent("0");
        expect(screen.getByTestId("probe-notes")).toHaveTextContent("");
      });
    } finally {
      URL.createObjectURL = originalCreateObjectURL;
      URL.revokeObjectURL = originalRevokeObjectURL;
      anchorClickSpy.mockRestore();
    }
  });

  it("rejects malformed/unsupported JSON imports without modifying state, and previews before confirming valid import", async () => {
    const initial = createInitialLearnerState();
    const repo = new InMemoryRepository(initial);
    const user = userEvent.setup();
    const backupState = makeSeededState();
    const backupJson = serializeBackupEnvelope(
      backupState,
      new Date("2026-11-27T11:00:00.000Z")
    );

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate={localToday()}>
        <AppShell>
          <StateSummaryProbe />
          <SettingsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Data & Settings" })
      ).toBeInTheDocument();
    });

    const fileInput = screen.getByLabelText(
      /Choose a JSON backup file or drag/i
    ) as HTMLInputElement;

    // 1. Reject invalid JSON syntax
    const badJsonFile = new File(["{bad-json"], "bad.json", {
      type: "application/json",
    });
    fireEvent.change(fileInput, { target: { files: [badJsonFile] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Invalid JSON syntax");
    });
    expect(screen.getByTestId("probe-overall")).toHaveTextContent("0");

    // 2. Reject unsupported schema version
    const wrongVersionPayload = JSON.stringify({
      ...JSON.parse(backupJson),
      schemaVersion: 99,
    });
    const wrongVersionFile = new File([wrongVersionPayload], "v99.json", {
      type: "application/json",
    });
    fireEvent.change(fileInput, { target: { files: [wrongVersionFile] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Unsupported backup schema version"
      );
    });
    expect(screen.getByTestId("probe-overall")).toHaveTextContent("0");

    // 3. Valid JSON opens Import Preview dialog; Canceling leaves state unchanged
    const validFile = new File([backupJson], "valid-backup.json", {
      type: "application/json",
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    const previewDialog = await screen.findByRole("dialog", {
      name: "Import Backup Preview",
    });
    expect(previewDialog).toHaveTextContent("valid-backup.json");
    expect(previewDialog).toHaveTextContent("0%");
    expect(previewDialog).toHaveTextContent("3.9%");
    expect(previewDialog).toHaveTextContent("1.5h (1 sessions)");
    await expect(container).toHaveNoAxeViolations();

    await user.click(
      within(previewDialog).getByRole("button", { name: "Cancel" })
    );
    expect(
      screen.queryByRole("dialog", { name: "Import Backup Preview" })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("probe-overall")).toHaveTextContent("0");
    expect(screen.getByTestId("probe-sessions")).toHaveTextContent("0");

    // 4. Confirming Import Preview replaces state atomically & persists to repository
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    const confirmPreviewDialog = await screen.findByRole("dialog", {
      name: "Import Backup Preview",
    });
    await user.click(
      within(confirmPreviewDialog).getByRole("button", {
        name: "Confirm Import & Replace",
      })
    );

    await waitFor(() => {
      expect(screen.getByTestId("probe-overall")).toHaveTextContent("3.9");
      expect(screen.getByTestId("probe-target")).toHaveTextContent("6");
      expect(screen.getByTestId("probe-sessions")).toHaveTextContent("1");
      expect(screen.getByTestId("probe-notes")).toHaveTextContent(
        "Python structure notes"
      );
    });

    const persisted = await repo.loadState();
    expect(persisted.status).toBe("ok");
    if (persisted.status === "ok") {
      expect(persisted.state.settings.weeklyTargetHours).toBe(6);
      expect(persisted.state.moduleProgress.T01.completedConceptIds).toEqual([
        "T01.c1",
        "T01.c2",
        "T01.c3",
      ]);
      expect(persisted.state.projectProgress.P01.verifiedCheckIds).toEqual([
        "P01.ac1",
      ]);
    }
  });
});
