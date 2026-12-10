
"use client";

import { useState } from "react";
import {
  Settings,
  Building2,
  Globe,
  CreditCard,
  Wrench,
  ShieldCheck,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Info,
  LockKeyhole,
  X,
} from "lucide-react";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Card } from "@/components/ui/card";

import { defaultPlatformSettings } from "../mock/platform-settings-data";
import type {
  PlatformSettings,
  SettingsSection,
} from "../types/platform-settings";

import styles from "./PlatformSettingsView.module.css";

const sections: {
  id: SettingsSection;
  label: string;
  description: string;
  icon: typeof Settings;
}[] = [
  {
    id: "general",
    label: "General",
    description: "Platform identity and support details",
    icon: Building2,
  },
  {
    id: "regional",
    label: "Regional",
    description: "Currency and timezone preferences",
    icon: Globe,
  },
  {
    id: "subscription",
    label: "Subscriptions",
    description: "Default billing and trial settings",
    icon: CreditCard,
  },
  {
    id: "maintenance",
    label: "Maintenance",
    description: "Platform availability and notices",
    icon: Wrench,
  },
  {
    id: "security",
    label: "Security",
    description: "Session and login policy",
    icon: ShieldCheck,
  },
];

export function PlatformSettingsView() {
  const [settings, setSettings] = useState<PlatformSettings>({
    ...defaultPlatformSettings,
  });

  const [activeSection, setActiveSection] =
    useState<SettingsSection>("general");

  const [savedSettings, setSavedSettings] =
    useState<PlatformSettings>({ ...defaultPlatformSettings });

  const [confirmAction, setConfirmAction] = useState<
    "maintenance" | "notice" | "restore" | null
  >(null);

  const [pendingSettings, setPendingSettings] =
    useState<PlatformSettings | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const updateSetting = <K extends keyof PlatformSettings>(
    key: K,
    value: PlatformSettings[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setFeedback(null);
  };

  const hasChanges =
    JSON.stringify(settings) !== JSON.stringify(savedSettings);

  const saveSettings = () => {
    if (!settings.platformName.trim()) {
      setFeedback({
        type: "error",
        message: "Platform name is required.",
      });
      return;
    }

    if (
      !settings.supportEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.supportEmail)
    ) {
      setFeedback({
        type: "error",
        message: "Enter a valid support email address.",
      });
      return;
    }

    if (
      !settings.trialDuration ||
      settings.trialDuration < 0 ||
      settings.trialDuration > 365
    ) {
      setFeedback({
        type: "error",
        message: "Trial duration must be between 0 and 365 days.",
      });
      return;
    }

    if (
      settings.sessionTimeout < 5 ||
      settings.sessionTimeout > 1440
    ) {
      setFeedback({
        type: "error",
        message: "Session timeout must be between 5 and 1440 minutes.",
      });
      return;
    }

    if (
      settings.maxLoginAttempts < 1 ||
      settings.maxLoginAttempts > 20
    ) {
      setFeedback({
        type: "error",
        message: "Login attempts must be between 1 and 20.",
      });
      return;
    }

    setSavedSettings({ ...settings });
    setFeedback({
      type: "success",
      message: "Settings saved in this demo session.",
    });
  };

  const requestToggle = (
    action: "maintenance" | "notice",
    nextValue: boolean
  ) => {
    setPendingSettings({
      ...settings,
      ...(action === "maintenance"
        ? { maintenanceMode: nextValue }
        : { platformNoticeEnabled: nextValue }),
    });

    setConfirmAction(action);
  };

  const confirmPendingAction = () => {
    if (confirmAction === "restore") {
      const restored = { ...defaultPlatformSettings };

      setSettings(restored);
      setSavedSettings(restored);
      setFeedback({
        type: "success",
        message: "Default settings restored in this demo.",
      });
    } else if (pendingSettings) {
      setSettings(pendingSettings);
      setFeedback({
        type: "success",
        message:
          confirmAction === "maintenance"
            ? "Maintenance mode setting updated. Save changes to keep it in this demo."
            : "Platform notice setting updated. Save changes to keep it in this demo.",
      });
    }

    setConfirmAction(null);
    setPendingSettings(null);
  };

  const cancelConfirmation = () => {
    setConfirmAction(null);
    setPendingSettings(null);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "general":
        return (
          <SettingsCard
            title="Platform Identity"
            description="Manage the public identity and contact information of RetailOS."
            icon={Building2}
          >
            <div className={styles.formGrid}>
              <Field label="Platform Name" required>
                <input
                  value={settings.platformName}
                  onChange={(event) =>
                    updateSetting("platformName", event.target.value)
                  }
                  placeholder="Enter platform name"
                />
              </Field>

              <Field label="Logo URL">
                <input
                  value={settings.logoUrl}
                  onChange={(event) =>
                    updateSetting("logoUrl", event.target.value)
                  }
                  placeholder="https://example.com/logo.png"
                />
              </Field>

              <Field label="Support Email" required>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(event) =>
                    updateSetting("supportEmail", event.target.value)
                  }
                  placeholder="support@example.com"
                />
              </Field>

              <Field label="Contact Number">
                <input
                  type="tel"
                  value={settings.contactNumber}
                  onChange={(event) =>
                    updateSetting("contactNumber", event.target.value)
                  }
                  placeholder="+92 300 1234567"
                />
              </Field>
            </div>

            <InfoBox>
              These details represent the RetailOS platform, not an
              individual registered business.
            </InfoBox>
          </SettingsCard>
        );

      case "regional":
        return (
          <SettingsCard
            title="Regional Preferences"
            description="Configure the platform-wide default currency and timezone."
            icon={Globe}
          >
            <div className={styles.formGrid}>
              <Field label="Default Currency">
                <select
                  value={settings.currency}
                  onChange={(event) =>
                    updateSetting("currency", event.target.value)
                  }
                >
                  <option value="PKR">PKR - Pakistani Rupee</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="AED">AED - UAE Dirham</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="SAR">SAR - Saudi Riyal</option>
                </select>
              </Field>

              <Field label="Default Timezone">
                <select
                  value={settings.timezone}
                  onChange={(event) =>
                    updateSetting("timezone", event.target.value)
                  }
                >
                  <option value="Asia/Karachi">
                    Asia/Karachi (UTC+05:00)
                  </option>
                  <option value="Asia/Dubai">
                    Asia/Dubai (UTC+04:00)
                  </option>
                  <option value="Europe/London">
                    Europe/London
                  </option>
                  <option value="America/New_York">
                    America/New_York
                  </option>
                  <option value="UTC">UTC</option>
                </select>
              </Field>
            </div>

            <InfoBox>
              These are platform defaults. They should not silently
              overwrite an existing business's own regional preferences.
            </InfoBox>
          </SettingsCard>
        );

      case "subscription":
        return (
          <SettingsCard
            title="Subscription Defaults"
            description="Set the default billing cycle and trial duration for new subscriptions."
            icon={CreditCard}
          >
            <div className={styles.formGrid}>
              <Field label="Default Billing Cycle">
                <select
                  value={settings.defaultBillingCycle}
                  onChange={(event) =>
                    updateSetting(
                      "defaultBillingCycle",
                      event.target.value as "monthly" | "yearly"
                    )
                  }
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </Field>

              <Field label="Default Trial Duration (Days)">
                <input
                  type="number"
                  min={0}
                  max={365}
                  value={settings.trialDuration}
                  onChange={(event) =>
                    updateSetting(
                      "trialDuration",
                      Number(event.target.value)
                    )
                  }
                />
              </Field>
            </div>

            <InfoBox>
              Changes to defaults should apply to new subscriptions only.
              Existing subscription records must retain their historical terms.
            </InfoBox>
          </SettingsCard>
        );

      case "maintenance":
        return (
          <>
            <SettingsCard
              title="Maintenance Mode"
              description="Control whether the platform is marked as undergoing maintenance."
              icon={Wrench}
            >
              <SettingToggle
                title="Enable Maintenance Mode"
                description="Display a maintenance state to platform visitors and business users."
                checked={settings.maintenanceMode}
                onChange={(value) =>
                  requestToggle("maintenance", value)
                }
                danger
              />

              <Field label="Maintenance Notice">
                <textarea
                  rows={4}
                  value={settings.maintenanceNotice}
                  onChange={(event) =>
                    updateSetting("maintenanceNotice", event.target.value)
                  }
                  placeholder="Enter maintenance message"
                />
              </Field>

              <InfoBox warning>
                This is a frontend preview only. It does not block user
                access or change actual platform availability.
              </InfoBox>
            </SettingsCard>

            <SettingsCard
              title="Platform-wide Notice"
              description="Prepare a notice that can be displayed across business dashboards."
              icon={Info}
            >
              <SettingToggle
                title="Enable Platform Notice"
                description="Mark the platform-wide notice as enabled."
                checked={settings.platformNoticeEnabled}
                onChange={(value) =>
                  requestToggle("notice", value)
                }
              />

              <Field label="Notice Message">
                <textarea
                  rows={4}
                  value={settings.platformNotice}
                  onChange={(event) =>
                    updateSetting("platformNotice", event.target.value)
                  }
                  placeholder="Enter platform notice"
                />
              </Field>

              <InfoBox>
                Actual delivery and audience targeting are not connected
                in this frontend-only phase.
              </InfoBox>
            </SettingsCard>
          </>
        );

      case "security":
        return (
          <SettingsCard
            title="Security & Session Policies"
            description="Review and configure the platform's default session and login policies."
            icon={ShieldCheck}
          >
            <div className={styles.formGrid}>
              <Field label="Session Timeout (Minutes)">
                <input
                  type="number"
                  min={5}
                  max={1440}
                  value={settings.sessionTimeout}
                  onChange={(event) =>
                    updateSetting(
                      "sessionTimeout",
                      Number(event.target.value)
                    )
                  }
                />
              </Field>

              <Field label="Maximum Login Attempts">
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={settings.maxLoginAttempts}
                  onChange={(event) =>
                    updateSetting(
                      "maxLoginAttempts",
                      Number(event.target.value)
                    )
                  }
                />
              </Field>
            </div>

            <SettingToggle
              title="Require Two-Factor Authentication"
              description="Configure whether platform administrators should be required to use two-factor authentication."
              checked={settings.twoFactorRequired}
              onChange={(value) =>
                updateSetting("twoFactorRequired", value)
              }
            />

            <InfoBox warning>
              These are configuration placeholders in the design phase.
              They do not enforce authentication, session expiry, or login
              restrictions.
            </InfoBox>

            <div className={styles.securityNotice}>
              <LockKeyhole size={18} />
              <div>
                <strong>Security enforcement not connected</strong>
                <p>
                  Actual access controls must be enforced by the
                  authentication and backend authorization layer later.
                </p>
              </div>
            </div>
          </SettingsCard>
        );
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Platform Settings"
        description="Manage global RetailOS configuration, defaults and platform policies."
      />

      {feedback && (
        <div
          className={`${styles.feedback} ${
            feedback.type === "success"
              ? styles.feedbackSuccess
              : styles.feedbackError
          }`}
          role="status"
        >
          {feedback.type === "success" ? (
            <CheckCircle2 size={17} />
          ) : (
            <AlertTriangle size={17} />
          )}
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className={styles.settingsLayout}>
        <Card className={styles.sidebarCard}>
          <div className={styles.sidebarHeading}>
            <Settings size={17} />
            <strong>Settings</strong>
          </div>

          <nav className={styles.settingsNav} aria-label="Settings sections">
            {sections.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  className={styles.navItem}
                  data-active={active}
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon size={18} />
                  <span>
                    <strong>{section.label}</strong>
                    <small>{section.description}</small>
                  </span>
                </button>
              );
            })}
          </nav>
        </Card>

        <div className={styles.settingsContent}>
          {renderSection()}

          <div className={styles.actionBar}>
            <button
              type="button"
              className={styles.restoreButton}
              onClick={() => setConfirmAction("restore")}
            >
              <RotateCcw size={15} />
              Restore Defaults
            </button>

            <div className={styles.saveActions}>
              {hasChanges && (
                <span className={styles.unsavedText}>
                  Unsaved changes
                </span>
              )}

              <button
                type="button"
                className={styles.saveButton}
                disabled={!hasChanges}
                onClick={saveSettings}
              >
                <Save size={15} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      {confirmAction && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              cancelConfirmation();
            }
          }}
        >
          <section
            className={styles.confirmModal}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-description"
          >
            <div className={styles.confirmIcon}>
              <AlertTriangle size={23} />
            </div>

            <button
              type="button"
              className={styles.modalClose}
              onClick={cancelConfirmation}
              aria-label="Close confirmation"
            >
              <X size={18} />
            </button>

            <h2 id="confirm-title">
              {confirmAction === "restore"
                ? "Restore default settings?"
                : confirmAction === "maintenance"
                  ? "Change maintenance mode?"
                  : "Change platform notice status?"}
            </h2>

            <p id="confirm-description">
              {confirmAction === "restore"
                ? "All current settings will be replaced with the original default values. This will discard unsaved changes."
                : confirmAction === "maintenance"
                  ? `Maintenance mode will be ${
                      pendingSettings?.maintenanceMode
                        ? "enabled"
                        : "disabled"
                    } in this demo configuration.`
                  : `The platform notice will be ${
                      pendingSettings?.platformNoticeEnabled
                        ? "enabled"
                        : "disabled"
                    } in this demo configuration.`}
            </p>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={cancelConfirmation}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmButton}
                onClick={confirmPendingAction}
              >
                Confirm
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={styles.field}>
      <span>
        {label}
        {required && <em>*</em>}
      </span>
      {children}
    </label>
  );
}

function SettingsCard({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: typeof Settings;
  children: React.ReactNode;
}) {
  return (
    <Card className={styles.settingsCard}>
      <div className={styles.cardHeading}>
        <span className={styles.cardIcon}>
          <Icon size={19} />
        </span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      <div className={styles.cardBody}>{children}</div>
    </Card>
  );
}

function InfoBox({
  children,
  warning = false,
}: {
  children: React.ReactNode;
  warning?: boolean;
}) {
  return (
    <div
      className={`${styles.infoBox} ${
        warning ? styles.warningBox : ""
      }`}
    >
      {warning ? (
        <AlertTriangle size={16} />
      ) : (
        <Info size={16} />
      )}
      <p>{children}</p>
    </div>
  );
}

function SettingToggle({
  title,
  description,
  checked,
  onChange,
  danger = false,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  danger?: boolean;
}) {
  return (
    <div className={styles.toggleRow}>
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={styles.switch}
        data-checked={checked}
        data-danger={danger}
        onClick={() => onChange(!checked)}
        aria-label={title}
      >
        <span />
      </button>
    </div>
  );
}

