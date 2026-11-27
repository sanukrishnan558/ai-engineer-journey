import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/page";
import { AppShell } from "@/components/layout/AppShell";
import { createInitialLearnerState } from "@/lib/models/initial-state";
import type { LearnerState } from "@/lib/models/state";
import { InMemoryRepository } from "@/lib/storage/repository";
import {
  LearnerStateProvider,
  useLearnerState,
} from "@/state/learner-state-context";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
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

function ProgressMutationProbe() {
  const { toggleConcept, addStudySession } = useLearnerState();
  return (
    <div>
      <button
        type="button"
        onClick={() => {
          void toggleConcept("T01", "T01.c1");
        }}
      >
        Complete T01.c1
      </button>
      <button
        type="button"
        onClick={() => {
          void addStudySession({
            targetType: "theory",
            targetId: "T01",
            date: "2026-11-27",
            durationMinutes: 60,
            summaryNote: "Studied functions and types",
          });
        }}
      >
        Log 60m Session
      </button>
    </div>
  );
}

describe("Learning Dashboard Page (US1)", () => {
  it("renders clean 0% initial state with 17 Not Started, 4.0h target, and T01 Continue Learning", async () => {
    const repo = new InMemoryRepository();

    const { container } = render(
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

    // Empty-state onboarding callout
    expect(
      screen.getByRole("heading", { name: "Clean Slate — Ready to Begin Track A" })
    ).toBeInTheDocument();

    // Progress rings all at 0%
    const overallRing = screen.getByRole("progressbar", {
      name: "Overall Core Progress",
    });
    expect(overallRing).toHaveAttribute("aria-valuenow", "0");

    const theoryRing = screen.getByRole("progressbar", {
      name: "Core Theory (T01–T12)",
    });
    expect(theoryRing).toHaveAttribute("aria-valuenow", "0");

    const practicalRing = screen.getByRole("progressbar", {
      name: "Practical Projects (P01–P05)",
    });
    expect(practicalRing).toHaveAttribute("aria-valuenow", "0");

    // Weekly pace: 4.0 hours target, 0.0 actual, 4.0 remaining
    const weeklySection = screen.getByRole("region", {
      name: "Weekly Study Pace",
    });
    expect(weeklySection).toHaveTextContent("4.0 hours");
    expect(weeklySection).toHaveTextContent("0.0 hours");
    expect(
      within(weeklySection).getByText(
        "No sessions logged this week yet. Log time inside any module or project."
      )
    ).toBeInTheDocument();

    // Continue Learning points to T01 and Next Milestone is First Core Concept
    const continueSection = screen.getByRole("region", {
      name: "Continue Learning",
    });
    expect(continueSection).toHaveTextContent("T01");
    expect(continueSection).toHaveTextContent("Python and code structure");
    expect(continueSection).toHaveTextContent("First Core Concept");

    // All 12 theory modules and 5 practical projects listed
    expect(screen.getByText("Deployment and enterprise integration")).toBeInTheDocument();
    expect(screen.getByText("Integrated production capstone")).toBeInTheDocument();

    await expect(container).toHaveNoAxeViolations();
  });

  it("renders partial progress, active weekly pace, and clamped remaining hours when target is exceeded", async () => {
    const initial = createInitialLearnerState(
      new Date("2026-11-27T10:00:00.000Z")
    );
    const activeState: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        T01: {
          ...initial.moduleProgress.T01,
          completedConceptIds: ["T01.c1", "T01.c2", "T01.c3"],
          updatedAt: "2026-11-27T08:00:00.000Z",
        },
      },
      projectProgress: {
        ...initial.projectProgress,
        P01: {
          ...initial.projectProgress.P01,
          verifiedCheckIds: ["P01.ac1", "P01.ac2"],
          updatedAt: "2026-11-27T09:30:00.000Z",
        },
      },
      studySessions: [
        {
          id: "sess-1",
          targetType: "theory",
          targetId: "T01",
          date: "2026-11-24",
          durationMinutes: 150, // 2.5 hours
          summaryNote: "Python types & modules",
          createdAt: "2026-11-24T19:00:00.000Z",
        },
        {
          id: "sess-2",
          targetType: "project",
          targetId: "P01",
          date: "2026-11-27",
          durationMinutes: 150, // +2.5 hours = 5.0 hours (> 4.0h target)
          summaryNote: "FastAPI CRUD routes",
          createdAt: "2026-11-27T09:30:00.000Z",
        },
      ],
    };

    const repo = new InMemoryRepository(activeState);

    const { container } = render(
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

    // Clean-slate callout should disappear once progress exists
    expect(
      screen.queryByRole("heading", { name: "Clean Slate — Ready to Begin Track A" })
    ).not.toBeInTheDocument();

    // Overall = ((3/9) + (2/3)) / 17 = 1 / 17 = 5.9%
    expect(
      screen.getByRole("progressbar", { name: "Overall Core Progress" })
    ).toHaveAttribute("aria-valuenow", "5.9");
    // Theory = (3/9) / 12 = 2.8%
    expect(
      screen.getByRole("progressbar", { name: "Core Theory (T01–T12)" })
    ).toHaveAttribute("aria-valuenow", "2.8");
    // Practical = (2/3) / 5 = 13.3%
    expect(
      screen.getByRole("progressbar", { name: "Practical Projects (P01–P05)" })
    ).toHaveAttribute("aria-valuenow", "13.3");

    // Weekly pace: 5.0h logged vs 4.0h target -> remaining clamped at 0.0 hours
    const weeklySection = screen.getByRole("region", {
      name: "Weekly Study Pace",
    });
    expect(weeklySection).toHaveTextContent("Weekly target met");
    expect(weeklySection).toHaveTextContent("5.0 hours");
    expect(weeklySection).toHaveTextContent("0.0 hours");

    // Continue learning points to most recently updated In Progress item (P01)
    const continueSection = screen.getByRole("region", {
      name: "Continue Learning",
    });
    expect(continueSection).toHaveTextContent("P01");
    expect(continueSection).toHaveTextContent("Backend API service");
    expect(continueSection).toHaveTextContent("Resume P01");

    await expect(container).toHaveNoAxeViolations();
  });

  it("updates dashboard metrics immediately when learner state mutates", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup();

    render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <ProgressMutationProbe />
          <DashboardPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("progressbar", { name: "Overall Core Progress" })
      ).toHaveAttribute("aria-valuenow", "0");
    });

    await user.click(screen.getByRole("button", { name: "Complete T01.c1" }));
    await user.click(screen.getByRole("button", { name: "Log 60m Session" }));

    await waitFor(() => {
      // (1/9) / 17 = 0.7%
      expect(
        screen.getByRole("progressbar", { name: "Overall Core Progress" })
      ).toHaveAttribute("aria-valuenow", "0.7");
    });

    const weeklySection = screen.getByRole("region", {
      name: "Weekly Study Pace",
    });
    expect(weeklySection).toHaveTextContent("1.0 hours");
    expect(weeklySection).toHaveTextContent("3.0 hours");
  });
});
