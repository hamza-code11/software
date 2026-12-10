
import type {
  ReportSummary,
  TrendData,
  ProductPerformance,
  CategoryPerformance,
  CashierPerformance,
  InventoryReportItem,
  PartyBalance,
  CashFlowItem,
} from "../types/report.types";

export const reportSummary: ReportSummary = {
  totalSales: 485000,
  totalPurchases: 278000,
  grossProfit: 142500,
  expenses: 38500,
  netProfit: 104000,
  invoiceCount: 342,
  averageSale: 1418.71,
  profitMargin: 21.44,
};

export const salesTrend: TrendData[] = [
  { date: "Dec 01", sales: 12500, purchases: 7200, expenses: 1100 },
  { date: "Dec 02", sales: 15800, purchases: 9200, expenses: 800 },
  { date: "Dec 03", sales: 11200, purchases: 6800, expenses: 1400 },
  { date: "Dec 04", sales: 18400, purchases: 10500, expenses: 900 },
  { date: "Dec 05", sales: 22100, purchases: 12500, expenses: 1200 },
  { date: "Dec 06", sales: 19500, purchases: 8500, expenses: 700 },
  { date: "Dec 07", sales: 24800, purchases: 14200, expenses: 1600 },
  { date: "Dec 08", sales: 17200, purchases: 9500, expenses: 1100 },
  { date: "Dec 09", sales: 21600, purchases: 11800, expenses: 1300 },
  { date: "Dec 10", sales: 19800, purchases: 10500, expenses: 900 },
];

export const topProducts: ProductPerformance[] = [
  {
    id: "PRD-001",
    name: "Cooking Oil 1L",
    sku: "OIL-001",
    quantitySold: 245,
    revenue: 73500,
    profit: 12250,
  },
  {
    id: "PRD-002",
    name: "Sugar 1kg",
    sku: "SGR-001",
    quantitySold: 218,
    revenue: 32700,
    profit: 6540,
  },
  {
    id: "PRD-003",
    name: "Rice Basmati 5kg",
    sku: "RIC-005",
    quantitySold: 86,
    revenue: 94600,
    profit: 17200,
  },
  {
    id: "PRD-004",
    name: "Milk Pack 1L",
    sku: "MLK-001",
    quantitySold: 194,
    revenue: 38800,
    profit: 5820,
  },
  {
    id: "PRD-005",
    name: "Tea 190g",
    sku: "TEA-190",
    quantitySold: 112,
    revenue: 56000,
    profit: 11200,
  },
];

export const categoryPerformance: CategoryPerformance[] = [
  { category: "Grocery", sales: 185000, percentage: 38 },
  { category: "Beverages", sales: 97000, percentage: 20 },
  { category: "Household", sales: 82500, percentage: 17 },
  { category: "Personal Care", sales: 73000, percentage: 15 },
  { category: "Other", sales: 47500, percentage: 10 },
];

export const cashierPerformance: CashierPerformance[] = [
  {
    name: "Ali Ahmed",
    invoices: 128,
    sales: 185000,
    averageSale: 1445.31,
  },
  {
    name: "Usman Khan",
    invoices: 104,
    sales: 146000,
    averageSale: 1403.85,
  },
  {
    name: "Bilal Hussain",
    invoices: 110,
    sales: 154000,
    averageSale: 1400,
  },
];

export const inventoryReport: InventoryReportItem[] = [
  {
    id: "INV-001",
    name: "Cooking Oil 1L",
    sku: "OIL-001",
    category: "Grocery",
    quantity: 8,
    stockValue: 2000,
    minimumStock: 15,
  },
  {
    id: "INV-002",
    name: "Sugar 1kg",
    sku: "SGR-001",
    category: "Grocery",
    quantity: 45,
    stockValue: 4500,
    minimumStock: 20,
  },
  {
    id: "INV-003",
    name: "Milk Pack 1L",
    sku: "MLK-001",
    category: "Dairy",
    quantity: 12,
    stockValue: 1800,
    minimumStock: 25,
    expiryDate: "2026-12-12",
  },
  {
    id: "INV-004",
    name: "Tea 190g",
    sku: "TEA-190",
    category: "Beverages",
    quantity: 5,
    stockValue: 2500,
    minimumStock: 10,
  },
  {
    id: "INV-005",
    name: "Rice Basmati 5kg",
    sku: "RIC-005",
    category: "Grocery",
    quantity: 32,
    stockValue: 25600,
    minimumStock: 10,
  },
];

export const customerReceivables: PartyBalance[] = [
  {
    id: "CUS-001",
    name: "Ahmed Traders",
    phone: "03001234567",
    balance: 18500,
    lastTransaction: "2026-12-09",
  },
  {
    id: "CUS-002",
    name: "Usman Ahmed",
    phone: "03111234567",
    balance: 12500,
    lastTransaction: "2026-12-08",
  },
  {
    id: "CUS-003",
    name: "Bilal Store",
    phone: "03211234567",
    balance: 8200,
    lastTransaction: "2026-12-07",
  },
];

export const supplierPayables: PartyBalance[] = [
  {
    id: "SUP-001",
    name: "ABC Distributors",
    phone: "03009876543",
    balance: 32000,
    lastTransaction: "2026-12-09",
  },
  {
    id: "SUP-002",
    name: "City Wholesale",
    phone: "03119876543",
    balance: 18500,
    lastTransaction: "2026-12-08",
  },
  {
    id: "SUP-003",
    name: "Fresh Foods Supply",
    phone: "03219876543",
    balance: 12000,
    lastTransaction: "2026-12-06",
  },
];

export const cashFlowData: CashFlowItem[] = [
  { category: "Cash Sales", inflow: 185000, outflow: 0 },
  { category: "Customer Collections", inflow: 45000, outflow: 0 },
  { category: "Supplier Payments", inflow: 0, outflow: 92000 },
  { category: "Expenses", inflow: 0, outflow: 38500 },
  { category: "Cash Deposits", inflow: 0, outflow: 25000 },
];

