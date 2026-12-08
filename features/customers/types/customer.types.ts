export type CustomerStatus = "Active" | "Inactive";

export type LedgerEntryType =
  | "Sale"
  | "Payment"
  | "Return"
  | "Opening Balance";

export interface CustomerSale {
  id: string;
  invoiceNumber: string;
  date: string;
  total: number;
  paid: number;
  due: number;
  status: "Paid" | "Partial" | "Unpaid";
}

export interface CustomerPayment {
  id: string;
  receiptNumber: string;
  date: string;
  amount: number;
  method: "Cash" | "Bank" | "Card";
  note?: string;
}

export interface CustomerLedgerEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  type: LedgerEntryType;
  debit: number;
  credit: number;
  balance: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  openingBalance: number;
  creditLimit: number;
  totalSales: number;
  totalPaid: number;
  outstanding: number;
  status: CustomerStatus;
  createdAt: string;
  sales: CustomerSale[];
  payments: CustomerPayment[];
  ledger: CustomerLedgerEntry[];
}

export interface CustomerFormValues {
  name: string;
  phone: string;
  email: string;
  address: string;
  openingBalance: string;
  creditLimit: string;
}
