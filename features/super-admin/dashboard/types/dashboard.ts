
export interface PlatformMetric {
  label: string;
  value: string;
  helper: string;
  trend?: string;
  tone: "green" | "blue" | "orange" | "red";
}

export interface RegistrationPoint {
  month: string;
  businesses: number;
}

export interface PlanDistribution {
  plan: string;
  businesses: number;
  color: string;
}

export type BusinessStatus = "active" | "trial" | "suspended";

export interface RecentBusiness {
  id: string;
  name: string;
  owner: string;
  plan: string;
  registeredAt: string;
  status: BusinessStatus;
}

export interface PlatformAlert {
  id: string;
  type: "danger" | "warning" | "info";
  title: string;
  description: string;
  time: string;
}

export interface PlatformActivity {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
}

