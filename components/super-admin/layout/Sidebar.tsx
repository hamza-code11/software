"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronsLeft,
  ChevronsRight,
  ShieldCheck,
  X,
} from "lucide-react";

import { useUIStore } from "@/store/ui-store";
import { SUPER_ADMIN_NAV_ITEMS } from "./nav-config";

import styles from "./Sidebar.module.css";

export function Sidebar() {
  const pathname = usePathname();

  const collapsed = useUIStore(
    (state) => state.sidebarCollapsed
  );

  const mobileOpen = useUIStore(
    (state) => state.mobileSidebarOpen
  );

  const toggleCollapsed = useUIStore(
    (state) => state.toggleSidebarCollapsed
  );

  const closeMobile = useUIStore(
    (state) => state.closeMobileSidebar
  );

  return (
    <aside
      id="super-admin-sidebar"
      className={styles.sidebar}
      data-collapsed={collapsed}
      data-open={mobileOpen}
      aria-label="Super Admin navigation"
    >
      {/* Brand */}
      <div className={styles.brand}>
        <span className={styles.logo}>
          <ShieldCheck size={19} aria-hidden />
        </span>

        <span className={styles.brandContent}>
          <span className={styles.brandName}>RetailOS</span>
          <span className={styles.brandLabel}>SUPER ADMIN</span>
        </span>

        <button
          type="button"
          className={styles.closeButton}
          onClick={closeMobile}
          aria-label="Close menu"
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        <p className={styles.sectionLabel}>
          PLATFORM MANAGEMENT
        </p>

        <ul className={styles.list}>
          {SUPER_ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/super-admin"
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.link}
                  data-active={isActive}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  onClick={closeMobile}
                >
                  <Icon size={18} aria-hidden />

                  <span className={styles.label}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        <button
          type="button"
          className={styles.collapseButton}
          onClick={toggleCollapsed}
          aria-label={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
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
