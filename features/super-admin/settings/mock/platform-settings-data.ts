
import type { PlatformSettings } from "../types/platform-settings";

export const defaultPlatformSettings: PlatformSettings = {
  platformName: "RetailOS",
  logoUrl: "",
  supportEmail: "support@retailos.com",
  contactNumber: "+92 300 1234567",

  currency: "PKR",
  timezone: "Asia/Karachi",

  defaultBillingCycle: "monthly",
  trialDuration: 14,

  maintenanceMode: false,
  maintenanceNotice:
    "RetailOS is temporarily unavailable due to scheduled maintenance. Please try again later.",

  platformNoticeEnabled: false,
  platformNotice:
    "We have updated our platform. Please check the latest announcements.",

  sessionTimeout: 30,
  maxLoginAttempts: 5,
  twoFactorRequired: false,
};

