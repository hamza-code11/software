export type SaleStatus = "Completed" | "Partial" | "Unpaid" | "Returned";

export type PaymentStatus = "All" | "Paid" | "Partial" | "Unpaid";

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: string;
  customer: string;
  cashier: string;
  items: number;
  total: number;
  paid: number;
  due: number;
  paymentMethod: string;
  status: SaleStatus;
}

export interface SalesSummary {
  totalSales: number;
  collected: number;
  outstanding: number;
  totalReturns: number;
}
