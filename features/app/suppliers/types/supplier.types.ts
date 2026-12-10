
export type SupplierStatus = "Active" | "Inactive";
export type SupplierPaymentMethod = "Cash" | "Bank" | "Card";
export type SupplierPaymentStatus = "Paid" | "Partial" | "Unpaid";

export interface SupplierPurchase {
  id: string;
  invoiceNumber: string;
  date: string;
  total: number;
  paid: number;
  due: number;
  status: SupplierPaymentStatus;
}

export interface SupplierPayment {
  id: string;
  receiptNumber: string;
  date: string;
  amount: number;
  method: SupplierPaymentMethod;
  note?: string;
}

export interface SupplierLedgerEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  openingBalance: number;
  totalPurchases: number;
  totalPaid: number;
  outstanding: number;
  status: SupplierStatus;
  createdAt: string;
  purchases: SupplierPurchase[];
  payments: SupplierPayment[];
  ledger: SupplierLedgerEntry[];
}

export interface SupplierFormValues {
  name: string;
  phone: string;
  email: string;
  address: string;
  openingBalance: string;
}


