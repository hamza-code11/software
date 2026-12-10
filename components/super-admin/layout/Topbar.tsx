"use client";

import { Bell, Menu, Search } from "lucide-react";

import { IconButton } from "@/components/app/shared/IconButton";
import { ThemeToggle } from "@/components/app/layout/ThemeToggle";
import { useUIStore } from "@/store/ui-store";

import styles from "./Topbar.module.css";

export function Topbar() {
  const openMobileSidebar = useUIStore(
    (state) => state.openMobileSidebar
  );

  return (
    <header className={styles.topbar}>
      <div className={styles.menuSlot}>
        <IconButton
          label="Open menu"
          onClick={openMobileSidebar}
        >
          <Menu size={20} aria-hidden />
        </IconButton>
      </div>

      <div className={styles.search}>
        <Search
          size={16}
          aria-hidden
          className={styles.searchIcon}
        />

        <input
          type="search"
          className={styles.searchInput}
          placeholder="Search businesses, users, subscriptions..."
          aria-label="Global platform search"
        />
      </div>

      <div className={styles.actions}>
        <ThemeToggle />

        <IconButton label="Notifications">
          <Bell size={18} aria-hidden />
          <span className={styles.badge}>3</span>
        </IconButton>

        <div className={styles.user}>
          <span className={styles.avatar} aria-hidden>
            SA
          </span>

          <span className={styles.userText}>
            <span className={styles.userName}>
              Super Admin
            </span>

            <span className={styles.userRole}>
              Platform Owner
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
