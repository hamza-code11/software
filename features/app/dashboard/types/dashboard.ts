export type DashboardPeriod = "today" | "7d" | "30d";

export interface SalesTrendPoint {
  label: string;
  sales: number;
  purchases: number;
}

export interface KpiMetric {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  helper: string;
}
