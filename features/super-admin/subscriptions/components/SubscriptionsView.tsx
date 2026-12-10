"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Eye,
  Filter,
  History,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

import type {
  Subscription,
} from "../types/subscription";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination/pagination";

import {
  initialSubscriptions,
  subscriptionStatuses,
  subscriptionStatusLabels,
} from "../mock/subscriptions-data";

import styles from "./SubscriptionsView.module.css";

const PAGE_SIZE = 8;

type ActionType = "cancel" | "extend";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);

export function SubscriptionsView() {
  const [subscriptions, setSubscriptions] =
    useState(initialSubscriptions);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [cycleFilter, setCycleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null);

  const [pendingAction, setPendingAction] = useState<{
    subscription: Subscription;
    type: ActionType;
  } | null>(null);

  const filteredSubscriptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return subscriptions.filter((subscription) => {
      const matchesSearch =
        !query ||
        subscription.businessName.toLowerCase().includes(query) ||
        subscription.businessId.toLowerCase().includes(query) ||
        subscription.id.toLowerCase().includes(query) ||
        subscription.owner.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        subscription.status === statusFilter;

      const matchesPlan =
        planFilter === "all" ||
        subscription.plan === planFilter;

      const matchesCycle =
        cycleFilter === "all" ||
        subscription.billingCycle === cycleFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPlan &&
        matchesCycle
      );
    });
  }, [
    subscriptions,
    search,
    statusFilter,
    planFilter,
    cycleFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubscriptions.length / PAGE_SIZE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedSubscriptions = filteredSubscriptions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const stats = [
    {
      label: "Total Subscriptions",
      value: subscriptions.length,
      description: "All subscription records",
      icon: CreditCard,
      tone: "primary",
    },
    {
      label: "Active",
      value: subscriptions.filter(
        (item) => item.status === "active",
      ).length,
      description: "Currently subscribed",
      icon: CheckCircle2,
      tone: "success",
    },
    {
      label: "Trial",
      value: subscriptions.filter(
        (item) => item.status === "trial",
      ).length,
      description: "Trial access",
      icon: Clock3,
      tone: "warning",
    },
    {
      label: "Past Due",
      value: subscriptions.filter(
        (item) => item.status === "past_due",
      ).length,
      description: "Payment needs attention",
      icon: ShieldAlert,
      tone: "danger",
    },
  ];

  const hasFilters =
    search !== "" ||
    statusFilter !== "all" ||
    planFilter !== "all" ||
    cycleFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPlanFilter("all");
    setCycleFilter("all");
    setCurrentPage(1);
  };

  const executeAction = () => {
    if (!pendingAction) return;

    const { subscription, type } = pendingAction;

    setSubscriptions((current) =>
      current.map((item) => {
        if (item.id !== subscription.id) return item;

        if (type === "cancel") {
          return {
            ...item,
            status: "cancelled",
          };
        }

        const currentRenewal = new Date(
          `${item.renewalDate}T00:00:00`,
        );

        currentRenewal.setDate(currentRenewal.getDate() + 30);

        return {
          ...item,
          renewalDate: currentRenewal
            .toISOString()
            .slice(0, 10),
          status: "active",
        };
      }),
    );

    if (selectedSubscription?.id === subscription.id) {
      setSelectedSubscription((current) => {
        if (!current) return null;

        if (type === "cancel") {
          return { ...current, status: "cancelled" };
        }

        const nextDate = new Date(
          `${current.renewalDate}T00:00:00`,
        );

        nextDate.setDate(nextDate.getDate() + 30);

        return {
          ...current,
          renewalDate: nextDate.toISOString().slice(0, 10),
          status: "active",
        };
      });
    }

    setPendingAction(null);
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Subscriptions"
        description="Monitor business subscriptions, billing cycles, renewals and expiry."
        actions={
          <span className={styles.headerLabel}>
            <span />
            Subscription Management
          </span>
        }
      />

      {/* Statistics */}
      <section className={styles.statsGrid}>
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card className={styles.statCard} key={stat.label}>
              <span
                className={styles.statIcon}
                data-tone={stat.tone}
              >
                <Icon size={20} />
              </span>

              <div className={styles.statContent}>
                <span className={styles.statLabel}>
                  {stat.label}
                </span>

                <strong className={styles.statValue}>
                  {stat.value}
                </strong>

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
            <h2>Subscription Directory</h2>
            <p>
              View and manage subscription records across all businesses.
            </p>
          </div>

          <span className={styles.resultsCount}>
            {filteredSubscriptions.length} results
          </span>
        </div>

        {/* Search and filters */}
        <div className={styles.toolbar}>
          <label className={styles.searchBox}>
            <Search size={17} />

            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search business, subscription ID or owner..."
              aria-label="Search subscriptions"
            />
          </label>

          <div className={styles.filters}>
            <label className={styles.filterControl}>
              <Filter size={15} />

              <select
                value={planFilter}
                onChange={(event) => {
                  setPlanFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by plan"
              >
                <option value="all">All Plans</option>
                <option value="Starter">Starter</option>
                <option value="Professional">Professional</option>
                <option value="Business">Business</option>
              </select>
            </label>

            <label className={styles.filterControl}>
              <select
                value={cycleFilter}
                onChange={(event) => {
                  setCycleFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by billing cycle"
              >
                <option value="all">All Billing Cycles</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </label>

            <label className={styles.filterControl}>
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by subscription status"
              >
                <option value="all">All Statuses</option>

                {subscriptionStatuses.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>
                ))}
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

        {/* Table */}
        <div className={styles.tableScroll}>
          <table className={styles.subscriptionTable}>
            <thead>
              <tr>
                <th>Business</th>
                <th>Plan</th>
                <th>Billing Cycle</th>
                <th>Amount</th>
                <th>Start Date</th>
                <th>Renewal / Expiry</th>
                <th>Status</th>
                <th className={styles.actionsHeading}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedSubscriptions.map((subscription) => (
                <tr key={subscription.id}>
                  <td>
                    <div className={styles.businessCell}>
                      <span className={styles.businessAvatar}>
                        <CreditCard size={18} />
                      </span>

                      <div className={styles.businessInfo}>
                        <strong>{subscription.businessName}</strong>
                        <small>
                          {subscription.businessId}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className={styles.planBadge}>
                      {subscription.plan}
                    </span>
                  </td>

                  <td>
                    <span className={styles.cycleText}>
                      {subscription.billingCycle === "monthly"
                        ? "Monthly"
                        : "Yearly"}
                    </span>
                  </td>

                  <td>
                    <strong className={styles.amountText}>
                      {formatCurrency(subscription.amount)}
                    </strong>
                  </td>

                  <td>
                    <span className={styles.dateText}>
                      {formatDate(subscription.startDate)}
                    </span>
                  </td>

                  <td>
                    <span className={styles.dateText}>
                      {formatDate(subscription.renewalDate)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={styles.statusBadge}
                      data-status={subscription.status}
                    >
                      {subscriptionStatusLabels[subscription.status]}
                    </span>
                  </td>

                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() =>
                          setSelectedSubscription(subscription)
                        }
                        aria-label={`View ${subscription.id}`}
                        title="View details"
                      >
                        <Eye size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedSubscriptions.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className={styles.emptyState}>
                      <CreditCard size={30} />
                      <strong>No subscriptions found</strong>
                      <span>
                        Try changing your search or filters.
                      </span>
                      <button
                        type="button"
                        onClick={resetFilters}
                      >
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
            currentPage={safePage}
            totalItems={filteredSubscriptions.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.tableFooter}>
          <span>
            Showing <strong>{paginatedSubscriptions.length}</strong> of{" "}
            <strong>{filteredSubscriptions.length}</strong> filtered subscriptions
          </span>

          <span className={styles.footerInfo}>
            <CreditCard size={15} />
            {subscriptions.length} subscription records
          </span>
        </div>
      </Card>

      <div className={styles.demoNotice}>
        <span />
        Sample subscription data · Changes are local to this preview
      </div>

      {/* Subscription detail drawer */}
      {selectedSubscription && (
        <div
          className={styles.drawerBackdrop}
          onMouseDown={() => setSelectedSubscription(null)}
        >
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="subscription-detail-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <div>
                <span>SUBSCRIPTION DETAILS</span>
                <h2 id="subscription-detail-title">
                  Subscription Profile
                </h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedSubscription(null)}
                aria-label="Close subscription details"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.profileBlock}>
                <span className={styles.profileAvatar}>
                  <CreditCard size={24} />
                </span>

                <div>
                  <h3>{selectedSubscription.businessName}</h3>
                  <p>{selectedSubscription.id}</p>

                  <span
                    className={styles.statusBadge}
                    data-status={selectedSubscription.status}
                  >
                    {subscriptionStatusLabels[selectedSubscription.status]}
                  </span>
                </div>
              </div>

              <section className={styles.detailSection}>
                <h3>Subscription Information</h3>

                <div className={styles.detailRow}>
                  <span>Business ID</span>
                  <strong>{selectedSubscription.businessId}</strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Plan</span>
                  <strong>{selectedSubscription.plan}</strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Billing cycle</span>
                  <strong>
                    {selectedSubscription.billingCycle}
                  </strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Subscription amount</span>
                  <strong>
                    {formatCurrency(selectedSubscription.amount)}
                  </strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Start date</span>
                  <strong>
                    {formatDate(selectedSubscription.startDate)}
                  </strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Renewal / expiry</span>
                  <strong>
                    {formatDate(selectedSubscription.renewalDate)}
                  </strong>
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>Business Owner</h3>

                <div className={styles.detailRow}>
                  <span>Name</span>
                  <strong>{selectedSubscription.owner}</strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Email</span>
                  <strong>{selectedSubscription.email}</strong>
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>
                  <History size={16} />
                  Plan History
                </h3>

                {selectedSubscription.history.length === 0 ? (
                  <p className={styles.historyEmpty}>
                    No plan history available.
                  </p>
                ) : (
                  <div className={styles.historyList}>
                    {selectedSubscription.history.map((item, index) => (
                      <div
                        className={styles.historyItem}
                        key={`${item.date}-${index}`}
                      >
                        <span className={styles.historyDot} />
                        <div>
                          <strong>{item.plan}</strong>
                          <p>{item.description}</p>
                          <small>{formatDate(item.date)}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className={styles.detailSection}>
                <h3>
                  <CreditCard size={16} />
                  Payment History
                </h3>

                {selectedSubscription.payments.length === 0 ? (
                  <p className={styles.historyEmpty}>
                    No payment records available.
                  </p>
                ) : (
                  <div className={styles.paymentList}>
                    {selectedSubscription.payments.map((payment) => (
                      <div
                        className={styles.paymentItem}
                        key={payment.reference}
                      >
                        <div>
                          <strong>{payment.reference}</strong>
                          <small>{formatDate(payment.date)}</small>
                        </div>

                        <div>
                          <strong>
                            {formatCurrency(payment.amount)}
                          </strong>
                          <span
                            className={styles.paymentStatus}
                            data-status={payment.status}
                          >
                            {payment.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className={styles.drawerFooter}>
              {selectedSubscription.status !== "cancelled" &&
                selectedSubscription.status !== "expired" && (
                  <button
                    type="button"
                    className={styles.cancelAction}
                    onClick={() =>
                      setPendingAction({
                        subscription: selectedSubscription,
                        type: "cancel",
                      })
                    }
                  >
                    Cancel Subscription
                  </button>
                )}

              {selectedSubscription.status !== "cancelled" &&
                selectedSubscription.status !== "expired" && (
                  <button
                    type="button"
                    className={styles.extendAction}
                    onClick={() =>
                      setPendingAction({
                        subscription: selectedSubscription,
                        type: "extend",
                      })
                    }
                  >
                    <RefreshCw size={15} />
                    Extend 30 Days
                  </button>
                )}
            </div>
          </aside>
        </div>
      )}

      {/* Confirmation dialog */}
      {pendingAction && (
        <div className={styles.confirmBackdrop}>
          <div
            className={styles.confirmDialog}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="subscription-confirm-title"
          >
            <span className={styles.confirmIcon}>
              {pendingAction.type === "cancel" ? (
                <ShieldAlert size={22} />
              ) : (
                <CalendarDays size={22} />
              )}
            </span>

            <h2 id="subscription-confirm-title">
              {pendingAction.type === "cancel"
                ? "Cancel subscription?"
                : "Extend subscription?"}
            </h2>

            <p>
              {pendingAction.type === "cancel"
                ? "You are about to cancel the subscription for"
                : "You are about to extend the renewal date by 30 days for"}{" "}
              <strong>
                {pendingAction.subscription.businessName}
              </strong>.
              This is a local demo action only.
            </p>

            <div className={styles.confirmActions}>
              <button
                type="button"
                onClick={() => setPendingAction(null)}
              >
                Go Back
              </button>

              <button
                type="button"
                className={styles.confirmPrimary}
                onClick={executeAction}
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

