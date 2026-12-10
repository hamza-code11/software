
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/store/ui-store";
import styles from "./AppShell.module.css";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();

  const collapsed = useUIStore((state) => state.sidebarCollapsed);
  const mobileOpen = useUIStore((state) => state.mobileSidebarOpen);
  const closeMobileSidebar = useUIStore(
    (state) => state.closeMobileSidebar
  );

  // Close mobile sidebar whenever the route changes.
  useEffect(() => {
    closeMobileSidebar();
  }, [pathname, closeMobileSidebar]);

  // Close mobile sidebar with Escape key.
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobileSidebar();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, closeMobileSidebar]);

  return (
    <div className={styles.shell} data-collapsed={collapsed}>
      <Sidebar />

      <div className={styles.main}>
        <Topbar />

        <main id="main-content" className={styles.content}>
          {children}
        </main>
      </div>

      <div
        className={styles.overlay}
        data-open={mobileOpen}
        onClick={closeMobileSidebar}
        aria-hidden="true"
      />
    </div>
  );
}

