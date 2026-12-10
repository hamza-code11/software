
import type {
  PlatformMetric,
  RegistrationPoint,
  PlanDistribution,
  RecentBusiness,
  PlatformAlert,
  PlatformActivity,
} from "../types/dashboard";

export const platformMetrics: PlatformMetric[] = [
  {
    label: "Total businesses",
    value: "1,248",
    helper: "All registered businesses",
    trend: "+12.8%",
    tone: "green",
  },
  {
    label: "Active businesses",
    value: "986",
    helper: "Currently active accounts",
    trend: "+8.4%",
    tone: "blue",
  },
  {
    label: "Trial businesses",
    value: "184",
    helper: "Currently on free trial",
    trend: "+5.2%",
    tone: "orange",
  },
  {
    label: "Suspended businesses",
    value: "78",
    helper: "Accounts with restricted access",
    tone: "red",
  },
];

export const subscriptionSummary = [
  {
    label: "Active subscriptions",
    value: "986",
    description: "Currently subscribed",
    tone: "green",
  },
  {
    label: "Renewals due",
    value: "42",
    description: "Within the next 7 days",
    tone: "orange",
  },
  {
    label: "Expired subscriptions",
    value: "36",
    description: "Require attention",
    tone: "red",
  },
];

export const revenueSummary = [
  {
    label: "Total collected",
    value: 4850000,
    description: "All recorded payments",
  },
  {
    label: "Current month revenue",
    value: 685000,
    description: "Payments collected this month",
  },
  {
    label: "Pending payments",
    value: 124500,
    description: "Awaiting payment confirmation",
  },
];

export const registrationTrend: RegistrationPoint[] = [
  { month: "Jan", businesses: 42 },
  { month: "Feb", businesses: 56 },
  { month: "Mar", businesses: 48 },
  { month: "Apr", businesses: 73 },
  { month: "May", businesses: 85 },
  { month: "Jun", businesses: 79 },
  { month: "Jul", businesses: 98 },
  { month: "Aug", businesses: 112 },
  { month: "Sep", businesses: 105 },
  { month: "Oct", businesses: 128 },
  { month: "Nov", businesses: 145 },
  { month: "Dec", businesses: 162 },
];

export const planDistribution: PlanDistribution[] = [
  {
    plan: "Free Trial",
    businesses: 184,
    color: "var(--brand-dry-sage)",
  },
  {
    plan: "Starter",
    businesses: 420,
    color: "var(--brand-fern)",
  },
  {
    plan: "Professional",
    businesses: 286,
    color: "var(--brand-hunter-green)",
  },
  {
    plan: "Enterprise",
    businesses: 96,
    color: "var(--brand-pine-teal)",
  },
];

export const recentBusinesses: RecentBusiness[] = [
  {
    id: "BUS-1001",
    name: "Al Madina General Store",
    owner: "Muhammad Usman",
    plan: "Professional",
    registeredAt: "10 Dec 2026",
    status: "active",
  },
  {
    id: "BUS-1002",
    name: "Fresh Bake House",
    owner: "Ahmed Raza",
    plan: "Starter",
    registeredAt: "09 Dec 2026",
    status: "trial",
  },
  {
    id: "BUS-1003",
    name: "Style Point Garments",
    owner: "Ali Hassan",
    plan: "Professional",
    registeredAt: "08 Dec 2026",
    status: "active",
  },
  {
    id: "BUS-1004",
    name: "City Hardware",
    owner: "Bilal Ahmed",
    plan: "Starter",
    registeredAt: "07 Dec 2026",
    status: "suspended",
  },
  {
    id: "BUS-1005",
    name: "Glow Cosmetics",
    owner: "Fatima Khan",
    plan: "Free Trial",
    registeredAt: "06 Dec 2026",
    status: "trial",
  },
];

export const platformAlerts: PlatformAlert[] = [
  {
    id: "ALT-001",
    type: "danger",
    title: "Failed payment detected",
    description: "A payment for City Mart could not be processed.",
    time: "12 minutes ago",
  },
  {
    id: "ALT-002",
    type: "warning",
    title: "Subscriptions expiring soon",
    description: "8 business subscriptions expire within 3 days.",
    time: "35 minutes ago",
  },
  {
    id: "ALT-003",
    type: "info",
    title: "Unresolved support tickets",
    description: "5 support tickets are waiting for a response.",
    time: "1 hour ago",
  },
];

export const recentPlatformActivity: PlatformActivity[] = [
  {
    id: "ACT-001",
    actor: "Admin Ahmed",
    action: "activated business",
    target: "Al Madina General Store",
    time: "10 minutes ago",
  },
  {
    id: "ACT-002",
    actor: "Admin Sara",
    action: "created a new plan",
    target: "Professional Annual",
    time: "42 minutes ago",
  },
  {
    id: "ACT-003",
    actor: "Admin Ahmed",
    action: "reviewed payment for",
    target: "Fresh Bake House",
    time: "2 hours ago",
  },
  {
    id: "ACT-004",
    actor: "Admin Bilal",
    action: "updated platform settings",
    target: "Trial Duration",
    time: "Yesterday",
  },
];

