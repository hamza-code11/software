
export type ExpenseCategory =
  | "Rent"
  | "Electricity"
  | "Salary"
  | "Transport"
  | "Packaging"
  | "Maintenance"
  | "Other";

export type ExpensePaymentMethod = "Cash" | "Bank" | "Card";

export interface Expense {
  id: string;
  reference: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paymentMethod: ExpensePaymentMethod;
  note?: string;
  attachmentName?: string;
  createdAt: string;
}

export interface ExpenseFormValues {
  title: string;
  category: ExpenseCategory;
  amount: string;
  date: string;
  paymentMethod: ExpensePaymentMethod;
  note: string;
  attachmentName: string;
}

