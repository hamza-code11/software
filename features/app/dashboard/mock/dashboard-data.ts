import type { DashboardPeriod, KpiMetric, SalesTrendPoint } from "../types/dashboard";

export const kpiMetrics: KpiMetric[] = [
  { label: "Total sales", value: "Rs. 284,650", change: "+12.8%", trend: "up", helper: "vs. previous period" },
  { label: "Total purchases", value: "Rs. 168,420", change: "+8.2%", trend: "up", helper: "vs. previous period" },
  { label: "Current stock value", value: "Rs. 1,245,800", change: "+3.4%", trend: "up", helper: "at purchase cost" },
  { label: "Total customers", value: "1,284", change: "+6.1%", trend: "up", helper: "42 added this month" },
];

const trendData: Record<DashboardPeriod, SalesTrendPoint[]> = {
  today: [
    { label: "9 AM", sales: 8500, purchases: 3200 },
    { label: "10 AM", sales: 12400, purchases: 5400 },
    { label: "11 AM", sales: 9800, purchases: 2100 },
    { label: "12 PM", sales: 18200, purchases: 7600 },
    { label: "1 PM", sales: 14600, purchases: 4300 },
    { label: "2 PM", sales: 22100, purchases: 8900 },
    { label: "3 PM", sales: 19400, purchases: 5100 },
    { label: "4 PM", sales: 26700, purchases: 6400 },
  ],
  "7d": [
    { label: "Mon", sales: 38200, purchases: 21400 },
    { label: "Tue", sales: 42600, purchases: 18800 },
    { label: "Wed", sales: 35400, purchases: 24600 },
    { label: "Thu", sales: 51800, purchases: 27200 },
    { label: "Fri", sales: 46300, purchases: 19300 },
    { label: "Sat", sales: 62400, purchases: 31800 },
    { label: "Sun", sales: 48100, purchases: 25400 },
  ],
  "30d": [
    { label: "Week 1", sales: 218000, purchases: 142000 },
    { label: "Week 2", sales: 246000, purchases: 158000 },
    { label: "Week 3", sales: 231000, purchases: 149000 },
    { label: "Week 4", sales: 284650, purchases: 168420 },
  ],
};

export function getSalesTrend(period: DashboardPeriod) {
  return trendData[period];
}

export const topProducts = [
  { id: "PRD-1042", name: "Premium Basmati Rice", category: "Grocery", quantity: "186 kg", revenue: 55800 },
  { id: "PRD-1028", name: "Cooking Oil 1L", category: "Cooking essentials", quantity: "142 pcs", revenue: 42600 },
  { id: "PRD-1106", name: "Everyday Milk 1L", category: "Dairy", quantity: "128 pcs", revenue: 19200 },
  { id: "PRD-1014", name: "Sugar (Fine)", category: "Grocery", quantity: "96 kg", revenue: 17280 },
];

export const stockAlerts = [
  { id: "STK-021", name: "Tea Whitener 390g", detail: "SKU: TW-390", stock: "4 pcs", threshold: "Min. 12", type: "low" as const },
  { id: "STK-044", name: "Chocolate Cookies", detail: "SKU: CK-220", stock: "6 packs", threshold: "Min. 10", type: "low" as const },
  { id: "STK-058", name: "Packaged Juice 1L", detail: "Batch: JN-241", stock: "Expires in 8 days", threshold: "18 units", type: "expiry" as const },
];

export const recentActivities = [
  { id: "ACT-1", title: "Sale completed", description: "Invoice #INV-2084 · Ali Ahmed", amount: "+ Rs. 4,850", time: "2 min ago", kind: "sale" as const },
  { id: "ACT-2", title: "Purchase received", description: "PO #PUR-0381 · Metro Wholesale", amount: "Rs. 28,400", time: "24 min ago", kind: "purchase" as const },
  { id: "ACT-3", title: "Customer payment", description: "Received from Usman Traders", amount: "+ Rs. 12,000", time: "1 hour ago", kind: "payment" as const },
  { id: "ACT-4", title: "New customer added", description: "Sana Enterprises", amount: "", time: "3 hours ago", kind: "customer" as const },
  { id: "ACT-5", title: "Sale return processed", description: "Invoice #INV-2071 · 2 items", amount: "- Rs. 1,250", time: "4 hours ago", kind: "return" as const },
];

export const businessSummary = [
  { label: "Gross sales", value: "Rs. 284,650" },
  { label: "Purchases", value: "Rs. 168,420" },
  { label: "Operating expenses", value: "Rs. 24,800" },
  { label: "Estimated net profit", value: "Rs. 56,230", emphasis: true },
];

export const invoiceCount = 86;
