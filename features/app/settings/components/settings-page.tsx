
"use client";

import { useState } from "react";
import {
  Building2,
  Store,
  CreditCard,
  Receipt,
  SlidersHorizontal,
  UserRound,
  ShieldCheck,
  Plus,
  Save,
  MapPin,
  Phone,
  Mail,
  Printer,
  LockKeyhole,
  Check,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import { mockSettings } from "../mock/mock-settings";
import type {
  BusinessSettings,
  BusinessType,
  CurrencyCode,
  PaymentMethod,
} from "../types/settings.types";

import styles from "./settings-page.module.css";

type SettingsTab =
  | "business"
  | "financial"
  | "invoice"
  | "preferences"
  | "profile";

const tabs: {
  id: SettingsTab;
  label: string;
  icon: typeof Building2;
}[] = [
  { id: "business", label: "Business & Branches", icon: Building2 },
  { id: "financial", label: "Financial", icon: CreditCard },
  { id: "invoice", label: "Invoice & Printer", icon: Receipt },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "profile", label: "Profile & Security", icon: UserRound },
];

const businessTypes: BusinessType[] = [
  "Grocery",
  "Bakery",
  "Hardware",
  "Cosmetics",
  "Garments",
  "General Retail",
];

const paymentOptions: PaymentMethod[] = [
  "Cash",
  "Card",
  "Bank Transfer",
  "JazzCash",
  "EasyPaisa",
];

function FormField({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className={styles.formField}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
      {hint && <small className={styles.fieldHint}>{hint}</small>}
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className={styles.sectionHeading}>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className={styles.toggleRow}>
      <div className={styles.toggleText}>
        <strong>{label}</strong>
        <small>{description}</small>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`${styles.toggle} ${checked ? styles.toggleOn : ""}`}
      >
        <span />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("business");
  const [settings, setSettings] =
    useState<BusinessSettings>(mockSettings);
  const [saved, setSaved] = useState(false);
  const [logoName, setLogoName] = useState("");
  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchAddress, setNewBranchAddress] = useState("");

  function updateSetting<K extends keyof BusinessSettings>(
    key: K,
    value: BusinessSettings[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function updateBranch(
    branchId: string,
    key: "name" | "address" | "phone",
    value: string,
  ) {
    setSettings((current) => ({
      ...current,
      branches: current.branches.map((branch) =>
        branch.id === branchId ? { ...branch, [key]: value } : branch,
      ),
    }));
    setSaved(false);
  }

  function togglePaymentMethod(method: PaymentMethod) {
    const exists = settings.paymentMethods.includes(method);

    if (exists && settings.paymentMethods.length === 1) {
      return;
    }

    updateSetting(
      "paymentMethods",
      exists
        ? settings.paymentMethods.filter((item) => item !== method)
        : [...settings.paymentMethods, method],
    );
  }

  function addBranch() {
    const name = newBranchName.trim();
    const address = newBranchAddress.trim();

    if (!name || !address) return;

    setSettings((current) => ({
      ...current,
      branches: [
        ...current.branches,
        {
          id: `BR-${String(current.branches.length + 1).padStart(3, "0")}`,
          name,
          address,
          phone: "",
          isPrimary: false,
        },
      ],
    }));

    setNewBranchName("");
    setNewBranchAddress("");
    setSaved(false);
  }

  function handleSave() {
    // Frontend demo only: no API or persistent storage is connected.
    setSaved(true);
  }

  function renderBusinessTab() {
    return (
      <>
        <section className={styles.settingsSection}>
          <SectionHeading
            title="Business Information"
            description="Basic information used across your RetailOS workspace."
          />

          <div className={styles.businessIdentity}>
            <div className={styles.logoPreview}>
              {logoName ? (
                <span>{logoName.slice(0, 2).toUpperCase()}</span>
              ) : (
                <Store size={27} />
              )}
            </div>

            <div className={styles.logoInfo}>
              <strong>Business Logo</strong>
              <small>Logo preview for your business identity.</small>
              <label className={styles.uploadButton}>
                <Upload size={14} />
                Choose Logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setLogoName(file.name);
                      setSaved(false);
                    }
                  }}
                />
              </label>
              {logoName && (
                <small className={styles.fileName}>{logoName}</small>
              )}
            </div>
          </div>

          <div className={styles.formGrid}>
            <FormField label="Business Name">
              <Input
                value={settings.businessName}
                onChange={(event) =>
                  updateSetting("businessName", event.target.value)
                }
                placeholder="Enter business name"
              />
            </FormField>

            <FormField label="Business Type">
              <select
                className={styles.formSelect}
                value={settings.businessType}
                onChange={(event) =>
                  updateSetting(
                    "businessType",
                    event.target.value as BusinessType,
                  )
                }
              >
                {businessTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Business Phone">
              <Input
                value={settings.phone}
                onChange={(event) =>
                  updateSetting("phone", event.target.value)
                }
                placeholder="03XXXXXXXXX"
              />
            </FormField>

            <FormField label="Business Email">
              <Input
                type="email"
                value={settings.email}
                onChange={(event) =>
                  updateSetting("email", event.target.value)
                }
                placeholder="business@example.com"
              />
            </FormField>

            <div className={styles.fullWidth}>
              <FormField label="Business Address">
                <Input
                  value={settings.address}
                  onChange={(event) =>
                    updateSetting("address", event.target.value)
                  }
                  placeholder="Enter complete business address"
                />
              </FormField>
            </div>
          </div>
        </section>

        <section className={styles.settingsSection}>
          <div className={styles.sectionHeaderRow}>
            <SectionHeading
              title="Branch Management"
              description="Manage the branches associated with this business."
            />
            <Badge variant="outline">
              {settings.branches.length} branches
            </Badge>
          </div>

          <div className={styles.branchList}>
            {settings.branches.map((branch) => (
              <article className={styles.branchCard} key={branch.id}>
                <div className={styles.branchIcon}>
                  <Store size={19} />
                </div>

                <div className={styles.branchContent}>
                  <div className={styles.branchTitle}>
                    <strong>{branch.name}</strong>
                    {branch.isPrimary && (
                      <Badge className={styles.primaryBadge}>
                        Primary
                      </Badge>
                    )}
                  </div>
                  <small>
                    <MapPin size={12} />
                    {branch.address}
                  </small>
                  <small>
                    <Phone size={12} />
                    {branch.phone || "No phone added"}
                  </small>

                  {!branch.isPrimary && (
                    <div className={styles.branchEditGrid}>
                      <Input
                        value={branch.name}
                        onChange={(event) =>
                          updateBranch(branch.id, "name", event.target.value)
                        }
                        aria-label={`${branch.name} branch name`}
                      />
                      <Input
                        value={branch.address}
                        onChange={(event) =>
                          updateBranch(
                            branch.id,
                            "address",
                            event.target.value,
                          )
                        }
                        aria-label={`${branch.name} branch address`}
                      />
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className={styles.addBranchForm}>
            <strong>Add Branch</strong>
            <div className={styles.addBranchFields}>
              <Input
                value={newBranchName}
                onChange={(event) => setNewBranchName(event.target.value)}
                placeholder="Branch name"
              />
              <Input
                value={newBranchAddress}
                onChange={(event) =>
                  setNewBranchAddress(event.target.value)
                }
                placeholder="Branch address"
              />
              <Button
                type="button"
                variant="outline"
                onClick={addBranch}
                disabled={
                  !newBranchName.trim() || !newBranchAddress.trim()
                }
              >
                <Plus size={15} />
                Add
              </Button>
            </div>
          </div>
        </section>
      </>
    );
  }

  function renderFinancialTab() {
    return (
      <section className={styles.settingsSection}>
        <SectionHeading
          title="Financial Configuration"
          description="Configure the currency, tax, discounts and accepted payment methods."
        />

        <div className={styles.formGrid}>
          <FormField
            label="Business Currency"
            hint="Used for displaying prices and financial totals."
          >
            <select
              className={styles.formSelect}
              value={settings.currency}
              onChange={(event) =>
                updateSetting("currency", event.target.value as CurrencyCode)
              }
            >
              <option value="PKR">PKR — Pakistani Rupee</option>
              <option value="USD">USD — US Dollar</option>
              <option value="AED">AED — UAE Dirham</option>
            </select>
          </FormField>

          <FormField label="Default Tax Rate (%)">
            <Input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={settings.taxRate}
              onChange={(event) =>
                updateSetting(
                  "taxRate",
                  Math.min(100, Math.max(0, Number(event.target.value))),
                )
              }
            />
          </FormField>

          <FormField
            label="Default Discount (%)"
            hint="Applied as a suggested default during billing."
          >
            <Input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={settings.defaultDiscount}
              onChange={(event) =>
                updateSetting(
                  "defaultDiscount",
                  Math.min(100, Math.max(0, Number(event.target.value))),
                )
              }
            />
          </FormField>
        </div>

        <div className={styles.subSection}>
          <SectionHeading
            title="Payment Methods"
            description="Select the payment methods available at checkout."
          />

          <div className={styles.paymentGrid}>
            {paymentOptions.map((method) => {
              const enabled = settings.paymentMethods.includes(method);

              return (
                <button
                  type="button"
                  key={method}
                  onClick={() => togglePaymentMethod(method)}
                  className={`${styles.paymentOption} ${
                    enabled ? styles.paymentEnabled : ""
                  }`}
                  aria-pressed={enabled}
                >
                  <span className={styles.paymentCheck}>
                    {enabled && <Check size={13} />}
                  </span>
                  <CreditCard size={17} />
                  <strong>{method}</strong>
                  <Badge className={enabled ? styles.enabledBadge : styles.disabledBadge}>
                    {enabled ? "Enabled" : "Disabled"}
                  </Badge>
                </button>
              );
            })}
          </div>
          <small className={styles.fieldHint}>
            At least one payment method must remain enabled.
          </small>
        </div>
      </section>
    );
  }

  function renderInvoiceTab() {
    return (
      <>
        <section className={styles.settingsSection}>
          <SectionHeading
            title="Invoice Configuration"
            description="Customize invoice numbering and the information printed on receipts."
          />

          <div className={styles.formGrid}>
            <FormField
              label="Invoice Prefix"
              hint="Example: INV-000001"
            >
              <Input
                value={settings.invoicePrefix}
                onChange={(event) =>
                  updateSetting("invoicePrefix", event.target.value)
                }
                placeholder="INV"
              />
            </FormField>

            <FormField label="Receipt Paper Size">
              <select
                className={styles.formSelect}
                value={settings.paperSize}
                onChange={(event) =>
                  updateSetting(
                    "paperSize",
                    event.target.value as BusinessSettings["paperSize"],
                  )
                }
              >
                <option value="58mm">58mm Thermal</option>
                <option value="80mm">80mm Thermal</option>
                <option value="A4">A4 Paper</option>
              </select>
            </FormField>

            <FormField label="Printer Name">
              <Input
                value={settings.printerName}
                onChange={(event) =>
                  updateSetting("printerName", event.target.value)
                }
                placeholder="Enter printer name"
              />
            </FormField>

            <div className={styles.fullWidth}>
              <FormField label="Invoice Footer Message">
                <Input
                  value={settings.invoiceFooter}
                  onChange={(event) =>
                    updateSetting("invoiceFooter", event.target.value)
                  }
                  placeholder="Thank you for shopping with us!"
                />
              </FormField>
            </div>
          </div>
        </section>

        <section className={styles.settingsSection}>
          <SectionHeading
            title="Receipt Display Options"
            description="Choose which information appears on printed receipts."
          />

          <div className={styles.toggleList}>
            <Toggle
              label="Show Business Logo"
              description="Display the business logo on printed invoices."
              checked={settings.showLogoOnInvoice}
              onChange={(value) =>
                updateSetting("showLogoOnInvoice", value)
              }
            />
            <Toggle
              label="Show Customer Details"
              description="Include customer name and contact details."
              checked={settings.showCustomerDetails}
              onChange={(value) =>
                updateSetting("showCustomerDetails", value)
              }
            />
            <Toggle
              label="Auto Print Receipt"
              description="Enable automatic receipt printing after checkout."
              checked={settings.autoPrintReceipt}
              onChange={(value) =>
                updateSetting("autoPrintReceipt", value)
              }
            />
          </div>

          <div className={styles.infoNote}>
            <Printer size={17} />
            <p>
              Printer selection and actual print behaviour will be connected
              during POS and backend integration.
            </p>
          </div>
        </section>
      </>
    );
  }

  function renderPreferencesTab() {
    return (
      <>
        <section className={styles.settingsSection}>
          <SectionHeading
            title="Inventory Preferences"
            description="Configure how inventory-related operations behave in your shop."
          />

          <div className={styles.toggleList}>
            <Toggle
              label="Allow Negative Stock"
              description="Allow sales even when available stock reaches zero."
              checked={settings.allowNegativeStock}
              onChange={(value) =>
                updateSetting("allowNegativeStock", value)
              }
            />
          </div>
        </section>

        <section className={styles.settingsSection}>
          <SectionHeading
            title="Industry Features"
            description="Enable optional features relevant to your business type."
          />

          <div className={styles.featureGrid}>
            <Toggle
              label="Expiry Tracking"
              description="Track product expiry dates and near-expiry stock."
              checked={settings.enableExpiryTracking}
              onChange={(value) =>
                updateSetting("enableExpiryTracking", value)
              }
            />
            <Toggle
              label="Batch Tracking"
              description="Manage products by batch or lot number."
              checked={settings.enableBatchTracking}
              onChange={(value) =>
                updateSetting("enableBatchTracking", value)
              }
            />
            <Toggle
              label="Product Variants"
              description="Support size, color and other product variations."
              checked={settings.enableProductVariants}
              onChange={(value) =>
                updateSetting("enableProductVariants", value)
              }
            />
          </div>

          <div className={styles.infoNote}>
            <SlidersHorizontal size={17} />
            <p>
              Available features depend on your shop type. Enabling an option
              here only updates this frontend demo; related workflows will be
              implemented in their respective modules.
            </p>
          </div>
        </section>
      </>
    );
  }

  function renderProfileTab() {
    return (
      <>
        <section className={styles.settingsSection}>
          <SectionHeading
            title="User Profile"
            description="Manage the personal information associated with your account."
          />

          <div className={styles.profileIdentity}>
            <div className={styles.profileAvatar}>HS</div>
            <div>
              <strong>{settings.userName}</strong>
              <small>Owner Account</small>
              <Badge className={styles.primaryBadge}>Administrator</Badge>
            </div>
          </div>

          <div className={styles.formGrid}>
            <FormField label="Full Name">
              <Input
                value={settings.userName}
                onChange={(event) =>
                  updateSetting("userName", event.target.value)
                }
              />
            </FormField>

            <FormField label="Email Address">
              <Input
                type="email"
                value={settings.userEmail}
                onChange={(event) =>
                  updateSetting("userEmail", event.target.value)
                }
              />
            </FormField>

            <FormField label="Phone Number">
              <Input
                value={settings.userPhone}
                onChange={(event) =>
                  updateSetting("userPhone", event.target.value)
                }
              />
            </FormField>
          </div>
        </section>

        <section className={styles.settingsSection}>
          <SectionHeading
            title="Password & Security"
            description="Security controls for protecting your account."
          />

          <div className={styles.securityCard}>
            <div className={styles.securityIcon}>
              <LockKeyhole size={19} />
            </div>
            <div className={styles.securityContent}>
              <strong>Password Management</strong>
              <p>
                Password updates will be connected to secure account
                authentication when the backend is implemented.
              </p>
            </div>
            <Badge variant="outline">Backend pending</Badge>
          </div>

          <div className={styles.securityCard}>
            <div className={styles.securityIcon}>
              <ShieldCheck size={19} />
            </div>
            <div className={styles.securityContent}>
              <strong>Account Security</strong>
              <p>
                Role-based access and account protection are managed through
                the Employees & Roles module.
              </p>
            </div>
            <Badge variant="outline">Configured later</Badge>
          </div>
        </section>
      </>
    );
  }

  const activeTabLabel =
    tabs.find((tab) => tab.id === activeTab)?.label ?? "Settings";

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Settings</h1>
            <Badge className={styles.pageBadge}>Business Configuration</Badge>
          </div>
          <p className={styles.pageDescription}>
            Configure your business, billing preferences and account settings.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button
            type="button"
            onClick={handleSave}
            className={styles.saveButton}
          >
            <Save size={15} />
            Save Changes
          </Button>
        </div>
      </header>

      <section className={styles.settingsPanel}>
        <nav className={styles.tabs} aria-label="Settings sections">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={active ? styles.activeTab : styles.tab}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className={styles.contentHeader}>
          <div>
            <h2>{activeTabLabel}</h2>
            <p>Manage your {activeTabLabel.toLowerCase()} settings.</p>
          </div>

          {saved && (
            <Badge className={styles.savedBadge}>
              <Check size={12} />
              Demo changes saved
            </Badge>
          )}
        </div>

        <div className={styles.settingsContent}>
          {activeTab === "business" && renderBusinessTab()}
          {activeTab === "financial" && renderFinancialTab()}
          {activeTab === "invoice" && renderInvoiceTab()}
          {activeTab === "preferences" && renderPreferencesTab()}
          {activeTab === "profile" && renderProfileTab()}
        </div>

        <footer className={styles.panelFooter}>
          <span>
            Changes are currently stored in temporary page state only.
          </span>
          <Button type="button" onClick={handleSave} className={styles.saveButton}>
            <Save size={14} />
            Save Changes
          </Button>
        </footer>
      </section>
    </main>
  );
}

