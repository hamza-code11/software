
export type BusinessStatus =
  | "active"
  | "trial"
  | "suspended"
  | "closed";

export type BusinessType =
  | "grocery"
  | "clothing"
  | "electronics"
  | "cosmetics"
  | "pharmacy";

export interface Business {
  id: string;
  name: string;
  owner: string;
  email: string;
  phone: string;
  type: BusinessType;
  plan: string;
  status: BusinessStatus;
  registeredAt: string;
  branches: number;
  users: number;
  city: string;
  lastActivity: string;
}
