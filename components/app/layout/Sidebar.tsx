"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight, Store, X } from "lucide-react";
import { useUIStore } from "@/store/ui-store";
import { NAV_ITEMS } from "./nav-config";
import styles from "./Sidebar.module.css";

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUIStore((state) => state.sidebarCollapsed);
  const mobileOpen = useUIStore((state) => state.mobileSidebarOpen);
  const toggleCollapsed = useUIStore((state) => state.toggleSidebarCollapsed);
  const closeMobile = useUIStore((state) => state.closeMobileSidebar);

  return (
    <aside
      id="app-sidebar"
      className={styles.sidebar}
      data-collapsed={collapsed}
      data-open={mobileOpen}
      aria-label="Main navigation"
    >
      <div className={styles.brand}>
        <span className={styles.logo}>
          <Store size={18} aria-hidden />
        </span>
        <span className={styles.brandName}>RetailOS</span>
        <button
          type="button"
          className={styles.closeButton}
          onClick={closeMobile}
          aria-label="Close menu"
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      <nav className={styles.nav}>
        <ul className={styles.list}>
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.link}
                  data-active={isActive}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} aria-hidden />
                  <span className={styles.label}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.collapseButton}
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronsRight size={18} aria-hidden />
          ) : (
            <ChevronsLeft size={18} aria-hidden />
          )}
          <span className={styles.label}>Collapse</span>
        </button>
      </div>
    </aside>
  );
}
