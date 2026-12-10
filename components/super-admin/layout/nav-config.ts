import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Tags,
  Wallet,
  Users,
  LifeBuoy,
  Megaphone,
  ChartNoAxesCombined,
  ScrollText,
  Settings,
} from "lucide-react";

export const SUPER_ADMIN_NAV_ITEMS = [
  {
    label: "Overview",
    href: "/super-admin",
    icon: LayoutDashboard,
  },
  {
    label: "Businesses",
    href: "/super-admin/businesses",
    icon: Building2,
  },
  {
    label: "Subscriptions",
    href: "/super-admin/subscriptions",
    icon: CreditCard,
  },
  {
    label: "Plans & Pricing",
    href: "/super-admin/plans",
    icon: Tags,
  },
  {
    label: "Payments",
    href: "/super-admin/payments",
    icon: Wallet,
  },
  {
    label: "Platform Users",
    href: "/super-admin/users",
    icon: Users,
  },
  {
    label: "Support Tickets",
    href: "/super-admin/support",
    icon: LifeBuoy,
  },
  {
    label: "Announcements",
    href: "/super-admin/announcements",
    icon: Megaphone,
  },
  {
    label: "Reports & Analytics",
    href: "/super-admin/reports",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Activity Logs",
    href: "/super-admin/activity-logs",
    icon: ScrollText,
  },
  {
    label: "Platform Settings",
    href: "/super-admin/settings",
    icon: Settings,
  },
];
