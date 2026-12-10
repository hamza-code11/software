
"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  Eye,
  Filter,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";

import type {
  Business,
  BusinessStatus,
} from "../types/business";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination/pagination";

import {
  initialBusinesses,
  businessTypes,
  businessPlans,
  businessStatuses,
  businessTypeLabels,
  businessStatusLabels,
} from "../mock/businesses-data";

import styles from "./BusinessesView.module.css";

const PAGE_SIZE = 8;

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

export function BusinessesView() {
  const [businesses, setBusinesses] = useState(initialBusinesses);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedBusiness, setSelectedBusiness] =
    useState<Business | null>(null);

  const [businessToChange, setBusinessToChange] =
    useState<Business | null>(null);

  const filteredBusinesses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return businesses.filter((business) => {
      const matchesSearch =
        !query ||
        business.name.toLowerCase().includes(query) ||
        business.owner.toLowerCase().includes(query) ||
        business.id.toLowerCase().includes(query) ||
        business.email.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        business.status === statusFilter;

      const matchesType =
        typeFilter === "all" ||
        business.type === typeFilter;

      const matchesPlan =
        planFilter === "all" ||
        business.plan === planFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesPlan
      );
    });
  }, [
    businesses,
    search,
    statusFilter,
    typeFilter,
    planFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBusinesses.length / PAGE_SIZE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedBusinesses = filteredBusinesses.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const stats = [
    {
      label: "Total Businesses",
      value: businesses.length,
      description: "All registered accounts",
      icon: Building2,
      tone: "primary",
    },
    {
      label: "Active Businesses",
      value: businesses.filter(
        (business) => business.status === "active",
      ).length,
      description: "Currently operational",
      icon: ShieldCheck,
      tone: "success",
    },
    {
      label: "Trial Businesses",
      value: businesses.filter(
        (business) => business.status === "trial",
      ).length,
      description: "Using trial access",
      icon: CalendarDays,
      tone: "warning",
    },
    {
      label: "Suspended",
      value: businesses.filter(
        (business) => business.status === "suspended",
      ).length,
      description: "Access restricted",
      icon: Store,
      tone: "danger",
    },
  ];

  const hasFilters =
    search !== "" ||
    statusFilter !== "all" ||
    typeFilter !== "all" ||
    planFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
    setPlanFilter("all");
    setCurrentPage(1);
  };

  const updateStatus = () => {
    if (!businessToChange) return;

    const nextStatus: BusinessStatus =
      businessToChange.status === "suspended"
        ? "active"
        : "suspended";

    setBusinesses((current) =>
      current.map((business) =>
        business.id === businessToChange.id
          ? { ...business, status: nextStatus }
          : business,
      ),
    );

    if (selectedBusiness?.id === businessToChange.id) {
      setSelectedBusiness((current) =>
        current
          ? { ...current, status: nextStatus }
          : null,
      );
    }

    setBusinessToChange(null);
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Businesses"
        description="Manage registered businesses, account information and platform access."
        actions={
          <span className={styles.headerLabel}>
            <span />
            Platform Management
          </span>
        }
      />

      {/* Statistics */}
      <section
        className={styles.statsGrid}
        aria-label="Business statistics"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card className={styles.statCard} key={stat.label}>
              <div className={styles.statIcon} data-tone={stat.tone}>
                <Icon size={20} />
              </div>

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

      {/* Businesses table */}
      <Card className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Business Directory</h2>
            <p>
              Search and manage all businesses registered on RetailOS.
            </p>
          </div>

          <span className={styles.resultsCount}>
            {filteredBusinesses.length} results
          </span>
        </div>

        {/* Toolbar */}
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
              placeholder="Search business, owner, ID or email..."
              aria-label="Search businesses"
            />
          </label>

          <div className={styles.filters}>
            <label className={styles.filterControl}>
              <Filter size={15} />

              <select
                value={typeFilter}
                onChange={(event) => {
                  setTypeFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by business type"
              >
                <option value="all">All Business Types</option>

                {businessTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.filterControl}>
              <select
                value={planFilter}
                onChange={(event) => {
                  setPlanFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by subscription plan"
              >
                <option value="all">All Plans</option>

                {businessPlans.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.filterControl}>
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>

                {businessStatuses.map((status) => (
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
          <table className={styles.businessTable}>
            <thead>
              <tr>
                <th>Business</th>
                <th>Owner / Contact</th>
                <th>Business Type</th>
                <th>Plan</th>
                <th>Registered</th>
                <th>Status</th>
                <th className={styles.actionsHeading}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedBusinesses.map((business) => (
                <tr key={business.id}>
                  <td>
                    <div className={styles.businessCell}>
                      <span className={styles.businessAvatar}>
                        <Building2 size={18} />
                      </span>

                      <div className={styles.businessInfo}>
                        <strong>{business.name}</strong>
                        <small>{business.id}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className={styles.ownerCell}>
                      <strong>{business.owner}</strong>
                      <small>{business.email}</small>
                    </div>
                  </td>

                  <td>
                    <span className={styles.typeBadge}>
                      {businessTypeLabels[business.type]}
                    </span>
                  </td>

                  <td>
                    <span className={styles.planText}>
                      {business.plan}
                    </span>
                  </td>

                  <td>
                    <span className={styles.dateText}>
                      {formatDate(business.registeredAt)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={styles.statusBadge}
                      data-status={business.status}
                    >
                      {businessStatusLabels[business.status]}
                    </span>
                  </td>

                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => setSelectedBusiness(business)}
                        aria-label={`View ${business.name}`}
                        title="View details"
                      >
                        <Eye size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedBusinesses.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.emptyState}>
                      <Building2 size={30} />

                      <strong>No businesses found</strong>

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

        {/* Shared Pagination */}
        <div className={styles.paginationWrapper}>
          <Pagination
            currentPage={safePage}
            totalItems={filteredBusinesses.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.tableFooter}>
          <span>
            Showing <strong>{paginatedBusinesses.length}</strong> of{" "}
            <strong>{filteredBusinesses.length}</strong> filtered businesses
          </span>

          <span className={styles.footerInfo}>
            <Building2 size={15} />
            {businesses.length} registered accounts
          </span>
        </div>
      </Card>

      <div className={styles.demoNotice}>
        <span />
        Sample platform data · Changes are local to this preview
      </div>

      {/* Business Detail Drawer */}
      {selectedBusiness && (
        <div
          className={styles.drawerBackdrop}
          onMouseDown={() => setSelectedBusiness(null)}
        >
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="business-detail-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <div>
                <span>BUSINESS DETAILS</span>
                <h2 id="business-detail-title">
                  Business Profile
                </h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedBusiness(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.profileBlock}>
                <span className={styles.profileAvatar}>
                  <Building2 size={24} />
                </span>

                <div>
                  <h3>{selectedBusiness.name}</h3>
                  <p>{selectedBusiness.id}</p>

                  <span
                    className={styles.statusBadge}
                    data-status={selectedBusiness.status}
                  >
                    {businessStatusLabels[selectedBusiness.status]}
                  </span>
                </div>
              </div>

              <section className={styles.detailSection}>
                <h3>Business Information</h3>

                <div className={styles.detailRow}>
                  <span>Business type</span>
                  <strong>
                    {businessTypeLabels[selectedBusiness.type]}
                  </strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Subscription plan</span>
                  <strong>{selectedBusiness.plan}</strong>
                </div>

                <div className={styles.detailRow}>
                  <span>Registration date</span>
                  <strong>
                    {formatDate(selectedBusiness.registeredAt)}
                  </strong>
                </div>

                <div className={styles.detailRow}>
                  <span>City</span>
                  <strong>{selectedBusiness.city}</strong>
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>Owner Contact</h3>

                <div className={styles.contactRow}>
                  <Mail size={16} />
                  <span>{selectedBusiness.email}</span>
                </div>

                <div className={styles.contactRow}>
                  <Phone size={16} />
                  <span>{selectedBusiness.phone}</span>
                </div>

                <div className={styles.contactRow}>
                  <MapPin size={16} />
                  <span>{selectedBusiness.city}, Pakistan</span>
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>Platform Usage</h3>

                <div className={styles.usageGrid}>
                  <div>
                    <Store size={17} />
                    <strong>{selectedBusiness.branches}</strong>
                    <span>Branches</span>
                  </div>

                  <div>
                    <Users size={17} />
                    <strong>{selectedBusiness.users}</strong>
                    <span>Users</span>
                  </div>
                </div>

                <div className={styles.detailRow}>
                  <span>Last activity</span>
                  <strong>{selectedBusiness.lastActivity}</strong>
                </div>
              </section>
            </div>

            <div className={styles.drawerFooter}>
              {selectedBusiness.status !== "closed" && (
                <button
                  type="button"
                  className={styles.statusAction}
                  data-danger={selectedBusiness.status !== "suspended"}
                  onClick={() => setBusinessToChange(selectedBusiness)}
                >
                  {selectedBusiness.status === "suspended"
                    ? "Activate Account"
                    : "Suspend Account"}
                </button>
              )}

              <button
                type="button"
                className={styles.doneButton}
                onClick={() => setSelectedBusiness(null)}
              >
                Done
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Confirmation Dialog */}
      {businessToChange && (
        <div className={styles.confirmBackdrop}>
          <div
            className={styles.confirmDialog}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <span className={styles.confirmIcon}>
              <ShieldCheck size={22} />
            </span>

            <h2 id="confirm-title">
              {businessToChange.status === "suspended"
                ? "Activate this business?"
                : "Suspend this business?"}
            </h2>

            <p>
              You are about to change access for{" "}
              <strong>{businessToChange.name}</strong>.
              This is a demo interaction. No actual account will be changed.
            </p>

            <div className={styles.confirmActions}>
              <button
                type="button"
                onClick={() => setBusinessToChange(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmPrimary}
                onClick={updateStatus}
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

