"use client";

import { RefreshCw, Wifi, WifiOff } from "lucide-react";
import { useSyncStatus } from "@/features/app/settings/hooks/use-sync-status";
import { useOnlineStatus } from "@/lib/use-online-status";
import styles from "./ConnectionStatus.module.css";

export function ConnectionStatus() {
  const isOnline = useOnlineStatus();
  const { lastSyncLabel, pendingCount } = useSyncStatus();

  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <span className={styles.pill} data-online={isOnline}>
        {isOnline ? (
          <Wifi size={14} aria-hidden />
        ) : (
          <WifiOff size={14} aria-hidden />
        )}
        {isOnline ? "Online" : "Offline"}
      </span>
      <span className={styles.sync}>
        <RefreshCw size={12} aria-hidden />
        Last sync {lastSyncLabel}
        {pendingCount > 0 ? (
          <span className={styles.pending}>{pendingCount} pending</span>
        ) : null}
      </span>
    </div>
  );
}
