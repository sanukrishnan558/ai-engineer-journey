import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

function trackRuntimeErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

function getLocalDateOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

test.describe("AI Engineer Journey — Full End-to-End Learning Journeys", () => {
  test("verifies clean initial state and Optional Bridges isolation across navigation", async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Learning Dashboard" })
    ).toBeVisible();

    // Clean initial state assertions
    await expect(
      page.getByRole("progressbar", { name: "Overall Core Progress" })
    ).toHaveAttribute("aria-valuenow", "0");
    await expect(
      page.getByRole("progressbar", { name: "Core Theory (T01–T12)" })
    ).toHaveAttribute("aria-valuenow", "0");
    await expect(
      page.getByRole("progressbar", { name: "Practical Projects (P01–P05)" })
    ).toHaveAttribute("aria-valuenow", "0");

    const weeklyPace = page.getByRole("region", { name: "Weekly Study Pace" });
    await expect(weeklyPace).toContainText("4.0 hours");
    await expect(weeklyPace).toContainText("0.0 hours");

    const gamificationCard = page.getByRole("region", {
      name: "XP, Achievements & Study Streak",
    });
    await expect(gamificationCard).toContainText("Level 1");
    await expect(gamificationCard).toContainText("0 XP");
    await expect(gamificationCard).toContainText("0 / 12");
    await expect(gamificationCard).toContainText("0d");

    // Navigate to Optional Bridges and complete B01
    await page
      .getByRole("link", { name: "Optional Bridges", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Optional Prerequisite Bridges" })
    ).toBeVisible();
    await expect(
      page.getByText(
        "Kubernetes, Terraform and MCP/connectors when the project requires them."
      )
    ).toBeVisible();

    await page.getByRole("button", { name: "Open B01 Details" }).click();
    const b01Card = page.locator("article", { hasText: "Python refresh" });
    await b01Card.getByLabel("Functions").check();
    await b01Card.getByLabel("collections").check();
    await b01Card.getByLabel("file handling").check();
    await b01Card
      .getByLabel("errors needed for the shared AI examples")
      .check();

    await expect(b01Card).toContainText("Completed");
    await expect(b01Card).toContainText("100%");

    // Return to Dashboard: Bridges updates (25% Refresher), Core metrics stay 0%
    await page.getByRole("link", { name: "Dashboard" }).click();
    await expect(
      page.getByRole("progressbar", { name: "Overall Core Progress" })
    ).toHaveAttribute("aria-valuenow", "0");
    await expect(
      page.getByRole("region", {
        name: "Optional Prerequisite Bridges (B01–B04)",
      })
    ).toContainText("25% Refresher");

    // Achievements reflects Bridge Builder (65 XP, 1/12)
    await page.getByRole("link", { name: "Achievements", exact: true }).click();
    await expect(page.getByText("65 Total XP")).toBeVisible();
    await expect(page.getByText("1 / 12")).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("persists Theory Roadmap, Practical Projects, and anti-duplication XP across browser reload", async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);

    await page.goto("/roadmap");
    await page.getByRole("button", { name: "Open T01 Details" }).click();

    const t01Card = page.locator("article", {
      hasText: "Python and code structure",
    });

    // Check 3 concepts -> 33% In Progress
    await t01Card.getByLabel("Functions").check();
    await t01Card.getByLabel("types").check();
    await t01Card.getByLabel("collections").check();
    await expect(t01Card).toContainText("33%");

    // Toggle T01.c1 off and back on multiple times -> never duplicates XP
    await t01Card.getByLabel("Functions").uncheck();
    await t01Card.getByLabel("Functions").check();
    await t01Card.getByLabel("Functions").uncheck();
    await t01Card.getByLabel("Functions").check();

    // Save notes, add/remove resource link, log 90m study session
    await t01Card
      .getByLabel("Module Notes")
      .fill("Persisted Python module structure notes.");
    await t01Card.getByRole("button", { name: "Save Notes" }).click();
    await expect(t01Card.getByText("Saved locally")).toBeVisible();

    await t01Card.getByLabel("Resource Title").fill("Python Official Docs");
    await t01Card
      .getByLabel("Resource URL")
      .fill("https://docs.python.org/3/");
    await t01Card.getByRole("button", { name: "Add Resource" }).click();
    await expect(
      t01Card.getByRole("link", { name: "Python Official Docs" })
    ).toBeVisible();

    await t01Card.getByLabel("Minutes").fill("90");
    await t01Card
      .getByLabel("Reflection Note (optional)")
      .fill("Built typed config helper");
    await t01Card.getByRole("button", { name: "Log Study Session" }).click();
    await expect(
      t01Card.getByText("Built typed config helper")
    ).toBeVisible();

    // Verify XP on Achievements: 3 * 15 (45) + floor(90/5) (18) = 63 XP, 2/12 unlocked
    await page.getByRole("link", { name: "Achievements" }).click();
    await expect(page.getByText("63 Total XP")).toBeVisible();
    await expect(page.getByText("2 / 12")).toBeVisible();

    // Practical Projects remain 0% until explicitly verified
    await page.getByRole("link", { name: "Practical Projects" }).click();
    const p01Card = page.locator("article", { hasText: "Backend API service" });
    await expect(p01Card).toContainText("Not Started");
    await expect(p01Card).toContainText("0%");

    await page.getByRole("button", { name: "Open P01 Details" }).click();
    await p01Card.getByLabel("Routes validate input").check();
    await p01Card.getByLabel("database queries are parameterized").check();
    await p01Card
      .getByLabel("unit and API tests cover success and failure")
      .check();
    await expect(p01Card).toContainText("Completed");
    await expect(p01Card).toContainText("100%");

    // Reverse 1 check -> reverts to In Progress (67%)
    await p01Card
      .getByLabel("unit and API tests cover success and failure")
      .uncheck();
    await expect(p01Card).toContainText("In Progress");
    await expect(p01Card).toContainText("67%");

    // Reject invalid GitHub URL, then save valid GitHub URL + evidence
    await p01Card.getByLabel("GitHub / Repository URL").fill("invalid-url");
    await p01Card.getByRole("button", { name: "Save Project Details" }).click();
    await expect(p01Card.getByRole("alert")).toContainText("http://");

    await p01Card
      .getByLabel("GitHub / Repository URL")
      .fill("https://github.com/example/ticket-api");
    await p01Card
      .getByLabel("Verification Evidence Summary")
      .fill("Pytest suite verified parameterized SQL and 422 validation.");
    await p01Card.getByRole("button", { name: "Save Project Details" }).click();
    await expect(
      p01Card.getByRole("link", { name: "Open repository" })
    ).toBeVisible();

    // Full browser reload -> IndexedDB persistence survives intact
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Progressive Practical Projects" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Open P01 Details" }).click();
    await expect(p01Card).toContainText("67%");
    await expect(
      p01Card.getByRole("link", { name: "Open repository" })
    ).toHaveAttribute("href", "https://github.com/example/ticket-api");

    // Dashboard reflects combined progress & weekly hours
    await page.getByRole("link", { name: "Dashboard" }).click();
    await expect(
      page.getByRole("progressbar", { name: "Overall Core Progress" })
    ).toHaveAttribute("aria-valuenow", "5.9");
    await expect(
      page.getByRole("region", { name: "Weekly Study Pace" })
    ).toContainText("1.5 hours");

    expect(errors).toEqual([]);
  });

  test("tracks streaks, renders Analytics history filters, and updates on session deletion", async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);
    const today = getLocalDateOffset(0);
    const yesterday = getLocalDateOffset(-1);

    // Log study sessions across yesterday & today to create a 2-day streak
    await page.goto("/roadmap");
    await page.getByRole("button", { name: "Open T01 Details" }).click();
    const t01Card = page.locator("article", {
      hasText: "Python and code structure",
    });

    await t01Card.getByLabel("Date").fill(yesterday);
    await t01Card.getByLabel("Minutes", { exact: true }).fill("30");
    await t01Card
      .getByLabel("Reflection Note (optional)")
      .fill("Yesterday session");
    await t01Card.getByRole("button", { name: "Log Study Session" }).click();
    await expect(t01Card.getByText("Yesterday session")).toBeVisible();

    await t01Card.getByLabel("Date").fill(today);
    await t01Card.getByLabel("Minutes", { exact: true }).fill("60");
    await t01Card
      .getByLabel("Reflection Note (optional)")
      .fill("Today theory session");
    await t01Card.getByRole("button", { name: "Log Study Session" }).click();
    await expect(t01Card.getByText("Today theory session")).toBeVisible();

    // Log a Practical Project session
    await page.getByRole("link", { name: "Practical Projects" }).click();
    await page.getByRole("button", { name: "Open P01 Details" }).click();
    const p01Card = page.locator("article", { hasText: "Backend API service" });
    await p01Card.getByLabel("Minutes").fill("45");
    await p01Card
      .getByLabel("Reflection Note (optional)")
      .fill("Today project session");
    await p01Card.getByRole("button", { name: "Log Study Session" }).click();
    await expect(p01Card.getByText("Today project session")).toBeVisible();

    // Verify 2-day streak on Achievements
    await page.getByRole("link", { name: "Achievements" }).click();
    await expect(page.getByText("2d")).toBeVisible();
    await expect(page.getByText("(best 2d)")).toBeVisible();

    // Inspect Analytics, filter Learning History, and delete P01 session
    await page.getByRole("link", { name: "Analytics" }).click();
    const main = page.getByRole("main");
    await expect(main).toContainText("2.25 hrs");

    const historyList = main.getByRole("list", {
      name: "Recorded study sessions history",
    });
    await expect(historyList.getByRole("listitem")).toHaveCount(3);

    await main.getByRole("button", { name: "Practical Projects" }).click();
    await expect(historyList.getByRole("listitem")).toHaveCount(1);

    await main
      .getByRole("button", {
        name: `Delete study session on ${today} for P01`,
      })
      .click();

    await main.getByRole("button", { name: "All Tracks" }).click();
    await expect(historyList.getByRole("listitem")).toHaveCount(2);
    await expect(main).toContainText("1.5 hrs");

    await page.reload();
    await expect(
      page.getByRole("main").getByRole("list", {
        name: "Recorded study sessions history",
      }).getByRole("listitem")
    ).toHaveCount(2);

    expect(errors).toEqual([]);
  });

  test("supports JSON Export, invalid import rejection, confirmed Reset, and Import Preview restoration", async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);

    // Seed T01 progress and custom weekly target
    await page.goto("/roadmap");
    await page.getByRole("button", { name: "Open T01 Details" }).click();
    const t01Card = page.locator("article", {
      hasText: "Python and code structure",
    });
    await t01Card.getByLabel("Functions").check();
    await t01Card.getByLabel("types").check();
    await t01Card.getByLabel("Module Notes").fill("Backup restore test note");
    await t01Card.getByRole("button", { name: "Save Notes" }).click();
    await expect(t01Card.getByText("Saved locally")).toBeVisible();

    await page.getByRole("link", { name: "Data & Settings" }).click();
    await page.getByLabel("Weekly Target (hours)").fill("6");
    await page.getByRole("button", { name: "Save Weekly Target" }).click();
    await expect(
      page.getByText(/Weekly target updated to 6.0/)
    ).toBeVisible();

    // 1. Export JSON backup
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export JSON Backup" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(
      /^ai-engineer-journey-backup-\d{4}-\d{2}-\d{2}\.json$/
    );
    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();
    const exportedJsonText = readFileSync(downloadPath!, "utf-8");

    // 2. Reject invalid JSON & unsupported schemaVersion without altering state
    const fileInput = page.locator("#backup-file-input");
    const validationAlert = page
      .getByRole("main")
      .getByRole("alert")
      .filter({ hasText: "Backup Validation Failed" });
    await fileInput.setInputFiles({
      name: "corrupted.json",
      mimeType: "application/json",
      buffer: Buffer.from("{not-json", "utf-8"),
    });
    await expect(validationAlert).toContainText("Invalid JSON syntax");

    const v99Payload = JSON.stringify({
      ...JSON.parse(exportedJsonText),
      schemaVersion: 99,
    });
    await fileInput.setInputFiles({
      name: "unsupported-v99.json",
      mimeType: "application/json",
      buffer: Buffer.from(v99Payload, "utf-8"),
    });
    await expect(validationAlert).toContainText(
      "Unsupported backup schema version"
    );

    // 3. Reset Progress: Cancel preserves state, Confirm resets to 0%
    await page.getByRole("button", { name: "Reset Progress" }).click();
    const resetDialog = page.getByRole("dialog", {
      name: "Reset All Learning Progress?",
    });
    await resetDialog.getByRole("button", { name: "Cancel" }).click();
    await expect(resetDialog).not.toBeVisible();
    await expect(page.getByRole("main")).toContainText("1.3%");

    await page.getByRole("button", { name: "Reset Progress" }).click();
    await page
      .getByRole("dialog", { name: "Reset All Learning Progress?" })
      .getByRole("button", { name: "Confirm Reset Progress" })
      .click();
    await expect(page.getByRole("main")).toContainText("0%");

    await page.reload();
    await expect(page.getByRole("main")).toContainText("0%");

    // 4. Import Preview: Cancel leaves 0%, Confirm restores 100% of state across reload
    await fileInput.setInputFiles({
      name: "restore.json",
      mimeType: "application/json",
      buffer: Buffer.from(exportedJsonText, "utf-8"),
    });
    const previewDialog = page.getByRole("dialog", {
      name: "Import Backup Preview",
    });
    await expect(previewDialog).toContainText("1.3%");
    await previewDialog.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("main")).toContainText("0%");

    await fileInput.setInputFiles({
      name: "restore.json",
      mimeType: "application/json",
      buffer: Buffer.from(exportedJsonText, "utf-8"),
    });
    await page
      .getByRole("dialog", { name: "Import Backup Preview" })
      .getByRole("button", { name: "Confirm Import & Replace" })
      .click();

    await expect(page.getByRole("main")).toContainText("1.3%");
    await page.reload();
    await expect(page.getByLabel("Weekly Target (hours)")).toHaveValue("6");

    await page.getByRole("link", { name: "Theory Roadmap" }).click();
    await page.getByRole("button", { name: "Open T01 Details" }).click();
    await expect(page.getByLabel("Module Notes")).toHaveValue(
      "Backup restore test note"
    );

    expect(errors).toEqual([]);
  });
});
