import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";
import { cleanup } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, expect } from "vitest";

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = ResizeObserverMock;
}

if (typeof HTMLElement !== "undefined" && !HTMLElement.prototype.scrollIntoView) {
  HTMLElement.prototype.scrollIntoView = () => {};
}

export async function runAxeCheck(container: HTMLElement): Promise<axe.AxeResults> {
  return axe.run(container, {
    rules: {
      // JSDOM does not compute CSS layout colors; contrast is enforced via design tokens + Playwright checks.
      "color-contrast": { enabled: false },
    },
  });
}

expect.extend({
  async toHaveNoAxeViolations(received: HTMLElement) {
    const results = await runAxeCheck(received);
    const pass = results.violations.length === 0;
    return {
      pass,
      message: () =>
        pass
          ? "Expected element to have accessibility violations, but found none."
          : `Found ${results.violations.length} accessibility violations:\n${results.violations
              .map((v) => `- ${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(", ")).join("; ")})`)
              .join("\n")}`,
    };
  },
});

afterEach(() => {
  cleanup();
});
