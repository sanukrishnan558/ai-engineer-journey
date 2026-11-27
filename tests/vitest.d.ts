import "vitest";

interface AxeMatchers<R = unknown> {
  toHaveNoAxeViolations(): Promise<R>;
}

declare module "vitest" {
  interface Assertion<T = unknown> extends AxeMatchers<T> {
    toHaveNoAxeViolations(): Promise<void>;
  }
  interface AsymmetricMatchersContaining {
    toHaveNoAxeViolations(): Promise<unknown>;
  }
}
