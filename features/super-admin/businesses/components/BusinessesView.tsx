
"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Mail,
  MapPin,
  MoreHorizontal,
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

import {
  initialBusinesses,
  businessTypes,
  businessPlans,
  businessStatuses,
  businessTypeLabels,
  businessStatusLabels,
} from "../mock/businesses-data";

import styles from "./BusinessesView.module.css";

const PAGE_SIZE = 6;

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
      label: "Total businesses",
      value: businesses.length,
      helper: "All registered accounts",
      icon: Building2,
      tone: "primary",
    },
    {
      label: "Active businesses",
      value: businesses.filter(
        (item) => item.status === "active",
      ).length,
      helper: "Currently operational",
      icon: ShieldCheck,
      tone: "success",
    },
    {
      label: "Trial businesses",
      value: businesses.filter(
        (item) => item.status === "trial",
      ).length,
      helper: "Using trial access",
      icon: CalendarDays,
      tone: "warning",
    },
    {
      label: "Suspended",
      value: businesses.filter(
        (item) => item.status === "suspended",
      ).length,
      helper: "Access restricted",
      icon: Store,
      tone: "danger",
    },
  ];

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
      setSelectedBusiness({
        ...selectedBusiness,
        status: nextStatus,
      });
    }

    setBusinessToChange(null);
  };

  const hasFilters =
    search !== "" ||
    statusFilter !== "all" ||
    typeFilter !== "all" ||
    planFilter !== "all";

  return (
    <div className={styles.page}>
      <PageHeader
        title="Businesses"
        description="Manage registered businesses and their access to the RetailOS platform."
        actions={
          <div className={styles.headerMeta}>
            <span className={styles.liveDot} />
            Platform overview
          </div>
        }
      />

      <section
        className={styles.statsGrid}
        aria-label="Business statistics"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card className={styles.statCard} key={stat.label}>
              <div className={styles.statTop}>
                <span className={styles.statLabel}>
                  {stat.label}
                </span>

                <span
                  className={styles.statIcon}
                  data-tone={stat.tone}
                >
                  <Icon size={19} aria-hidden />
                </span>
              </div>

              <strong className={styles.statValue}>
                {stat.value}
              </strong>

              <span className={styles.statHelper}>
                {stat.helper}
              </span>
            </Card>
          );
        })}
      </section>

      <Card className={styles.tableCard}>
        <div className={styles.tableHeading}>
          <div>
            <h2 className={styles.sectionTitle}>
              Registered businesses
            </h2>

            <p className={styles.sectionDescription}>
              View and manage all businesses registered on your platform.
            </p>
          </div>

          <span className={styles.totalBadge}>
            {filteredBusinesses.length} businesses
          </span>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={17} aria-hidden />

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
          </div>

          <div className={styles.filters}>
            <label className={styles.filterControl}>
              <Filter size={15} aria-hidden />

              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>

                {businessStatuses.map((status) => (
                  <option
                    value={status.value}
                    key={status.value}
                  >
                    {status.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.filterControl}>
              <select
                value={typeFilter}
                onChange={(event) => {
                  setTypeFilter(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by business type"
              >
                <option value="all">All types</option>

                {businessTypes.map((type) => (
                  <option
                    value={type.value}
                    key={type.value}
                  >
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
                aria-label="Filter by plan"
              >
                <option value="all">All plans</option>

                {businessPlans.map((plan) => (
                  <option value={plan} key={plan}>
                    {plan}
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

        <div className={styles.tableScroll}>
          <table className={styles.businessTable}>
            <thead>
              <tr>
                <th>Business</th>
                <th>Business type</th>
                <th>Plan</th>
                <th>Registered</th>
                <th>Status</th>
                <th className={styles.actionsHeading}>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedBusinesses.map((business) => (
                <tr key={business.id}>
                  <td>
                    <div className={styles.businessCell}>
                      <span className={styles.businessAvatar}>
                        {business.name.charAt(0)}
                      </span>

                      <span className={styles.businessInfo}>
                        <strong>{business.name}</strong>
                        <small>
                          {business.id} · {business.owner}
                        </small>
                      </span>
                    </div>
                  </td>

                  <td>
                    <span className={styles.typeText}>
                      {businessTypeLabels[business.type]}
                    </span>
                  </td>

                  <td>
                    <span className={styles.planBadge}>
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
                      <span />
                      {businessStatusLabels[business.status]}
                    </span>
                  </td>

                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() => setSelectedBusiness(business)}
                        aria-label={`View ${business.name}`}
                      >
                        <Eye size={15} />
                        <span>View</span>
                      </button>

                      <button
                        type="button"
                        className={styles.moreButton}
                        onClick={() => setSelectedBusiness(business)}
                        aria-label={`More details for ${business.name}`}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedBusinesses.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className={styles.emptyState}>
                      <Building2 size={28} />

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

        <div className={styles.pagination}>
          <span>
            Showing{" "}
            <strong>
              {filteredBusinesses.length === 0
                ? 0
                : (safePage - 1) * PAGE_SIZE + 1}
              –
              {Math.min(
                safePage * PAGE_SIZE,
                filteredBusinesses.length,
              )}
            </strong>{" "}
            of <strong>{filteredBusinesses.length}</strong> businesses
          </span>

          <div className={styles.pageControls}>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span>
              Page {safePage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1),
                )
              }
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </Card>

      <div className={styles.demoNotice}>
        <span />
        Sample platform data · Changes are local to this preview
      </div>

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
                <span className={styles.drawerEyebrow}>
                  BUSINESS DETAILS
                </span>

                <h2 id="business-detail-title">
                  Business profile
                </h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedBusiness(null)}
                aria-label="Close business details"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.profileBlock}>
                <span className={styles.profileAvatar}>
                  {selectedBusiness.name.charAt(0)}
                </span>

                <div>
                  <h3>{selectedBusiness.name}</h3>
                  <p>{selectedBusiness.id}</p>

                  <span
                    className={styles.statusBadge}
                    data-status={selectedBusiness.status}
                  >
                    <span />
                    {businessStatusLabels[selectedBusiness.status]}
                  </span>
                </div>
              </div>

              <section className={styles.detailSection}>
                <h3>Business information</h3>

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
                <h3>Owner contact</h3>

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
                  <span>
                    {selectedBusiness.city}, Pakistan
                  </span>
                </div>
              </section>

              <section className={styles.detailSection}>
                <h3>Platform usage</h3>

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

              <div className={styles.drawerNote}>
                <ShieldCheck size={17} />
                <p>
                  Business account information is shown for platform
                  administration only.
                </p>
              </div>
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
                    ? "Activate account"
                    : "Suspend account"}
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

      {businessToChange && (
        <div className={styles.confirmBackdrop}>
          <div
            className={styles.confirmDialog}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="business-confirm-title"
          >
            <span className={styles.confirmIcon}>
              <ShieldCheck size={22} />
            </span>

            <h2 id="business-confirm-title">
              {businessToChange.status === "suspended"
                ? "Activate this business?"
                : "Suspend this business?"}
            </h2>

            <p>
              You are about to change access for{" "}
              <strong>{businessToChange.name}</strong>.
              This is a demo interaction; no platform account is
              actually changed.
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

