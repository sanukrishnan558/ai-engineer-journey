import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AnalyticsPage from "@/app/analytics/page";
import DashboardPage from "@/app/page";
import { AppShell } from "@/components/layout/AppShell";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";
import { InMemoryRepository } from "@/lib/storage/repository";
import { LearnerStateProvider } from "@/state/learner-state-context";

vi.mock("next/navigation", () => ({
  usePathname: () => "/analytics",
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

function makePopulatedAnalyticsState(): LearnerState {
  const initial = createInitialLearnerState(
    new Date("2026-11-27T10:00:00.000Z")
  );
  return {
    ...initial,
    moduleProgress: {
      ...initial.moduleProgress,
      T01: {
        ...initial.moduleProgress.T01,
        completedConceptIds: ["T01.c1", "T01.c2", "T01.c3"],
        updatedAt: "2026-11-27T09:00:00.000Z",
      },
      B01: {
        ...initial.moduleProgress.B01,
        completedConceptIds: CURRICULUM_CATALOG.modulesById.B01.concepts.map(
          (c) => c.id
        ),
        updatedAt: "2026-11-27T09:05:00.000Z",
      },
    },
    projectProgress: {
      ...initial.projectProgress,
      P01: {
        ...initial.projectProgress.P01,
        verifiedCheckIds: ["P01.ac1", "P01.ac2"],
        updatedAt: "2026-11-27T09:10:00.000Z",
      },
    },
    studySessions: [
      {
        id: "s-oct",
        targetType: "theory",
        targetId: "T01",
        date: "2026-10-20",
        durationMinutes: 120,
        summaryNote: "Oct Python foundations",
        createdAt: "2026-10-20T18:00:00.000Z",
      },
      {
        id: "s-nov-proj",
        targetType: "project",
        targetId: "P01",
        date: "2026-11-27",
        durationMinutes: 90,
        summaryNote: "Built CRUD endpoints",
        createdAt: "2026-11-27T10:00:00.000Z",
      },
      {
        id: "s-nov-bridge",
        targetType: "bridge",
        targetId: "B01",
        date: "2026-11-26",
        durationMinutes: 30,
        summaryNote: "Python refresher",
        createdAt: "2026-11-26T10:00:00.000Z",
      },
    ],
  };
}

describe("Learning Analytics Page (US6)", () => {
  it("renders honest empty states on initial 0% state with zero fabricated history", async () => {
    const repo = new InMemoryRepository();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <AnalyticsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Learning Analytics" })
      ).toBeInTheDocument();
    });

    const main = within(screen.getByRole("main"));
    expect(
      main.getByText("No Weekly Study Sessions Recorded Yet")
    ).toBeInTheDocument();
    expect(
      main.getByText("No Monthly Activity Recorded Yet")
    ).toBeInTheDocument();
    expect(
      main.getByText(/No study sessions recorded yet/i)
    ).toBeInTheDocument();
    expect(main.getByText("0 hrs")).toBeInTheDocument();
    expect(main.getByText("0.0 / 4.0h")).toBeInTheDocument();

    await expect(container).toHaveNoAxeViolations();
  });

  it("renders charts, isolates bridge progress, filters learning history, and updates on session deletion", async () => {
    const seeded = makePopulatedAnalyticsState();
    const repo = new InMemoryRepository(seeded);
    const user = userEvent.setup({ delay: null });

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <AnalyticsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    const main = within(screen.getByRole("main"));
    await waitFor(() => {
      expect(main.getByText("4 hrs")).toBeInTheDocument(); // 240m total
    });

    // Overview metrics & Bridge isolation (T01 3/9 + P01 2/3 -> 5.9% overall core)
    expect(main.getByText("5.9%")).toBeInTheDocument();
    expect(
      main.getByText("Bridges (Separate): 25% · 0.5h")
    ).toBeInTheDocument();
    expect(main.getByText("2.0 / 4.0h")).toBeInTheDocument(); // Nov 26 (30m) + Nov 27 (90m) = 2.0h

    // Monthly entries
    expect(main.getByText("2026-10")).toBeInTheDocument();
    expect(main.getByText("2026-11")).toBeInTheDocument();

    // Learning History newest first: Nov 27 P01, Nov 26 B01, Oct 20 T01
    const historyList = main.getByRole("list", {
      name: "Recorded study sessions history",
    });
    const historyItems = within(historyList).getAllByRole("listitem");
    expect(historyItems).toHaveLength(3);
    expect(historyItems[0]).toHaveTextContent("2026-11-27");
    expect(historyItems[0]).toHaveTextContent("P01");
    expect(historyItems[1]).toHaveTextContent("2026-11-26");
    expect(historyItems[2]).toHaveTextContent("2026-10-20");

    // Filter to Practical Projects -> 1 session
    await user.click(main.getByRole("button", { name: "Practical Projects" }));
    expect(
      within(
        main.getByRole("list", { name: "Recorded study sessions history" })
      ).getAllByRole("listitem")
    ).toHaveLength(1);

    // Delete the P01 session -> updates totals immediately (4h -> 2.5h, 2.0h/4.0h -> 0.5h/4.0h)
    await user.click(
      main.getByRole("button", {
        name: "Delete study session on 2026-11-27 for P01",
      })
    );

    await waitFor(() => {
      expect(main.getByText("2.5 hrs")).toBeInTheDocument();
      expect(main.getByText("0.5 / 4.0h")).toBeInTheDocument();
    });

    // Switch back to All Tracks -> 2 sessions left
    await user.click(main.getByRole("button", { name: "All Tracks" }));
    expect(
      within(
        main.getByRole("list", { name: "Recorded study sessions history" })
      ).getAllByRole("listitem")
    ).toHaveLength(2);

    await expect(container).toHaveNoAxeViolations();
  });

  it("provides a direct Analytics navigation entry from the Dashboard", async () => {
    const repo = new InMemoryRepository();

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

    expect(
      screen.getByRole("link", { name: "Inspect Analytics" })
    ).toHaveAttribute("href", "/analytics");
  });
});
