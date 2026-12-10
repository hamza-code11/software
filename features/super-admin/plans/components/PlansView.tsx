"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CircleDollarSign,
  Clock3,
  Copy,
  Edit,
  Eye,
  Layers3,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination/pagination";

import {
  formatCurrency,
  formatLimit,
  initialPlans,
  planFeatures,
} from "../mock/plans-data";

import type {
  Plan,
  PlanFormData,
  PlanStatus,
} from "../types/plan";

import styles from "./PlansView.module.css";

const PAGE_SIZE = 6;

const emptyForm: PlanFormData = {
  name: "",
  description: "",
  monthlyPrice: "",
  yearlyPrice: "",
  trialDays: "14",
  branches: "1",
  staffAccounts: "2",
  products: "500",
  features: [],
};

const getFormData = (plan: Plan): PlanFormData => ({
  name: plan.name,
  description: plan.description,
  monthlyPrice: String(plan.monthlyPrice),
  yearlyPrice: String(plan.yearlyPrice),
  trialDays: String(plan.trialDays),
  branches: plan.limits.branches === null ? "" : String(plan.limits.branches),
  staffAccounts:
    plan.limits.staffAccounts === null
      ? ""
      : String(plan.limits.staffAccounts),
  products: plan.limits.products === null ? "" : String(plan.limits.products),
  features: [...plan.features],
});

const getLimitValue = (value: string): number | null => {
  if (!value.trim()) return null;
  return Number(value);
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

export function PlansView() {
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [planToChange, setPlanToChange] = useState<Plan | null>(null);

  const [form, setForm] = useState<PlanFormData>(emptyForm);
  const [formError, setFormError] = useState("");

  const filteredPlans = useMemo(() => {
    const query = search.trim().toLowerCase();

    return plans.filter((plan) => {
      const matchesSearch =
        !query ||
        plan.name.toLowerCase().includes(query) ||
        plan.description.toLowerCase().includes(query) ||
        plan.id.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || plan.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [plans, search, statusFilter]);

  const paginatedPlans = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredPlans.slice(start, start + PAGE_SIZE);
  }, [filteredPlans, currentPage]);

  const stats = [
    {
      label: "Total plans",
      value: plans.length,
      description: "All configured plans",
      icon: Layers3,
      tone: "primary",
    },
    {
      label: "Active plans",
      value: plans.filter((plan) => plan.status === "active").length,
      description: "Available for businesses",
      icon: ShieldCheck,
      tone: "success",
    },
    {
      label: "Inactive plans",
      value: plans.filter((plan) => plan.status === "inactive").length,
      description: "Not available for new subscriptions",
      icon: X,
      tone: "danger",
    },
    {
      label: "Trial configuration",
      value: `${plans.length ? Math.min(...plans.map((plan) => plan.trialDays)) : 0}–${plans.length ? Math.max(...plans.map((plan) => plan.trialDays)) : 0} days`,
      description: "Configured trial durations",
      icon: Clock3,
      tone: "warning",
    },
  ];

  const openCreateEditor = () => {
    setEditingPlan(null);
    setForm(emptyForm);
    setFormError("");
    setIsEditorOpen(true);
  };

  const openEditEditor = (plan: Plan) => {
    setEditingPlan(plan);
    setForm(getFormData(plan));
    setFormError("");
    setIsEditorOpen(true);
    setSelectedPlan(null);
  };

  const closeEditor = () => {
    setIsEditorOpen(false);
    setEditingPlan(null);
    setForm(emptyForm);
    setFormError("");
  };

  const updateField = <K extends keyof PlanFormData>(
    field: K,
    value: PlanFormData[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleFeature = (featureKey: string) => {
    setForm((current) => ({
      ...current,
      features: current.features.includes(featureKey)
        ? current.features.filter((feature) => feature !== featureKey)
        : [...current.features, featureKey],
    }));
  };

  const savePlan = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const monthlyPrice = Number(form.monthlyPrice);
    const yearlyPrice = Number(form.yearlyPrice);
    const trialDays = Number(form.trialDays);

    const limits = [
      form.branches,
      form.staffAccounts,
      form.products,
    ];

    const invalidLimit = limits.some(
      (value) => value.trim() !== "" && (!Number.isInteger(Number(value)) || Number(value) < 1),
    );

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !Number.isFinite(monthlyPrice) ||
      monthlyPrice < 0 ||
      !Number.isFinite(yearlyPrice) ||
      yearlyPrice < 0 ||
      !Number.isInteger(trialDays) ||
      trialDays < 0 ||
      invalidLimit
    ) {
      setFormError(
        "Please enter valid plan details, prices, trial duration and limits.",
      );
      return;
    }

    const now = new Date().toISOString().slice(0, 10);

    if (editingPlan) {
      setPlans((current) =>
        current.map((plan) =>
          plan.id === editingPlan.id
            ? {
                ...plan,
                name: form.name.trim(),
                description: form.description.trim(),
                monthlyPrice,
                yearlyPrice,
                trialDays,
                limits: {
                  branches: getLimitValue(form.branches),
                  staffAccounts: getLimitValue(form.staffAccounts),
                  products: getLimitValue(form.products),
                },
                features: [...form.features],
                updatedAt: now,
              }
            : plan,
        ),
      );
    } else {
      const newPlan: Plan = {
        id: `PLN-${String(Date.now()).slice(-6)}`,
        name: form.name.trim(),
        description: form.description.trim(),
        monthlyPrice,
        yearlyPrice,
        trialDays,
        limits: {
          branches: getLimitValue(form.branches),
          staffAccounts: getLimitValue(form.staffAccounts),
          products: getLimitValue(form.products),
        },
        features: [...form.features],
        status: "active",
        createdAt: now,
        updatedAt: now,
      };

      setPlans((current) => [newPlan, ...current]);
      setCurrentPage(1);
    }

    closeEditor();
  };

  const confirmStatusChange = () => {
    if (!planToChange) return;

    const nextStatus: PlanStatus =
      planToChange.status === "active" ? "inactive" : "active";

    setPlans((current) =>
      current.map((plan) =>
        plan.id === planToChange.id
          ? { ...plan, status: nextStatus, updatedAt: new Date().toISOString().slice(0, 10) }
          : plan,
      ),
    );

    if (selectedPlan?.id === planToChange.id) {
      setSelectedPlan({ ...planToChange, status: nextStatus });
    }

    setPlanToChange(null);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const hasFilters = search !== "" || statusFilter !== "all";

  return (
    <div className={styles.page}>
      <PageHeader
        title="Plans & Pricing"
        description="Create and manage subscription packages, pricing and feature availability."
        actions={
          <button
            type="button"
            className={styles.primaryButton}
            onClick={openCreateEditor}
          >
            <Plus size={17} />
            Create Plan
          </button>
        }
      />

      <section className={styles.statsGrid} aria-label="Plan statistics">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card className={styles.statCard} key={stat.label}>
              <div className={styles.statIcon} data-tone={stat.tone}>
                <Icon size={19} />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>{stat.label}</span>
                <strong className={styles.statValue}>{stat.value}</strong>
                <span className={styles.statDescription}>
                  {stat.description}
                </span>
              </div>
            </Card>
          );
        })}
      </section>

      <Card className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Subscription Plans</h2>
            <p>Manage packages available to RetailOS businesses.</p>
          </div>
          <span className={styles.resultsCount}>
            {filteredPlans.length} results
          </span>
        </div>

        <div className={styles.toolbar}>
          <label className={styles.searchBox}>
            <Search size={17} />
            <input
              type="search"
              value={search}
              placeholder="Search plan name or ID..."
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="Search plans"
            />
          </label>

          <div className={styles.filters}>
            <label className={styles.filterControl}>
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by plan status"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>

            {hasFilters && (
              <button
                type="button"
                className={styles.resetButton}
                onClick={resetFilters}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className={styles.tableScroll}>
          <table className={styles.plansTable}>
            <thead>
              <tr>
                <th>Plan</th>
                <th>Monthly price</th>
                <th>Yearly price</th>
                <th>Billing interval</th>
                <th>Trial</th>
                <th>Limits</th>
                <th>Status</th>
                <th className={styles.actionsHeading}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedPlans.map((plan) => (
                <tr key={plan.id}>
                  <td>
                    <div className={styles.planCell}>
                      <span className={styles.planAvatar}>
                        <Layers3 size={18} />
                      </span>
                      <span className={styles.planInfo}>
                        <strong>{plan.name}</strong>
                        <small>{plan.id}</small>
                      </span>
                    </div>
                  </td>

                  <td>
                    <strong className={styles.priceText}>
                      {formatCurrency(plan.monthlyPrice)}
                    </strong>
                    <small className={styles.priceUnit}>/ month</small>
                  </td>

                  <td>
                    <strong className={styles.priceText}>
                      {formatCurrency(plan.yearlyPrice)}
                    </strong>
                    <small className={styles.priceUnit}>/ year</small>
                  </td>

                  <td>
                    <span className={styles.intervalText}>Monthly / Yearly</span>
                  </td>

                  <td>{plan.trialDays} days</td>

                  <td>
                    <span className={styles.limitSummary}>
                      {formatLimit(plan.limits.branches)} branches
                    </span>
                    <small className={styles.priceUnit}>
                      {formatLimit(plan.limits.staffAccounts)} staff
                    </small>
                  </td>

                  <td>
                    <span
                      className={styles.statusBadge}
                      data-status={plan.status}
                    >
                      <span />
                      {plan.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => setSelectedPlan(plan)}
                        aria-label={`Preview ${plan.name}`}
                        title="Preview"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => openEditEditor(plan)}
                        aria-label={`Edit ${plan.name}`}
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedPlans.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className={styles.emptyState}>
                      <Layers3 size={30} />
                      <strong>No plans found</strong>
                      <span>Try changing your search or filters.</span>
                      <button type="button" onClick={resetFilters}>
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.paginationWrapper}>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredPlans.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.tableFooter}>
          <span>
            Showing <strong>{paginatedPlans.length}</strong> of{" "}
            <strong>{filteredPlans.length}</strong> plans
          </span>
          <span className={styles.footerInfo}>
            <ShieldCheck size={15} />
            Plan changes are local to this preview
          </span>
        </div>
      </Card>

      <div className={styles.demoNotice}>
        <span />
        Sample platform data · No actual subscriptions or prices are changed
      </div>

      {isEditorOpen && (
        <div className={styles.modalBackdrop} onMouseDown={closeEditor}>
          <section
            className={styles.editorModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="plan-editor-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>PLAN CONFIGURATION</span>
                <h2 id="plan-editor-title">
                  {editingPlan ? "Edit plan" : "Create new plan"}
                </h2>
                <p>Configure pricing, limits and feature access.</p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={closeEditor}
                aria-label="Close editor"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={savePlan} className={styles.editorForm}>
              <div className={styles.formSection}>
                <h3>Basic information</h3>

                <div className={styles.formGrid}>
                  <label className={styles.formField}>
                    <span>Plan name *</span>
                    <input
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      placeholder="e.g. Professional"
                      required
                    />
                  </label>

                  <label className={styles.formField}>
                    <span>Trial duration (days) *</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.trialDays}
                      onChange={(event) => updateField("trialDays", event.target.value)}
                      required
                    />
                  </label>

                  <label className={`${styles.formField} ${styles.fullWidth}`}>
                    <span>Description *</span>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(event) => updateField("description", event.target.value)}
                      placeholder="Describe what this plan offers..."
                      required
                    />
                  </label>
                </div>
              </div>

              <div className={styles.formSection}>
                <h3>
                  <CircleDollarSign size={17} />
                  Pricing
                </h3>

                <div className={styles.formGrid}>
                  <label className={styles.formField}>
                    <span>Monthly price (PKR) *</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.monthlyPrice}
                      onChange={(event) => updateField("monthlyPrice", event.target.value)}
                      placeholder="999"
                      required
                    />
                  </label>

                  <label className={styles.formField}>
                    <span>Yearly price (PKR) *</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.yearlyPrice}
                      onChange={(event) => updateField("yearlyPrice", event.target.value)}
                      placeholder="9990"
                      required
                    />
                  </label>
                </div>
              </div>

              <div className={styles.formSection}>
                <h3>Usage limits</h3>
                <p className={styles.sectionHint}>
                  Leave a limit empty to configure it as unlimited.
                </p>

                <div className={styles.formGrid}>
                  <label className={styles.formField}>
                    <span>Branches</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.branches}
                      onChange={(event) => updateField("branches", event.target.value)}
                      placeholder="Unlimited"
                    />
                  </label>

                  <label className={styles.formField}>
                    <span>Staff accounts</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.staffAccounts}
                      onChange={(event) => updateField("staffAccounts", event.target.value)}
                      placeholder="Unlimited"
                    />
                  </label>

                  <label className={styles.formField}>
                    <span>Products</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.products}
                      onChange={(event) => updateField("products", event.target.value)}
                      placeholder="Unlimited"
                    />
                  </label>
                </div>
              </div>

              <div className={styles.formSection}>
                <h3>Feature access</h3>
                <div className={styles.featureGrid}>
                  {planFeatures.map((feature) => {
                    const checked = form.features.includes(feature.key);

                    return (
                      <label
                        className={styles.featureOption}
                        key={feature.key}
                        data-checked={checked}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFeature(feature.key)}
                        />
                        <span className={styles.featureCheck}>
                          {checked && <Check size={13} />}
                        </span>
                        <span>
                          <strong>{feature.label}</strong>
                          <small>{feature.description}</small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <p className={styles.formError} role="alert">
                  {formError}
                </p>
              )}

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeEditor}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.primaryButton}>
                  {editingPlan ? "Save changes" : "Create plan"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedPlan && (
        <div className={styles.drawerBackdrop} onMouseDown={() => setSelectedPlan(null)}>
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="plan-preview-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.eyebrow}>PLAN PREVIEW</span>
                <h2 id="plan-preview-title">{selectedPlan.name}</h2>
                <p>{selectedPlan.id}</p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedPlan(null)}
                aria-label="Close preview"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.previewDescription}>
                <p>{selectedPlan.description}</p>
                <span
                  className={styles.statusBadge}
                  data-status={selectedPlan.status}
                >
                  <span />
                  {selectedPlan.status === "active" ? "Active" : "Inactive"}
                </span>
              </div>

              <section className={styles.previewPriceGrid}>
                <div>
                  <span>Monthly</span>
                  <strong>{formatCurrency(selectedPlan.monthlyPrice)}</strong>
                  <small>per month</small>
                </div>
                <div>
                  <span>Yearly</span>
                  <strong>{formatCurrency(selectedPlan.yearlyPrice)}</strong>
                  <small>per year</small>
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>Plan limits</h3>
                <div className={styles.detailRow}>
                  <span>Branches</span>
                  <strong>{formatLimit(selectedPlan.limits.branches)}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>Staff accounts</span>
                  <strong>{formatLimit(selectedPlan.limits.staffAccounts)}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>Products</span>
                  <strong>{formatLimit(selectedPlan.limits.products)}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>Trial duration</span>
                  <strong>{selectedPlan.trialDays} days</strong>
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>Included features</h3>
                <div className={styles.previewFeatures}>
                  {planFeatures.map((feature) => {
                    const included = selectedPlan.features.includes(feature.key);

                    return (
                      <div
                        className={styles.previewFeature}
                        key={feature.key}
                        data-included={included}
                      >
                        {included ? <Check size={16} /> : <X size={16} />}
                        <span>{feature.label}</span>
                        <small>{included ? "Included" : "Not included"}</small>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>Plan history</h3>
                <div className={styles.detailRow}>
                  <span>Created</span>
                  <strong>{formatDate(selectedPlan.createdAt)}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>Last updated</span>
                  <strong>{formatDate(selectedPlan.updatedAt)}</strong>
                </div>
              </section>
            </div>

            <div className={styles.drawerFooter}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => openEditEditor(selectedPlan)}
              >
                <Edit size={16} />
                Edit plan
              </button>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={() => {
                  setPlanToChange(selectedPlan);
                  setSelectedPlan(null);
                }}
              >
                {selectedPlan.status === "active" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {planToChange && (
        <div className={styles.confirmBackdrop}>
          <div
            className={styles.confirmDialog}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="plan-confirm-title"
          >
            <span className={styles.confirmIcon}>
              <ShieldCheck size={22} />
            </span>
            <h2 id="plan-confirm-title">
              {planToChange.status === "active"
                ? "Deactivate this plan?"
                : "Activate this plan?"}
            </h2>
            <p>
              You are about to change the availability of{" "}
              <strong>{planToChange.name}</strong>. This only updates the local
              preview and does not modify existing subscriptions.
            </p>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setPlanToChange(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={confirmStatusChange}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
