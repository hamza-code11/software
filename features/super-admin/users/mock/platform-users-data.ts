
import type { PlatformUser } from "../types/platform-user";

export const initialPlatformUsers: PlatformUser[] = [
  {
    id: "ADM-001",
    name: "Hamza Shaikh",
    email: "hamza@retailos.com",
    role: "super_admin",
    status: "active",
    lastActivity: "2026-12-11T01:25:00",
    joinedAt: "2026-01-10",
  },
  {
    id: "ADM-002",
    name: "Ayesha Khan",
    email: "ayesha@retailos.com",
    role: "support_admin",
    status: "active",
    lastActivity: "2026-12-10T22:15:00",
    joinedAt: "2026-02-18",
  },
  {
    id: "ADM-003",
    name: "Usman Ahmed",
    email: "usman@retailos.com",
    role: "finance_admin",
    status: "active",
    lastActivity: "2026-12-10T18:40:00",
    joinedAt: "2026-03-05",
  },
  {
    id: "ADM-004",
    name: "Sara Malik",
    email: "sara@retailos.com",
    role: "support_admin",
    status: "active",
    lastActivity: "2026-12-09T16:20:00",
    joinedAt: "2026-04-12",
  },
  {
    id: "ADM-005",
    name: "Bilal Hussain",
    email: "bilal@retailos.com",
    role: "finance_admin",
    status: "inactive",
    lastActivity: "2026-11-25T12:10:00",
    joinedAt: "2026-05-20",
  },
  {
    id: "ADM-006",
    name: "Zainab Ali",
    email: "zainab@retailos.com",
    role: "support_admin",
    status: "active",
    lastActivity: "2026-12-11T00:05:00",
    joinedAt: "2026-06-14",
  },
  {
    id: "ADM-007",
    name: "Omar Farooq",
    email: "omar@retailos.com",
    role: "finance_admin",
    status: "active",
    lastActivity: "2026-12-08T14:30:00",
    joinedAt: "2026-07-01",
  },
  {
    id: "ADM-008",
    name: "Mariam Raza",
    email: "mariam@retailos.com",
    role: "support_admin",
    status: "inactive",
    lastActivity: "2026-11-20T10:00:00",
    joinedAt: "2026-08-09",
  },
  {
    id: "ADM-009",
    name: "Ahmed Rauf",
    email: "ahmed@retailos.com",
    role: "super_admin",
    status: "active",
    lastActivity: "2026-12-10T20:00:00",
    joinedAt: "2026-09-15",
  },
  {
    id: "ADM-010",
    name: "Noor Fatima",
    email: "noor@retailos.com",
    role: "finance_admin",
    status: "active",
    lastActivity: "2026-12-07T11:45:00",
    joinedAt: "2026-10-02",
  },
];

export const rolePermissions = [
  {
    role: "Super Admin",
    description: "Full access to all platform modules and administration.",
    permissions: [
      "Manage businesses",
      "Manage subscriptions and plans",
      "Review payments",
      "Manage platform users",
      "Platform settings",
      "View audit logs",
    ],
  },
  {
    role: "Support Admin",
    description: "Handles business support and customer assistance.",
    permissions: [
      "View businesses",
      "Manage support tickets",
      "View announcements",
      "View permitted activity logs",
    ],
  },
  {
    role: "Finance Admin",
    description: "Handles subscription billing and platform finances.",
    permissions: [
      "View subscriptions",
      "Review payment records",
      "View revenue reports",
      "View permitted activity logs",
    ],
  },
];


