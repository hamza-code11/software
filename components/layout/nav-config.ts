import {
  Banknote,
  Boxes,
  Building2,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "POS", href: "/pos", icon: ShoppingCart },
  { label: "Products", href: "/products", icon: Package },
  { label: "Inventory", href: "/inventory", icon: Boxes },
  { label: "Sales", href: "/sales", icon: Receipt },
  { label: "Purchases", href: "/purchases", icon: Truck },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Suppliers", href: "/suppliers", icon: Building2 },
  { label: "Expenses", href: "/expenses", icon: Wallet },
  { label: "Cashbook", href: "/cashbook", icon: Banknote },
  { label: "Reports", href: "/reports", icon: TrendingUp },
  { label: "Employees", href: "/employees", icon: ShieldCheck },
  { label: "Settings", href: "/settings", icon: Settings },
];