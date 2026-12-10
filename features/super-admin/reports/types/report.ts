
export type ReportPlan = "all" | "starter" | "growth" | "enterprise";

export type ReportDateRange = "7d" | "30d" | "90d" | "12m";

export type BusinessTrend = {
  date: string;
  registrations: number;
  activeBusinesses: number;
};

export type RevenueTrend = {
  date: string;
  revenue: number;
};

export type SubscriptionDistribution = {
  plan: string;
  subscriptions: number;
  percentage: number;
  revenue: number;
};

export type ReportSummary = {
  totalRegistrations: number;
  activeBusinesses: number;
  totalRevenue: number;
  renewalsDue: number;
  expiredSubscriptions: number;
  cancelledSubscriptions: number;
  churnRate: number;
};

export type RenewalRecord = {
  id: string;
  businessName: string;
  plan: string;
  renewalDate: string;
  amount: number;
  status: "upcoming" | "expired" | "cancelled";
};

