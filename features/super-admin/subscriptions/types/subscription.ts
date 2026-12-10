export type SubscriptionStatus =
  | "active"
  | "trial"
  | "past_due"
  | "cancelled"
  | "expired";

export type BillingCycle = "monthly" | "yearly";

export interface SubscriptionHistory {
  plan: string;
  date: string;
  description: string;
}

export interface SubscriptionPayment {
  reference: string;
  amount: number;
  date: string;
  status: "successful" | "pending" | "failed";
}

export interface Subscription {
  id: string;
  businessId: string;
  businessName: string;
  owner: string;
  email: string;
  plan: string;
  billingCycle: BillingCycle;
  amount: number;
  currency: "PKR";
  status: SubscriptionStatus;
  startDate: string;
  renewalDate: string;
  createdAt: string;
  history: SubscriptionHistory[];
  payments: SubscriptionPayment[];
}

