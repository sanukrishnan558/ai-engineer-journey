import { expect, test, type Page } from "@playwright/test";

const ALL_ROUTES = [
  "/",
  "/roadmap",
  "/projects",
  "/bridges",
  "/analytics",
  "/achievements",
  "/settings",
] as const;

const VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 720, isMobile: true },
  { name: "mobile-375", width: 375, height: 812, isMobile: true },
  { name: "tablet-768", width: 768, height: 1024, isMobile: false },
  { name: "desktop-1280", width: 1280, height: 800, isMobile: false },
] as const;

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

test.describe("Responsive Layout & Keyboard Accessibility", () => {
  for (const vp of VIEWPORTS) {
    test(`renders all 7 routes cleanly without horizontal overflow at ${vp.name}`, async ({
      page,
    }) => {
      const errors = trackErrors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ALL_ROUTES) {
        await page.goto(route);
        await expect(page.getByRole("main")).toBeVisible();
        await expect(page.locator("h1")).toBeVisible();

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(
          overflow.scrollWidth,
          `Horizontal overflow on ${route} at ${vp.name}`
        ).toBeLessThanOrEqual(overflow.innerWidth);
      }

      if (vp.isMobile) {
        await page.goto("/");
        const openMenuBtn = page.getByRole("button", {
          name: "Open navigation menu",
        });
        await expect(openMenuBtn).toBeVisible();
        await openMenuBtn.click();

        const mobileNav = page.getByRole("navigation", {
          name: "Mobile navigation",
        });
        await expect(mobileNav).toBeVisible();

        await mobileNav.getByRole("link", { name: "Theory Roadmap" }).click();
        await expect(
          page.getByRole("heading", { name: "Core Theory Roadmap" })
        ).toBeVisible();

        // Reopen and verify Escape closes mobile drawer
        await page
          .getByRole("button", { name: "Open navigation menu" })
          .click();
        await expect(
          page.getByRole("navigation", { name: "Mobile navigation" })
        ).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(
          page.getByRole("navigation", { name: "Mobile navigation" })
        ).not.toBeVisible();
      } else {
        const sidebarNav = page.getByRole("navigation", {
          name: "Primary sidebar navigation",
        });
        await expect(sidebarNav).toBeVisible();
      }

      expect(errors).toEqual([]);
    });
  }

  test("supports keyboard skip-link navigation and modal focus trapping with Escape restoration", async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Learning Dashboard" })
    ).toBeVisible();

    // First Tab reaches skip-to-main-content link
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");

    // Navigate to /settings and test Reset dialog focus trap & Escape restoration
    await page.goto("/settings");
    const resetTrigger = page.getByRole("button", { name: "Reset Progress" });
    await resetTrigger.focus();
    await expect(resetTrigger).toBeFocused();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", {
      name: "Reset All Learning Progress?",
    });
    await expect(dialog).toBeVisible();

    // Tab through modal controls and verify focus stays trapped inside the dialog
    for (let i = 0; i < 5; i += 1) {
      await page.keyboard.press("Tab");
      const insideDialog = await page.evaluate(() => {
        const dlg = document.querySelector('[role="dialog"]');
        return Boolean(dlg && dlg.contains(document.activeElement));
      });
      expect(insideDialog).toBe(true);
    }

    // Escape closes modal and restores focus to trigger button
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(resetTrigger).toBeFocused();

    expect(errors).toEqual([]);
  });
});
