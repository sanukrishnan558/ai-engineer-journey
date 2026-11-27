import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BridgesPage from "@/app/bridges/page";
import DashboardPage from "@/app/page";
import { AppShell } from "@/components/layout/AppShell";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import { localToday } from "@/lib/domain/dates";
import {
  computeDashboardSummary,
  getModuleSnapshot,
} from "@/lib/domain/progress";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";
import { InMemoryRepository } from "@/lib/storage/repository";
import {
  LearnerStateProvider,
  useLearnerState,
} from "@/state/learner-state-context";

vi.mock("next/navigation", () => ({
  usePathname: () => "/bridges",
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

function CoreIsolationProbe() {
  const { summary } = useLearnerState();
  return (
    <div>
      <span data-testid="bridge-pct">{summary.bridgesProgressPct}</span>
      <span data-testid="overall-pct">{summary.overallCoreProgressPct}</span>
      <span data-testid="theory-pct">{summary.coreTheoryProgressPct}</span>
      <span data-testid="practical-pct">{summary.practicalProgressPct}</span>
      <span data-testid="core-not-started">
        {summary.coreStatusCounts.notStarted}
      </span>
    </div>
  );
}

describe("Optional Prerequisite Bridges Domain & Page (US4)", () => {
  it("computes bridge progress independently without affecting core 1/17, 1/12, or 1/5 metrics", () => {
    const initial = createInitialLearnerState(
      new Date("2026-11-27T10:00:00.000Z")
    );
    const b01 = CURRICULUM_CATALOG.modulesById.B01;

    // Complete B01 (4/4) and 2/5 of B02 -> (1.0 + 0.4) / 4 = 35%
    const state: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        B01: {
          ...initial.moduleProgress.B01,
          completedConceptIds: b01.concepts.map((c) => c.id),
          updatedAt: "2026-11-27T10:00:00.000Z",
        },
        B02: {
          ...initial.moduleProgress.B02,
          completedConceptIds: ["B02.c1", "B02.c2"],
          updatedAt: "2026-11-27T10:05:00.000Z",
        },
      },
    };

    expect(getModuleSnapshot(b01, state).status).toBe("Completed");
    expect(
      getModuleSnapshot(CURRICULUM_CATALOG.modulesById.B02, state).progressPct
    ).toBe(40);

    const summary = computeDashboardSummary(
      CURRICULUM_CATALOG,
      state,
      "2026-11-27"
    );
    expect(summary.bridgesProgressPct).toBe(35);
    expect(summary.bridgeStatusCounts).toEqual({
      completed: 1,
      inProgress: 1,
      notStarted: 2,
    });

    expect(summary.overallCoreProgressPct).toBe(0);
    expect(summary.coreTheoryProgressPct).toBe(0);
    expect(summary.practicalProgressPct).toBe(0);
    expect(summary.coreStatusCounts).toEqual({
      completed: 0,
      inProgress: 0,
      notStarted: 17,
    });
  });

  it("renders B01-B04 with Awareness-only note, supports concept completion/reversal, and keeps core progress at 0%", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });
    const today = localToday();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
        <AppShell>
          <CoreIsolationProbe />
          <BridgesPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Optional Prerequisite Bridges" })
      ).toBeInTheDocument();
    });

    // Awareness-only note and all 4 bridge topics visible
    expect(
      screen.getByText(CURRICULUM_CATALOG.awarenessOnlyNote)
    ).toBeInTheDocument();
    expect(screen.getByText("Python refresh")).toBeInTheDocument();
    expect(screen.getByText("Git and API refresh")).toBeInTheDocument();
    expect(screen.getByText("SQL and access refresh")).toBeInTheDocument();
    expect(
      screen.getByText("Tests and background work refresh")
    ).toBeInTheDocument();

    // Expand B01 and complete all 4 concepts
    await user.click(screen.getByRole("button", { name: "Open B01 Details" }));

    const b01Article = screen
      .getByRole("heading", { name: "Python refresh" })
      .closest("article");
    expect(b01Article).not.toBeNull();
    const b01Scope = within(b01Article!);

    await user.click(b01Scope.getByLabelText("Functions"));
    await user.click(b01Scope.getByLabelText("collections"));
    await user.click(b01Scope.getByLabelText("file handling"));
    await user.click(
      b01Scope.getByLabelText("errors needed for the shared AI examples")
    );

    await waitFor(() => {
      expect(b01Scope.getByText("Completed")).toBeInTheDocument();
      expect(b01Scope.getByText("100%")).toBeInTheDocument();
    });

    // Bridges progress = 25%, Core Theory/Practical/Overall remain 0%
    expect(screen.getByTestId("bridge-pct")).toHaveTextContent("25");
    expect(screen.getByTestId("overall-pct")).toHaveTextContent("0");
    expect(screen.getByTestId("theory-pct")).toHaveTextContent("0");
    expect(screen.getByTestId("practical-pct")).toHaveTextContent("0");
    expect(screen.getByTestId("core-not-started")).toHaveTextContent("17");

    // Reverse one concept -> reverts to In Progress (75%), Bridges overall 18.8%
    await user.click(b01Scope.getByLabelText("file handling"));
    await waitFor(() => {
      expect(b01Scope.getByText("In Progress")).toBeInTheDocument();
      expect(b01Scope.getByText("75%")).toBeInTheDocument();
      expect(screen.getByTestId("bridge-pct")).toHaveTextContent("18.8");
    });
    expect(screen.getByTestId("overall-pct")).toHaveTextContent("0");

    await expect(container).toHaveNoAxeViolations();
  });

  it("supports bridge notes, resources, and search/status filtering on /bridges", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });
    const today = localToday();

    render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
        <AppShell>
          <BridgesPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Open B01 Details" })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Open B01 Details" }));

    const b01Article = screen
      .getByRole("heading", { name: "Python refresh" })
      .closest("article");
    expect(b01Article).not.toBeNull();
    const b01Scope = within(b01Article!);

    await user.type(
      b01Scope.getByLabelText("Module Notes"),
      "Brushed up on context managers."
    );
    await user.click(b01Scope.getByRole("button", { name: "Save Notes" }));
    await waitFor(() => {
      expect(b01Scope.getByText("Saved locally")).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText(
      "Search optional bridges by ID, topic, concept, or tool"
    );
    await user.type(searchInput, "PostgreSQL");
    expect(screen.getByText("SQL and access refresh")).toBeInTheDocument();
    expect(screen.queryByText("Python refresh")).not.toBeInTheDocument();
  });

  it("updates Dashboard bridge statistic accurately while leaving Dashboard core rings at 0%", async () => {
    const initial = createInitialLearnerState();
    const state: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        B01: {
          ...initial.moduleProgress.B01,
          completedConceptIds: CURRICULUM_CATALOG.modulesById.B01.concepts.map(
            (c) => c.id
          ),
          updatedAt: "2026-11-27T10:00:00.000Z",
        },
      },
    };
    const repo = new InMemoryRepository(state);

    render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <DashboardPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Learning Dashboard" })
      ).toBeInTheDocument();
    });

    // Core progress rings stay 0%
    expect(
      screen.getByRole("progressbar", { name: "Overall Core Progress" })
    ).toHaveAttribute("aria-valuenow", "0");
    expect(
      screen.getByRole("progressbar", { name: "Core Theory (T01–T12)" })
    ).toHaveAttribute("aria-valuenow", "0");
    expect(
      screen.getByRole("progressbar", { name: "Practical Projects (P01–P05)" })
    ).toHaveAttribute("aria-valuenow", "0");

    // Dashboard Optional Bridges card shows 25% Refresher and 1/4 completed
    const bridgeSection = screen.getByRole("region", {
      name: "Optional Prerequisite Bridges (B01–B04)",
    });
    expect(bridgeSection).toHaveTextContent("25% Refresher");
    expect(bridgeSection).toHaveTextContent("1/4 completed");
  });
});
