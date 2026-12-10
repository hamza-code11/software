
export type ReportPeriod = "today" | "7days" | "30days" | "custom";

export interface ReportSummary {
  totalSales: number;
  totalPurchases: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  invoiceCount: number;
  averageSale: number;
  profitMargin: number;
}

export interface TrendData {
  date: string;
  sales: number;
  purchases: number;
  expenses: number;
}

export interface ProductPerformance {
  id: string;
  name: string;
  sku: string;
  quantitySold: number;
  revenue: number;
  profit: number;
}

export interface CategoryPerformance {
  category: string;
  sales: number;
  percentage: number;
}

export interface CashierPerformance {
  name: string;
  invoices: number;
  sales: number;
  averageSale: number;
}

export interface InventoryReportItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  stockValue: number;
  minimumStock: number;
  expiryDate?: string;
}

export interface PartyBalance {
  id: string;
  name: string;
  phone: string;
  balance: number;
  lastTransaction: string;
}

export interface CashFlowItem {
  category: string;
  inflow: number;
  outflow: number;
}

