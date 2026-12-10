
export type CashTransactionType =
  | "Cash Sale"
  | "Customer Collection"
  | "Supplier Payment"
  | "Expense"
  | "Cash Deposit"
  | "Cash Withdrawal"
  | "Cash Adjustment";

export type CashDirection = "in" | "out";

export type CashSessionStatus = "Open" | "Closed";

export interface CashTransaction {
  id: string;
  reference: string;
  date: string;
  type: CashTransactionType;
  direction: CashDirection;
  description: string;
  party: string;
  amount: number;
  createdBy: string;
}

export interface CashSession {
  id: string;
  openedAt: string;
  openedBy: string;
  openingBalance: number;
  status: CashSessionStatus;
  closedAt?: string;
  actualClosingBalance?: number;
  expectedClosingBalance?: number;
  difference?: number;
}

export interface CashSummary {
  totalCashIn: number;
  totalCashOut: number;
  netCashFlow: number;
  expectedBalance: number;
}


