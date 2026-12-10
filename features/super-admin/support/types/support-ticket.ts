
export type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting_for_customer"
  | "resolved"
  | "closed";

export type TicketPriority = "low" | "normal" | "high" | "urgent";

export type TicketCategory =
  | "billing"
  | "technical"
  | "account"
  | "subscription"
  | "general";

export type TicketMessage = {
  id: string;
  sender: string;
  senderType: "business" | "admin";
  message: string;
  createdAt: string;
  internal?: boolean;
};

export type SupportTicket = {
  id: string;
  ticketNumber: string;
  businessName: string;
  businessId: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
  attachments: string[];
};

export const ticketStatusLabels: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting_for_customer: "Waiting for Customer",
  resolved: "Resolved",
  closed: "Closed",
};

export const ticketPriorityLabels: Record<TicketPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export const ticketCategoryLabels: Record<TicketCategory, string> = {
  billing: "Billing",
  technical: "Technical",
  account: "Account",
  subscription: "Subscription",
  general: "General",
};

export const SUPPORT_ADMINS = [
  "Ayesha Khan",
  "Sara Malik",
  "Zainab Ali",
];

