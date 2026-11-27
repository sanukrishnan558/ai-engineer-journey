import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AchievementsPage from "@/app/achievements/page";
import DashboardPage from "@/app/page";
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
  usePathname: () => "/achievements",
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

function GamificationToggleProbe() {
  const { toggleConcept, addStudySession, deleteStudySession, state } =
    useLearnerState();

  return (
    <div>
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
          void addStudySession({
            targetType: "theory",
            targetId: "T01",
            date: localToday(),
            durationMinutes: 50,
            summaryNote: "Practice session",
          });
        }}
      >
        Add 50m Session
      </button>
      <button
        type="button"
        onClick={() => {
          const firstId = state.studySessions[0]?.id;
          if (firstId) {
            void deleteStudySession(firstId);
          }
        }}
      >
        Delete Session
      </button>
    </div>
  );
}

describe("Gamification & Achievements Page (US5)", () => {
  it("renders clean 0 XP, Level 1, 0/12 achievements empty state and passes axe checks", async () => {
    const repo = new InMemoryRepository();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <AchievementsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "XP, Levels & Achievements" })
      ).toBeInTheDocument();
    });

    expect(screen.getByText("Foundations Explorer")).toBeInTheDocument();
    expect(screen.getByText("0 Total XP")).toBeInTheDocument();
    expect(screen.getByText("0 / 12")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "First Spark" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Full Journey Complete" })
    ).toBeInTheDocument();
    const grid = screen.getByRole("region", { name: "Achievements grid" });
    expect(within(grid).getAllByText("Locked")).toHaveLength(12);

    await expect(container).toHaveNoAxeViolations();
  });

  it("unlocks achievements without duplicate XP on repeated toggles and reverses on undo", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });
    const today = localToday();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
        <AppShell>
          <GamificationToggleProbe />
          <AchievementsPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("0 Total XP")).toBeInTheDocument();
    });

    // Check T01.c1 -> 15 XP and First Spark unlocked
    await user.click(screen.getByRole("button", { name: "Toggle T01.c1" }));
    await waitFor(() => {
      expect(screen.getByText("15 Total XP")).toBeInTheDocument();
      expect(screen.getByText("1 / 12")).toBeInTheDocument();
    });

    // Uncheck and re-check -> never duplicates XP (stays 0 then 15)
    await user.click(screen.getByRole("button", { name: "Toggle T01.c1" }));
    await waitFor(() => {
      expect(screen.getByText("0 Total XP")).toBeInTheDocument();
      expect(screen.getByText("0 / 12")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Toggle T01.c1" }));
    await waitFor(() => {
      expect(screen.getByText("15 Total XP")).toBeInTheDocument();
      expect(screen.getByText("1 / 12")).toBeInTheDocument();
    });

    // Add 50m study session -> +10 XP (total 25 XP), unlocks Deep Work Starter (2/12), streak 1d
    await user.click(screen.getByRole("button", { name: "Add 50m Session" }));
    await waitFor(() => {
      expect(screen.getByText("25 Total XP")).toBeInTheDocument();
      expect(screen.getByText("2 / 12")).toBeInTheDocument();
      expect(screen.getByText("(best 1d)")).toBeInTheDocument();
    });

    // Filter to Unlocked -> shows 2 cards
    await user.click(screen.getByRole("button", { name: /Unlocked/i }));
    expect(
      screen.getByRole("heading", { name: "First Spark" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Deep Work Starter" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Theory Graduate" })
    ).not.toBeInTheDocument();

    // Delete session -> reverts Deep Work Starter and 10 XP
    await user.click(screen.getByRole("button", { name: "Delete Session" }));
    await waitFor(() => {
      expect(screen.getByText("15 Total XP")).toBeInTheDocument();
      expect(screen.getByText("1 / 12")).toBeInTheDocument();
    });

    // Verify persisted achievementUnlockTimestamps match strictly unlocked achievement
    const stored = await repo.loadState();
    expect(stored.status).toBe("ok");
    if (stored.status === "ok") {
      expect(Object.keys(stored.state.achievementUnlockTimestamps)).toEqual([
        "first-spark",
      ]);
    }

    await expect(container).toHaveNoAxeViolations();
  });

  it("displays live XP, unlocked achievements, and streak on Dashboard and stays consistent on reload", async () => {
    const initial = createInitialLearnerState();
    const today = localToday();
    const t02 = CURRICULUM_CATALOG.modulesById.T02;

    const seeded: LearnerState = {
      ...initial,
      moduleProgress: {
        ...initial.moduleProgress,
        T02: {
          ...initial.moduleProgress.T02,
          completedConceptIds: t02.concepts.map((c) => c.id), // 6*15 + 50 = 140 XP
          updatedAt: "2026-11-27T10:00:00.000Z",
        },
      },
      studySessions: [
        {
          id: "s1",
          targetType: "theory",
          targetId: "T02",
          date: today,
          durationMinutes: 50, // +10 XP -> total 150 XP (Level 2)
          summaryNote: "Git workflow",
          createdAt: "2026-11-27T10:05:00.000Z",
        },
      ],
      achievementUnlockTimestamps: {
        "first-spark": "2026-11-27T10:00:00.000Z",
        "module-master": "2026-11-27T10:00:00.000Z",
        "deep-work-starter": "2026-11-27T10:05:00.000Z",
      },
    };
    const repo = new InMemoryRepository(seeded);

    render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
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

    const gamificationSection = screen.getByRole("region", {
      name: "XP, Achievements & Study Streak",
    });
    expect(gamificationSection).toHaveTextContent("Level 2 · Syntax Apprentice");
    expect(gamificationSection).toHaveTextContent("150 XP");
    expect(gamificationSection).toHaveTextContent("3 / 12");
    expect(gamificationSection).toHaveTextContent("1d");
  });
});
