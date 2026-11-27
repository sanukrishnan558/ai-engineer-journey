import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { LearnerStateProvider } from "@/state/learner-state-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Engineer Journey — Track A Progress Tracker",
  description:
    "Local-first AI engineering learning tracker for Track A Theory Modules (T01–T12), Optional Bridges (B01–B04), and Progressive Practical Projects (P01–P05).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-canvas font-sans text-textPrimary antialiased">
        <LearnerStateProvider>
          <AppShell>{children}</AppShell>
        </LearnerStateProvider>
      </body>
    </html>
  );
}
