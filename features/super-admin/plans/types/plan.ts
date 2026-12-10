export type PlanStatus = "active" | "inactive";

export type PlanFeature = {
  key: string;
  label: string;
};

export type Plan = {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  trialDays: number;
  limits: {
    branches: number | null;
    staffAccounts: number | null;
    products: number | null;
  };
  features: string[];
  status: PlanStatus;
  createdAt: string;
  updatedAt: string;
};

export type PlanFormData = {
  name: string;
  description: string;
  monthlyPrice: string;
  yearlyPrice: string;
  trialDays: string;
  branches: string;
  staffAccounts: string;
  products: string;
  features: string[];
};

export type PlanFeatureOption = {
  key: string;
  label: string;
  description: string;
};

export type PlanBillingInterval = "monthly" | "yearly";
