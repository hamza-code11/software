export interface SyncStatus {
  lastSyncLabel: string;
  pendingCount: number;
}

// Mock data for the UI phase. Replace with the real offline queue state later.
export function useSyncStatus(): SyncStatus {
  return { lastSyncLabel: "2 min ago", pendingCount: 0 };
}
