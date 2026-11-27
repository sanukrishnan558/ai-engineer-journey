import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/layout/AppShell";
import { InMemoryRepository } from "@/lib/storage/repository";
import {
  LearnerStateProvider,
  useLearnerState,
} from "@/state/learner-state-context";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

function TestConsumer() {
  const { summary, toggleConcept, updateWeeklyTargetHours, storageStatus } =
    useLearnerState();

  return (
    <div>
      <p data-testid="storage-status">{storageStatus}</p>
      <p data-testid="overall-pct">{summary.overallCoreProgressPct}</p>
      <p data-testid="weekly-target">{summary.weeklyTargetHours}</p>
      <button
        type="button"
        onClick={() => {
          void toggleConcept("T01", "T01.c1");
        }}
      >
        Toggle T01.c1
      </button>
      <button
        type="button"
        onClick={() => {
          void updateWeeklyTargetHours(6);
        }}
      >
        Set 6h target
      </button>
    </div>
  );
}

describe("LearnerStateProvider & AppShell", () => {
  it("hydrates clean initial state, renders navigation, and passes axe accessibility checks", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <h1>Dashboard Overview</h1>
          <TestConsumer />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("storage-status")).toHaveTextContent("empty");
    });

    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByRole("link", { name: "Theory Roadmap" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Practical Projects" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Optional Bridges" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Analytics" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Achievements" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Data & Settings" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Toggle T01.c1" }));
    await user.click(screen.getByRole("button", { name: "Set 6h target" }));

    await waitFor(() => {
      expect(screen.getByTestId("weekly-target")).toHaveTextContent("6");
    });

    const persisted = await repo.loadState();
    expect(persisted.status).toBe("ok");
    if (persisted.status === "ok") {
      expect(persisted.state.moduleProgress.T01.completedConceptIds).toEqual([
        "T01.c1",
      ]);
      expect(persisted.state.settings.weeklyTargetHours).toBe(6);
    }

    await expect(container).toHaveNoAxeViolations();
  });

  it("displays non-destructive StorageErrorBanner when stored state is corrupted", async () => {
    const repo = new InMemoryRepository();
    repo.setRawForTest({ corrupted: true });

    render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <h1>Dashboard Overview</h1>
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Local Storage Recovery Notice"
      );
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Existing browser storage was preserved"
    );
  });

  it("toggles mobile navigation drawer and closes on Escape", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup();

    render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <h1>Dashboard Overview</h1>
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Dashboard Overview" })).toBeInTheDocument();
    });

    const toggleBtn = screen.getByRole("button", {
      name: "Open navigation menu",
    });
    await user.click(toggleBtn);
    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("navigation", { name: "Mobile navigation" })
    ).not.toBeInTheDocument();
  });
});
