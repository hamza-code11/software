
export type PlatformSettings = {
  platformName: string;
  logoUrl: string;
  supportEmail: string;
  contactNumber: string;
  currency: string;
  timezone: string;
  defaultBillingCycle: "monthly" | "yearly";
  trialDuration: number;
  maintenanceMode: boolean;
  maintenanceNotice: string;
  platformNoticeEnabled: boolean;
  platformNotice: string;
  sessionTimeout: number;
  maxLoginAttempts: number;
  twoFactorRequired: boolean;
};

export type SettingsSection =
  | "general"
  | "regional"
  | "subscription"
  | "maintenance"
  | "security";

  