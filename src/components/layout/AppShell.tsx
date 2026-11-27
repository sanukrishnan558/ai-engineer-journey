"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Compass,
  FolderGit2,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { useLearnerState } from "@/state/learner-state-context";

interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
  },
  {
    href: "/roadmap",
    label: "Theory Roadmap",
    shortLabel: "Theory",
    icon: BookOpen,
  },
  {
    href: "/projects",
    label: "Practical Projects",
    shortLabel: "Projects",
    icon: FolderGit2,
  },
  {
    href: "/bridges",
    label: "Optional Bridges",
    shortLabel: "Bridges",
    icon: Compass,
  },
  {
    href: "/analytics",
    label: "Analytics",
    shortLabel: "Analytics",
    icon: BarChart3,
  },
  {
    href: "/achievements",
    label: "Achievements",
    shortLabel: "XP",
    icon: Trophy,
  },
  {
    href: "/settings",
    label: "Data & Settings",
    shortLabel: "Data",
    icon: Settings,
  },
];

function isRouteActive(pathname: string | null, href: string): boolean {
  if (!pathname) {
    return href === "/";
  }
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SidebarProps {
  readonly pathname: string | null;
  readonly overallCoreProgressPct: number;
  readonly actualWeeklyHours: number;
  readonly weeklyTargetHours: number;
  readonly isHydrated: boolean;
}

export function Sidebar({
  pathname,
  overallCoreProgressPct,
  actualWeeklyHours,
  weeklyTargetHours,
  isHydrated,
}: SidebarProps) {
  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-borderSubtle md:bg-surface/95">
      <div className="flex h-16 items-center gap-3 border-b border-borderSubtle px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-accentTheory/30 bg-accentTheory/15 text-accentTheory">
          <Sparkles className="h-5 w-5" aria-hidden={true} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-textPrimary">
            AI Engineer Journey
          </p>
          <p className="truncate text-xs text-textMuted">Track A Progress</p>
        </div>
      </div>

      <nav
        aria-label="Primary sidebar navigation"
        className="flex-1 space-y-1 px-3 py-4"
      >
        {NAV_ITEMS.map((item) => {
          const active = isRouteActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "border border-accentTheory/30 bg-accentTheory/15 text-textPrimary"
                  : "border border-transparent text-textSecondary hover:bg-elevated hover:text-textPrimary"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? "text-accentTheory" : "text-textMuted"
                }`}
                aria-hidden={true}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-borderSubtle p-4">
        <div className="elevated-surface space-y-2 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-textMuted">Core Progress</span>
            <span className="font-mono font-semibold text-textPrimary">
              {isHydrated ? `${overallCoreProgressPct}%` : "—"}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
            <div
              className="h-full rounded-full bg-accentTheory transition-all duration-300"
              style={{
                width: `${isHydrated ? Math.min(100, Math.max(0, overallCoreProgressPct)) : 0}%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-textMuted">
            <span>Weekly Pace</span>
            <span className="font-mono text-textSecondary">
              {isHydrated
                ? `${actualWeeklyHours.toFixed(1)} / ${weeklyTargetHours.toFixed(1)}h`
                : "—"}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

interface MobileNavProps {
  readonly pathname: string | null;
}

export function MobileNav({ pathname }: MobileNavProps) {
  const [menuState, setMenuState] = useState<{
    readonly open: boolean;
    readonly pathname: string | null;
  }>({ open: false, pathname });

  const menuOpen = menuState.open && menuState.pathname === pathname;

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuState((prev) => ({ ...prev, open: false }));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-borderSubtle bg-surface/95 backdrop-blur md:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-textPrimary"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accentTheory/30 bg-accentTheory/15 text-accentTheory">
            <Sparkles className="h-4 w-4" aria-hidden={true} />
          </span>
          <span className="truncate">AI Engineer Journey</span>
        </Link>

        <button
          type="button"
          onClick={() =>
            setMenuState((prev) => ({
              open: !(prev.open && prev.pathname === pathname),
              pathname,
            }))
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-borderSubtle bg-elevated text-textPrimary hover:border-borderStrong"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden={true} />
          ) : (
            <Menu className="h-5 w-5" aria-hidden={true} />
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-borderSubtle bg-surface px-3 py-3"
        >
          <ul className="grid grid-cols-1 gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuState({ open: false, pathname })}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "border border-accentTheory/30 bg-accentTheory/15 text-textPrimary"
                        : "text-textSecondary hover:bg-elevated hover:text-textPrimary"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-accentTheory" : "text-textMuted"
                      }`}
                      aria-hidden={true}
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function StorageErrorBanner() {
  const {
    storageError,
    persistenceError,
    dismissStorageError,
    clearPersistenceError,
  } = useLearnerState();

  if (!storageError && !persistenceError) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mb-6 rounded-2xl border border-danger/40 bg-danger/10 p-4 text-sm text-textPrimary"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-danger"
            aria-hidden={true}
          />
          <div className="min-w-0 space-y-1">
            <p className="font-semibold text-textPrimary">
              {storageError
                ? "Local Storage Recovery Notice"
                : "Unable to Save Progress"}
            </p>
            <p className="text-textSecondary">
              {storageError?.message ?? persistenceError}
            </p>
            {storageError?.rawBackupHint && (
              <p className="break-all rounded-lg bg-canvas/80 px-2.5 py-1.5 font-mono text-xs text-textMuted">
                Stored payload preview: {storageError.rawBackupHint}
              </p>
            )}
            {storageError && (
              <p className="text-xs text-textSecondary">
                Existing browser storage was preserved. Visit{" "}
                <Link
                  href="/settings"
                  className="font-medium text-accentTheory underline underline-offset-2"
                >
                  Data &amp; Settings
                </Link>{" "}
                to import a backup or confirm a clean reset.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (storageError) {
              dismissStorageError();
            }
            if (persistenceError) {
              clearPersistenceError();
            }
          }}
          className="self-start rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-medium text-textPrimary hover:bg-surface"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

export interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { summary, isHydrated } = useLearnerState();

  return (
    <div className="flex min-h-screen w-full flex-col bg-canvas text-textPrimary md:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-elevated focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-textPrimary"
      >
        Skip to main content
      </a>

      <Sidebar
        pathname={pathname}
        overallCoreProgressPct={summary.overallCoreProgressPct}
        actualWeeklyHours={summary.actualWeeklyHours}
        weeklyTargetHours={summary.weeklyTargetHours}
        isHydrated={isHydrated}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileNav pathname={pathname} />

        <main
          id="main-content"
          tabIndex={-1}
          aria-busy={!isHydrated}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <StorageErrorBanner />
          {isHydrated ? (
            children
          ) : (
            <div
              role="status"
              aria-label="Loading learning progress"
              className="space-y-4"
            >
              <div className="h-8 w-56 animate-pulse rounded-xl bg-surface" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="h-32 animate-pulse rounded-2xl bg-surface" />
                <div className="h-32 animate-pulse rounded-2xl bg-surface" />
                <div className="h-32 animate-pulse rounded-2xl bg-surface" />
                <div className="h-32 animate-pulse rounded-2xl bg-surface" />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
