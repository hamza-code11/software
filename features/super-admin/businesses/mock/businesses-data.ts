
import type {
  Business,
  BusinessStatus,
  BusinessType,
} from "../types/business";

export const initialBusinesses: Business[] = [
  {
    id: "BUS-1024",
    name: "Al Madina Super Store",
    owner: "Ahmed Khan",
    email: "ahmed@almadina.pk",
    phone: "+92 300 1234567",
    type: "grocery",
    plan: "Business",
    status: "active",
    registeredAt: "2026-11-28",
    branches: 3,
    users: 12,
    city: "Karachi",
    lastActivity: "10 minutes ago",
  },
  {
    id: "BUS-1023",
    name: "Urban Wear",
    owner: "Usman Ali",
    email: "usman@urbanwear.pk",
    phone: "+92 321 7654321",
    type: "clothing",
    plan: "Professional",
    status: "active",
    registeredAt: "2026-11-25",
    branches: 2,
    users: 8,
    city: "Lahore",
    lastActivity: "35 minutes ago",
  },
  {
    id: "BUS-1022",
    name: "Tech Zone Electronics",
    owner: "Bilal Ahmed",
    email: "bilal@techzone.pk",
    phone: "+92 333 1122334",
    type: "electronics",
    plan: "Starter",
    status: "trial",
    registeredAt: "2026-11-22",
    branches: 1,
    users: 4,
    city: "Islamabad",
    lastActivity: "2 hours ago",
  },
  {
    id: "BUS-1021",
    name: "Glow Cosmetics",
    owner: "Sana Malik",
    email: "sana@glow.pk",
    phone: "+92 301 9876543",
    type: "cosmetics",
    plan: "Business",
    status: "active",
    registeredAt: "2026-11-18",
    branches: 2,
    users: 6,
    city: "Karachi",
    lastActivity: "Yesterday",
  },
  {
    id: "BUS-1020",
    name: "Health Plus Pharmacy",
    owner: "Hassan Raza",
    email: "hassan@healthplus.pk",
    phone: "+92 322 4455667",
    type: "pharmacy",
    plan: "Professional",
    status: "suspended",
    registeredAt: "2026-11-12",
    branches: 1,
    users: 5,
    city: "Faisalabad",
    lastActivity: "5 days ago",
  },
  {
    id: "BUS-1019",
    name: "City Mart",
    owner: "Adeel Shah",
    email: "adeel@citymart.pk",
    phone: "+92 312 5566778",
    type: "grocery",
    plan: "Starter",
    status: "trial",
    registeredAt: "2026-11-08",
    branches: 1,
    users: 3,
    city: "Hyderabad",
    lastActivity: "3 hours ago",
  },
  {
    id: "BUS-1018",
    name: "Fashion Avenue",
    owner: "Fatima Noor",
    email: "fatima@fashionavenue.pk",
    phone: "+92 345 7788990",
    type: "clothing",
    plan: "Business",
    status: "closed",
    registeredAt: "2026-10-30",
    branches: 1,
    users: 2,
    city: "Lahore",
    lastActivity: "2 weeks ago",
  },
  {
    id: "BUS-1017",
    name: "Smart Gadgets",
    owner: "Hamza Tariq",
    email: "hamza@smartgadgets.pk",
    phone: "+92 300 8899001",
    type: "electronics",
    plan: "Professional",
    status: "active",
    registeredAt: "2026-10-24",
    branches: 2,
    users: 7,
    city: "Karachi",
    lastActivity: "1 hour ago",
  },
];

export const businessTypes: {
  value: BusinessType;
  label: string;
}[] = [
  { value: "grocery", label: "Grocery" },
  { value: "clothing", label: "Clothing" },
  { value: "electronics", label: "Electronics" },
  { value: "cosmetics", label: "Cosmetics" },
  { value: "pharmacy", label: "Pharmacy" },
];

export const businessPlans = [
  "Starter",
  "Professional",
  "Business",
] as const;

export const businessStatuses: {
  value: BusinessStatus;
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "trial", label: "Trial" },
  { value: "suspended", label: "Suspended" },
  { value: "closed", label: "Closed" },
];

export const businessTypeLabels: Record<BusinessType, string> = {
  grocery: "Grocery",
  clothing: "Clothing",
  electronics: "Electronics",
  cosmetics: "Cosmetics",
  pharmacy: "Pharmacy",
};

export const businessStatusLabels: Record<BusinessStatus, string> = {
  active: "Active",
  trial: "Trial",
  suspended: "Suspended",
  closed: "Closed",
};
