
export type SyncStatus = "Synced" | "Pending" | "Failed" | "Syncing";

export type OperationType =
  | "Sale"
  | "Customer Payment"
  | "Purchase"
  | "Expense"
  | "Stock Adjustment";

export interface SyncOperation {
  id: string;
  reference: string;
  type: OperationType;
  description: string;
  createdAt: string;
  status: SyncStatus;
  attempts: number;
  error?: string;
}

export interface BackupRecord {
  id: string;
  name: string;
  size: string;
  createdAt: string;
  status: "Completed" | "Failed";
  createdBy: string;
}

export type SyncFilter = "all" | "Pending" | "Failed" | "Synced";

