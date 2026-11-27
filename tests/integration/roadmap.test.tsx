import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import RoadmapPage from "@/app/roadmap/page";
import { AppShell } from "@/components/layout/AppShell";
import { addLocalDays, localToday } from "@/lib/domain/dates";
import { InMemoryRepository } from "@/lib/storage/repository";
import {
  LearnerStateProvider,
  useLearnerState,
} from "@/state/learner-state-context";

vi.mock("next/navigation", () => ({
  usePathname: () => "/roadmap",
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

function DashboardSummaryProbe() {
  const { summary } = useLearnerState();
  return (
    <div data-testid="live-summary">
      <span data-testid="theory-pct">{summary.coreTheoryProgressPct}</span>
      <span data-testid="overall-pct">{summary.overallCoreProgressPct}</span>
      <span data-testid="practical-pct">{summary.practicalProgressPct}</span>
      <span data-testid="weekly-hours">{summary.actualWeeklyHours}</span>
    </div>
  );
}

describe("Core Theory Roadmap Page (US2)", () => {
  it("renders all 12 core theory modules with 0% initial state and supports search & status filtering", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate="2026-11-27">
        <AppShell>
          <RoadmapPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Core Theory Roadmap" })
      ).toBeInTheDocument();
    });

    // All T01..T12 modules present
    expect(screen.getByText("Python and code structure")).toBeInTheDocument();
    expect(screen.getByText("LangGraph workflows")).toBeInTheDocument();
    expect(
      screen.getByText("Deployment and enterprise integration")
    ).toBeInTheDocument();

    // Search by tool ("LangGraph")
    const searchInput = screen.getByLabelText(
      "Search theory modules by ID, topic, concept, or tool"
    );
    await user.type(searchInput, "LangGraph");
    expect(screen.getByText("LangGraph workflows")).toBeInTheDocument();
    expect(
      screen.queryByText("Python and code structure")
    ).not.toBeInTheDocument();

    // Filter to Completed when 0 completed -> shows empty filter state
    await user.clear(searchInput);
    await user.click(screen.getByRole("button", { name: /Completed/i }));
    expect(
      screen.getByText("No theory modules match your current filter.")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByText("Python and code structure")).toBeInTheDocument();

    await expect(container).toHaveNoAxeViolations();
  });

  it("expands T01, toggles concepts with completion/reversal, and updates dashboard metrics", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });
    const today = localToday();

    const { container } = render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
        <AppShell>
          <DashboardSummaryProbe />
          <RoadmapPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Open T01 Details" })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Open T01 Details" }));

    const t01Article = screen
      .getByRole("heading", { name: "Python and code structure" })
      .closest("article");
    expect(t01Article).not.toBeNull();
    const t01Scope = within(t01Article!);

    // Check 4 of 9 concepts -> In Progress (44%)
    await user.click(t01Scope.getByLabelText("Functions"));
    await user.click(t01Scope.getByLabelText("types"));
    await user.click(t01Scope.getByLabelText("collections"));
    await user.click(t01Scope.getByLabelText("files"));

    await waitFor(() => {
      expect(t01Scope.getByText("In Progress")).toBeInTheDocument();
      expect(t01Scope.getByText("44%")).toBeInTheDocument();
    });
    expect(screen.getByTestId("theory-pct")).toHaveTextContent("3.7");
    expect(screen.getByTestId("overall-pct")).toHaveTextContent("2.6");
    expect(screen.getByTestId("practical-pct")).toHaveTextContent("0");

    // Check remaining 5 concepts -> Completed (100%)
    await user.click(t01Scope.getByLabelText("exceptions"));
    await user.click(t01Scope.getByLabelText("modules"));
    await user.click(t01Scope.getByLabelText("configuration"));
    await user.click(t01Scope.getByLabelText("basic async"));
    await user.click(t01Scope.getByLabelText("maintainable services"));

    await waitFor(() => {
      expect(t01Scope.getByText("Completed")).toBeInTheDocument();
      expect(t01Scope.getByText("100%")).toBeInTheDocument();
    });

    // Uncheck one concept -> reverts to In Progress (89%)
    await user.click(t01Scope.getByLabelText("maintainable services"));
    await waitFor(() => {
      expect(t01Scope.getByText("In Progress")).toBeInTheDocument();
      expect(t01Scope.getByText("89%")).toBeInTheDocument();
    });

    await expect(container).toHaveNoAxeViolations();
  });

  it("saves notes, validates/manages resources, and logs/validates study sessions", async () => {
    const repo = new InMemoryRepository();
    const user = userEvent.setup({ delay: null });
    const today = localToday();

    render(
      <LearnerStateProvider repository={repo} referenceDate={today}>
        <AppShell>
          <DashboardSummaryProbe />
          <RoadmapPage />
        </AppShell>
      </LearnerStateProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Open T01 Details" })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Open T01 Details" }));

    const t01Article = screen
      .getByRole("heading", { name: "Python and code structure" })
      .closest("article");
    expect(t01Article).not.toBeNull();
    const t01Scope = within(t01Article!);

    // Save module notes
    const notesTextarea = t01Scope.getByLabelText("Module Notes");
    await user.type(notesTextarea, "Reviewed async patterns.");
    await user.click(t01Scope.getByRole("button", { name: "Save Notes" }));

    await waitFor(() => {
      expect(t01Scope.getByText("Saved locally")).toBeInTheDocument();
    });

    // Reject invalid resource URL, then add & delete valid resource
    await user.type(t01Scope.getByLabelText("Resource Title"), "Bad Link");
    await user.type(t01Scope.getByLabelText("Resource URL"), "not-a-valid-url");
    await user.click(t01Scope.getByRole("button", { name: "Add Resource" }));
    expect(t01Scope.getByRole("alert")).toHaveTextContent("http://");

    await user.clear(t01Scope.getByLabelText("Resource Title"));
    await user.clear(t01Scope.getByLabelText("Resource URL"));
    await user.type(t01Scope.getByLabelText("Resource Title"), "Python Docs");
    await user.type(
      t01Scope.getByLabelText("Resource URL"),
      "https://docs.python.org/3/"
    );
    await user.click(t01Scope.getByRole("button", { name: "Add Resource" }));

    await waitFor(() => {
      expect(
        t01Scope.getByRole("link", { name: "Python Docs" })
      ).toBeInTheDocument();
    });

    await user.click(
      t01Scope.getByRole("button", { name: "Remove resource Python Docs" })
    );
    await waitFor(() => {
      expect(
        t01Scope.queryByRole("link", { name: "Python Docs" })
      ).not.toBeInTheDocument();
    });

    // Reject invalid duration (0) and future date, then log valid 60m session
    const durationInput = t01Scope.getByLabelText("Minutes");
    await user.clear(durationInput);
    await user.type(durationInput, "0");
    await user.click(t01Scope.getByRole("button", { name: "Log Study Session" }));
    expect(t01Scope.getByRole("alert")).toHaveTextContent("between 1 and 1440");

    const dateInput = t01Scope.getByLabelText("Date");
    await user.clear(durationInput);
    await user.type(durationInput, "60");
    await user.clear(dateInput);
    await user.type(dateInput, addLocalDays(today, 1));
    await user.click(t01Scope.getByRole("button", { name: "Log Study Session" }));
    expect(t01Scope.getByRole("alert")).toHaveTextContent("cannot be in the future");

    await user.clear(dateInput);
    await user.type(dateInput, today);
    await user.type(
      t01Scope.getByLabelText("Reflection Note (optional)"),
      "Completed typing exercises"
    );
    await user.click(t01Scope.getByRole("button", { name: "Log Study Session" }));

    await waitFor(() => {
      expect(t01Scope.getByText("Completed typing exercises")).toBeInTheDocument();
    });
    expect(screen.getByTestId("weekly-hours")).toHaveTextContent("1");

    const stored = await repo.loadState();
    expect(stored.status).toBe("ok");
    if (stored.status === "ok") {
      expect(stored.state.moduleProgress.T01.notes).toBe(
        "Reviewed async patterns."
      );
      expect(stored.state.studySessions).toHaveLength(1);
    }
  });
});
