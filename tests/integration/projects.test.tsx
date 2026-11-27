import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ProjectsPage from "@/app/projects/page";
import { AppShell } from "@/components/layout/AppShell";
import { CURRICULUM_CATALOG } from "@/lib/curriculum";
import { localToday } from "@/lib/domain/dates";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";
import { InMemoryRepository } from "@/lib/storage/repository";
import {
  LearnerStateProvider,
  useLearnerState,
} from "@/state/learner-state-context";

vi.mock("next/navigation", () => ({
  usePathname: () => "/projects",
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

function SummaryProbe() {
  const { summary } = useLearnerState();
  return (
    <div>
      <span data-testid="practical-pct">{summary.practicalProgressPct}</span>
      <span data-testid="overall-pct">{summary.overallCoreProgressPct}</span>
      <span data-testid="theory-pct">{summary.coreTheoryProgressPct}</span>
      <span data-testid="weekly-hours">{summary.actualWeeklyHours}</span>
    </div>
  );
}

describe("Progressive Practical Projects Page (US3)", () => {
  it("renders P01-P05 with progression note and remains 0% even when all T01-T12 modules are completed", async () => {
    const initial = createInitialLearnerState();
    const allTheoryCompleted = { ...initial.moduleProgress };
    for (const mod of CURRICULUM_CATALOG.theoryModules) {
      allTheoryCompleted[mod.id] = {
        ...initial.moduleProgress[mod.id],
        completedConceptIds: mod.concepts.map((c) => c.id),
        updatedAt: "2026-11-27T10:00:00.000Z",
      };
    }

    const state: LearnerState = {
      ...initial,
      moduleProgress: allTheoryCompleted,
    };
    const repo = new InMemoryRepository(state);

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <SummaryProbe />
          <ProjectsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Progressive Practical Projects" })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText(CURRICULUM_CATALOG.practicalProgressionNote)
    ).toBeInTheDocument();
    expect(screen.getByText("Backend API service")).toBeInTheDocument();
    expect(screen.getByText("Integrated production capstone")).toBeInTheDocument();

    // Theory is 100%, Practical stays 0%
    expect(screen.getByTestId("theory-pct")).toHaveTextContent("100");
    expect(screen.getByTestId("practical-pct")).toHaveTextContent("0");
    expect(screen.getByText("0 / 5")).toBeInTheDocument();
    expect(screen.getByText("0 / 18")).toBeInTheDocument();

    await expect(container).toHaveNoAxeViolations();
  });

  it("toggles acceptance checks with completion/reversal and updates dashboard metrics", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });
    const today = localToday();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
        <AppShell>
          <SummaryProbe />
          <ProjectsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Open P01 Details" })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Open P01 Details" }));

    const p01Article = screen
      .getByRole("heading", { name: "Backend API service" })
      .closest("article");
    expect(p01Article).not.toBeNull();
    const p01Scope = within(p01Article!);

    // Verify 2 of 3 checks -> In Progress (67%)
    await user.click(p01Scope.getByLabelText("Routes validate input"));
    await user.click(
      p01Scope.getByLabelText("database queries are parameterized")
    );

    await waitFor(() => {
      expect(p01Scope.getByText("In Progress")).toBeInTheDocument();
      expect(p01Scope.getByText("67%")).toBeInTheDocument();
    });
    expect(screen.getByTestId("practical-pct")).toHaveTextContent("13.3");
    expect(screen.getByTestId("overall-pct")).toHaveTextContent("3.9");

    // Verify 3rd check -> Completed (100%)
    await user.click(
      p01Scope.getByLabelText("unit and API tests cover success and failure")
    );
    await waitFor(() => {
      expect(p01Scope.getByText("Completed")).toBeInTheDocument();
      expect(p01Scope.getByText("100%")).toBeInTheDocument();
    });
    expect(screen.getByTestId("practical-pct")).toHaveTextContent("20");

    // Uncheck one -> reverts to In Progress (67%)
    await user.click(
      p01Scope.getByLabelText("unit and API tests cover success and failure")
    );
    await waitFor(() => {
      expect(p01Scope.getByText("In Progress")).toBeInTheDocument();
      expect(p01Scope.getByText("67%")).toBeInTheDocument();
    });

    await expect(container).toHaveNoAxeViolations();
  });

  it("validates/saves GitHub link, evidence summary, notes, and logs project study sessions", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });
    const today = localToday();

    render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
        <AppShell>
          <SummaryProbe />
          <ProjectsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Open P01 Details" })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Open P01 Details" }));

    const p01Article = screen
      .getByRole("heading", { name: "Backend API service" })
      .closest("article");
    expect(p01Article).not.toBeNull();
    const p01Scope = within(p01Article!);

    // Reject invalid GitHub URL
    const githubInput = p01Scope.getByLabelText("GitHub / Repository URL");
    await user.type(githubInput, "not-a-url");
    await user.click(
      p01Scope.getByRole("button", { name: "Save Project Details" })
    );
    expect(p01Scope.getByRole("alert")).toHaveTextContent("http://");

    // Save valid GitHub URL, evidence summary, and project notes
    await user.clear(githubInput);
    await user.type(githubInput, "https://github.com/example/ticket-api");
    await user.type(
      p01Scope.getByLabelText("Verification Evidence Summary"),
      "18 pytest API tests passed including 422 validation checks."
    );
    await user.type(
      p01Scope.getByLabelText("Project Notes"),
      "Used asyncpg parameterized statements."
    );
    await user.click(
      p01Scope.getByRole("button", { name: "Save Project Details" })
    );

    await waitFor(() => {
      expect(p01Scope.getByText("Saved locally")).toBeInTheDocument();
      expect(
        p01Scope.getByRole("link", { name: "Open repository" })
      ).toHaveAttribute("href", "https://github.com/example/ticket-api");
    });

    // Log a 90m study session for P01
    const durationInput = p01Scope.getByLabelText("Minutes");
    await user.clear(durationInput);
    await user.type(durationInput, "90");
    await user.type(
      p01Scope.getByLabelText("Reflection Note (optional)"),
      "Implemented PostgreSQL CRUD repository"
    );
    await user.click(p01Scope.getByRole("button", { name: "Log Study Session" }));

    await waitFor(() => {
      expect(
        p01Scope.getByText("Implemented PostgreSQL CRUD repository")
      ).toBeInTheDocument();
    });
    expect(screen.getByTestId("weekly-hours")).toHaveTextContent("1.5");

    // Verify persisted state
    const stored = await repo.loadState();
    expect(stored.status).toBe("ok");
    if (stored.status === "ok") {
      expect(stored.state.projectProgress.P01.githubUrl).toBe(
        "https://github.com/example/ticket-api"
      );
      expect(stored.state.projectProgress.P01.evidenceSummary).toBe(
        "18 pytest API tests passed including 422 validation checks."
      );
      expect(stored.state.studySessions[0]?.targetType).toBe("project");
      expect(stored.state.studySessions[0]?.targetId).toBe("P01");
    }
  });
});
