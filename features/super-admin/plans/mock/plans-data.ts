import type { Plan, PlanFeatureOption } from "../types/plan";

export const planFeatures: PlanFeatureOption[] = [
  {
    key: "reports",
    label: "Reports & Analytics",
    description: "Access business reports and performance analytics.",
  },
  {
    key: "exports",
    label: "Data Export",
    description: "Export available business data and reports.",
  },
  {
    key: "advanced_inventory",
    label: "Advanced Inventory",
    description: "Access advanced inventory management features.",
  },
  {
    key: "multi_branch",
    label: "Multi-Branch Support",
    description: "Manage multiple business branches.",
  },
  {
    key: "staff_management",
    label: "Staff Management",
    description: "Manage staff accounts and access.",
  },
  {
    key: "customer_management",
    label: "Customer Management",
    description: "Manage customer records and information.",
  },
];

export const initialPlans: Plan[] = [
  {
    id: "PLN-001",
    name: "Starter",
    description: "Essential tools for small businesses getting started.",
    monthlyPrice: 999,
    yearlyPrice: 9990,
    trialDays: 7,
    limits: {
      branches: 1,
      staffAccounts: 2,
      products: 500,
    },
    features: ["customer_management"],
    status: "active",
    createdAt: "2026-10-01",
    updatedAt: "2026-11-20",
  },
  {
    id: "PLN-002",
    name: "Professional",
    description: "More control and flexibility for growing businesses.",
    monthlyPrice: 2499,
    yearlyPrice: 24990,
    trialDays: 14,
    limits: {
      branches: 3,
      staffAccounts: 10,
      products: 5000,
    },
    features: [
      "reports",
      "exports",
      "advanced_inventory",
      "staff_management",
      "customer_management",
    ],
    status: "active",
    createdAt: "2026-10-05",
    updatedAt: "2026-11-25",
  },
  {
    id: "PLN-003",
    name: "Business",
    description: "Complete tools for established multi-branch businesses.",
    monthlyPrice: 4999,
    yearlyPrice: 49990,
    trialDays: 14,
    limits: {
      branches: 10,
      staffAccounts: 30,
      products: null,
    },
    features: [
      "reports",
      "exports",
      "advanced_inventory",
      "multi_branch",
      "staff_management",
      "customer_management",
    ],
    status: "active",
    createdAt: "2026-10-10",
    updatedAt: "2026-12-01",
  },
  {
    id: "PLN-004",
    name: "Enterprise",
    description: "Flexible capacity for larger retail operations.",
    monthlyPrice: 9999,
    yearlyPrice: 99990,
    trialDays: 30,
    limits: {
      branches: null,
      staffAccounts: null,
      products: null,
    },
    features: [
      "reports",
      "exports",
      "advanced_inventory",
      "multi_branch",
      "staff_management",
      "customer_management",
    ],
    status: "inactive",
    createdAt: "2026-10-15",
    updatedAt: "2026-11-15",
  },
];

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatLimit = (value: number | null) =>
  value === null ? "Unlimited" : value.toLocaleString("en-PK");
