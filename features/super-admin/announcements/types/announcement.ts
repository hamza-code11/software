
export type AnnouncementStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

export type AnnouncementAudienceType =
  | "all_businesses"
  | "selected_plan"
  | "selected_businesses";

export type AnnouncementAudience = {
  type: AnnouncementAudienceType;
  planIds: string[];
  businessIds: string[];
};

export type Announcement = {
  id: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  status: AnnouncementStatus;
  publishAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export const announcementStatusLabels: Record<
  AnnouncementStatus,
  string
> = {
  draft: "Draft",
  scheduled: "Scheduled",
  published: "Published",
  archived: "Archived",
};

export const audienceTypeLabels: Record<
  AnnouncementAudienceType,
  string
> = {
  all_businesses: "All Businesses",
  selected_plan: "Selected Plan",
  selected_businesses: "Selected Businesses",
};

export const ANNOUNCEMENT_PLANS = [
  { id: "starter", name: "Starter" },
  { id: "growth", name: "Growth" },
  { id: "enterprise", name: "Enterprise" },
];

export const ANNOUNCEMENT_BUSINESSES = [
  { id: "BUS-001", name: "Al Madina General Store" },
  { id: "BUS-002", name: "Fresh Mart" },
  { id: "BUS-003", name: "City Bakers" },
  { id: "BUS-004", name: "Style House" },
  { id: "BUS-005", name: "Tech Zone" },
  { id: "BUS-006", name: "Daily Needs" },
];

