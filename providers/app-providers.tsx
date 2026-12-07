"use client";

import { QueryProvider } from "./query-provider";
import { ThemeSync } from "./theme-sync";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <ThemeSync />
      {children}
    </QueryProvider>
  );
}
