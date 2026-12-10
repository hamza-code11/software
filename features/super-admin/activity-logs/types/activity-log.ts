
export type ActivityAction =
  | "account_suspended"
  | "account_activated"
  | "plan_changed"
  | "payment_refunded"
  | "role_changed"
  | "settings_updated";

export type ActivityLog = {
  id: string;
  actorName: string;
  actorEmail: string;
  actorRole: "Super Admin" | "Support Admin" | "Finance Admin";
  action: ActivityAction;
  affectedRecord: string;
  affectedBusiness: string;
  description: string;
  timestamp: string;
  ipAddress: string;
  context: string;
};

export type ActivityActionFilter = "all" | ActivityAction;

