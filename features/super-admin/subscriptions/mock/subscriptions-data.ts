import type {
  Subscription,
  SubscriptionStatus,
} from "../types/subscription";

export const subscriptionStatusLabels: Record<
  SubscriptionStatus,
  string
> = {
  active: "Active",
  trial: "Trial",
  past_due: "Past Due",
  cancelled: "Cancelled",
  expired: "Expired",
};

export const subscriptionStatuses = [
  { value: "active", label: "Active" },
  { value: "trial", label: "Trial" },
  { value: "past_due", label: "Past Due" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
] as const;

export const billingCycles = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
] as const;

export const initialSubscriptions: Subscription[] = [
  {
    id: "SUB-2026-001",
    businessId: "BUS-1024",
    businessName: "Al Madina Super Store",
    owner: "Ahmed Khan",
    email: "ahmed@almadina.pk",
    plan: "Business",
    billingCycle: "yearly",
    amount: 24000,
    currency: "PKR",
    status: "active",
    startDate: "2026-01-01",
    renewalDate: "2027-01-01",
    createdAt: "2026-01-01",
    history: [
      {
        plan: "Business",
        date: "2026-01-01",
        description: "Yearly subscription started",
      },
      {
        plan: "Professional",
        date: "2025-07-01",
        description: "Previous plan",
      },
    ],
    payments: [
      {
        reference: "PAY-8001",
        amount: 24000,
        date: "2026-01-01",
        status: "successful",
      },
    ],
  },
  {
    id: "SUB-2026-002",
    businessId: "BUS-1023",
    businessName: "Urban Wear",
    owner: "Usman Ali",
    email: "usman@urbanwear.pk",
    plan: "Professional",
    billingCycle: "monthly",
    amount: 2500,
    currency: "PKR",
    status: "active",
    startDate: "2026-11-25",
    renewalDate: "2026-12-25",
    createdAt: "2026-11-25",
    history: [
      {
        plan: "Professional",
        date: "2026-11-25",
        description: "Monthly subscription started",
      },
    ],
    payments: [
      {
        reference: "PAY-8002",
        amount: 2500,
        date: "2026-11-25",
        status: "successful",
      },
    ],
  },
  {
    id: "SUB-2026-003",
    businessId: "BUS-1022",
    businessName: "Tech Zone Electronics",
    owner: "Bilal Ahmed",
    email: "bilal@techzone.pk",
    plan: "Starter",
    billingCycle: "monthly",
    amount: 1200,
    currency: "PKR",
    status: "trial",
    startDate: "2026-12-01",
    renewalDate: "2026-12-15",
    createdAt: "2026-12-01",
    history: [
      {
        plan: "Starter",
        date: "2026-12-01",
        description: "Trial subscription started",
      },
    ],
    payments: [],
  },
  {
    id: "SUB-2026-004",
    businessId: "BUS-1021",
    businessName: "Glow Cosmetics",
    owner: "Sana Malik",
    email: "sana@glow.pk",
    plan: "Business",
    billingCycle: "monthly",
    amount: 3000,
    currency: "PKR",
    status: "past_due",
    startDate: "2026-10-18",
    renewalDate: "2026-12-08",
    createdAt: "2026-10-18",
    history: [
      {
        plan: "Business",
        date: "2026-10-18",
        description: "Monthly subscription started",
      },
    ],
    payments: [
      {
        reference: "PAY-8004",
        amount: 3000,
        date: "2026-12-08",
        status: "failed",
      },
    ],
  },
  {
    id: "SUB-2026-005",
    businessId: "BUS-1020",
    businessName: "Health Plus Pharmacy",
    owner: "Hassan Raza",
    email: "hassan@healthplus.pk",
    plan: "Professional",
    billingCycle: "yearly",
    amount: 18000,
    currency: "PKR",
    status: "expired",
    startDate: "2025-11-12",
    renewalDate: "2026-11-12",
    createdAt: "2025-11-12",
    history: [
      {
        plan: "Professional",
        date: "2025-11-12",
        description: "Yearly subscription started",
      },
    ],
    payments: [
      {
        reference: "PAY-8005",
        amount: 18000,
        date: "2025-11-12",
        status: "successful",
      },
    ],
  },
  {
    id: "SUB-2026-006",
    businessId: "BUS-1019",
    businessName: "City Mart",
    owner: "Adeel Shah",
    email: "adeel@citymart.pk",
    plan: "Starter",
    billingCycle: "monthly",
    amount: 1200,
    currency: "PKR",
    status: "trial",
    startDate: "2026-12-05",
    renewalDate: "2026-12-19",
    createdAt: "2026-12-05",
    history: [
      {
        plan: "Starter",
        date: "2026-12-05",
        description: "Trial subscription started",
      },
    ],
    payments: [],
  },
  {
    id: "SUB-2026-007",
    businessId: "BUS-1018",
    businessName: "Fashion Avenue",
    owner: "Fatima Noor",
    email: "fatima@fashionavenue.pk",
    plan: "Business",
    billingCycle: "yearly",
    amount: 24000,
    currency: "PKR",
    status: "cancelled",
    startDate: "2026-01-30",
    renewalDate: "2027-01-30",
    createdAt: "2026-01-30",
    history: [
      {
        plan: "Business",
        date: "2026-01-30",
        description: "Yearly subscription started",
      },
      {
        plan: "Business",
        date: "2026-11-20",
        description: "Subscription cancelled",
      },
    ],
    payments: [
      {
        reference: "PAY-8007",
        amount: 24000,
        date: "2026-01-30",
        status: "successful",
      },
    ],
  },
  {
    id: "SUB-2026-008",
    businessId: "BUS-1017",
    businessName: "Smart Gadgets",
    owner: "Hamza Tariq",
    email: "hamza@smartgadgets.pk",
    plan: "Professional",
    billingCycle: "monthly",
    amount: 2500,
    currency: "PKR",
    status: "active",
    startDate: "2026-10-24",
    renewalDate: "2026-12-24",
    createdAt: "2026-10-24",
    history: [
      {
        plan: "Professional",
        date: "2026-10-24",
        description: "Monthly subscription started",
      },
    ],
    payments: [
      {
        reference: "PAY-8008",
        amount: 2500,
        date: "2026-11-24",
        status: "successful",
      },
    ],
  },
];

