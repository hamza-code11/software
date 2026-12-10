
import type { Announcement } from "../types/announcement";

export const initialAnnouncements: Announcement[] = [
  {
    id: "ANN-001",
    title: "Scheduled Platform Maintenance",
    message:
      "RetailOS will undergo scheduled maintenance. Some platform services may be temporarily unavailable during this period. Please save your work before maintenance begins.",
    audience: {
      type: "all_businesses",
      planIds: [],
      businessIds: [],
    },
    status: "published",
    publishAt: "2026-12-08T09:00:00",
    expiresAt: "2026-12-15T23:59:00",
    createdAt: "2026-12-07T11:00:00",
    updatedAt: "2026-12-08T09:00:00",
  },
  {
    id: "ANN-002",
    title: "New Advanced Inventory Features",
    message:
      "New inventory management improvements are now available. Explore the latest stock tracking and reporting experience from your dashboard.",
    audience: {
      type: "selected_plan",
      planIds: ["growth", "enterprise"],
      businessIds: [],
    },
    status: "published",
    publishAt: "2026-12-06T10:00:00",
    expiresAt: "2026-12-20T23:59:00",
    createdAt: "2026-12-05T14:30:00",
    updatedAt: "2026-12-06T10:00:00",
  },
  {
    id: "ANN-003",
    title: "Holiday Support Hours",
    message:
      "Our support team will operate with adjusted working hours during the upcoming holiday period. Contact support for assistance.",
    audience: {
      type: "all_businesses",
      planIds: [],
      businessIds: [],
    },
    status: "scheduled",
    publishAt: "2026-12-18T09:00:00",
    expiresAt: "2026-12-26T23:59:00",
    createdAt: "2026-12-09T12:00:00",
    updatedAt: "2026-12-09T12:00:00",
  },
  {
    id: "ANN-004",
    title: "Enterprise Plan Update",
    message:
      "We have updated selected Enterprise plan features. Please review your plan information for details.",
    audience: {
      type: "selected_plan",
      planIds: ["enterprise"],
      businessIds: [],
    },
    status: "draft",
    publishAt: null,
    expiresAt: null,
    createdAt: "2026-12-09T15:00:00",
    updatedAt: "2026-12-09T15:00:00",
  },
  {
    id: "ANN-005",
    title: "Account Verification Reminder",
    message:
      "Please review your registered business contact information and ensure that your account details are up to date.",
    audience: {
      type: "selected_businesses",
      planIds: [],
      businessIds: ["BUS-001", "BUS-003"],
    },
    status: "published",
    publishAt: "2026-12-03T08:00:00",
    expiresAt: "2026-12-12T23:59:00",
    createdAt: "2026-12-02T13:00:00",
    updatedAt: "2026-12-03T08:00:00",
  },
  {
    id: "ANN-006",
    title: "Old Subscription Policy Notice",
    message:
      "Previous subscription policy information for business account administrators.",
    audience: {
      type: "all_businesses",
      planIds: [],
      businessIds: [],
    },
    status: "archived",
    publishAt: "2026-11-01T09:00:00",
    expiresAt: "2026-11-15T23:59:00",
    createdAt: "2026-10-30T10:00:00",
    updatedAt: "2026-11-16T10:00:00",
  },
  {
    id: "ANN-007",
    title: "New Business Onboarding Guide",
    message:
      "A refreshed onboarding guide is available to help new businesses get started with RetailOS.",
    audience: {
      type: "all_businesses",
      planIds: [],
      businessIds: [],
    },
    status: "draft",
    publishAt: null,
    expiresAt: null,
    createdAt: "2026-12-10T09:00:00",
    updatedAt: "2026-12-10T09:00:00",
  },
  {
    id: "ANN-008",
    title: "Billing Information Update",
    message:
      "Please review the billing information available in your subscription settings.",
    audience: {
      type: "selected_plan",
      planIds: ["starter"],
      businessIds: [],
    },
    status: "scheduled",
    publishAt: "2026-12-20T10:00:00",
    expiresAt: "2026-12-31T23:59:00",
    createdAt: "2026-12-10T11:00:00",
    updatedAt: "2026-12-10T11:00:00",
  },
];

