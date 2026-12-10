
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  Search,
  Eye,
  ShieldCheck,
  CreditCard,
  Settings,
  Building2,
  UserCog,
  X,
  Clock3,
  Filter,
  RotateCcw,
  FileText,
} from "lucide-react";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination/pagination";

import {
  initialActivityLogs,
  activityActionLabels,
} from "../mock/activity-logs-data";

import type {
  ActivityAction,
  ActivityLog,
} from "../types/activity-log";

import styles from "./ActivityLogsView.module.css";

const PAGE_SIZE = 8;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

const formatTime = (value: string) =>
  new Intl.DateTimeFormat("en-PK", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));

const actionIcons: Record<ActivityAction, typeof Activity> = {
  account_suspended: Building2,
  account_activated: ShieldCheck,
  plan_changed: CreditCard,
  payment_refunded: CreditCard,
  role_changed: UserCog,
  settings_updated: Settings,
};

export function ActivityLogsView() {
  const [logs] = useState<ActivityLog[]>(initialActivityLogs);
  const [search, setSearch] = useState("");
  const [selectedAdmin, setSelectedAdmin] = useState("all");
  const [selectedAction, setSelectedAction] = useState("all");
  const [businessFilter, setBusinessFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);

  const admins = useMemo(
    () => [...new Set(logs.map((log) => log.actorName))],
    [logs]
  );

  const businesses = useMemo(
    () => [...new Set(logs.map((log) => log.affectedBusiness))],
    [logs]
  );

  const filteredLogs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          log.id,
          log.actorName,
          log.actorEmail,
          log.action,
          activityActionLabels[log.action],
          log.affectedRecord,
          log.affectedBusiness,
          log.description,
        ].some((value) => value.toLowerCase().includes(normalizedSearch));

      const matchesAdmin =
        selectedAdmin === "all" || log.actorName === selectedAdmin;

      const matchesAction =
        selectedAction === "all" || log.action === selectedAction;

      const matchesBusiness =
        businessFilter === "all" ||
        log.affectedBusiness === businessFilter;

      const logDate = log.timestamp.slice(0, 10);
      const matchesFrom = !dateFrom || logDate >= dateFrom;
      const matchesTo = !dateTo || logDate <= dateTo;

      return (
        matchesSearch &&
        matchesAdmin &&
        matchesAction &&
        matchesBusiness &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [
    logs,
    search,
    selectedAdmin,
    selectedAction,
    businessFilter,
    dateFrom,
    dateTo,
  ]);

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const today = "2026-12-11";

  const todayCount = logs.filter(
    (log) => log.timestamp.slice(0, 10) === today
  ).length;

  const sensitiveActions = logs.filter((log) =>
    ["account_suspended", "payment_refunded", "role_changed"].includes(
      log.action
    )
  ).length;

  const uniqueAdmins = new Set(logs.map((log) => log.actorEmail)).size;

  const resetFilters = () => {
    setSearch("");
    setSelectedAdmin("all");
    setSelectedAction("all");
    setBusinessFilter("all");
    setDateFrom("");
    setDateTo("");
    setCurrentPage(1);
  };

  const hasFilters =
    search ||
    selectedAdmin !== "all" ||
    selectedAction !== "all" ||
    businessFilter !== "all" ||
    dateFrom ||
    dateTo;

  const handleFilterChange = (callback: () => void) => {
    callback();
    setCurrentPage(1);
  };

  const getActionClass = (action: ActivityAction) => {
    switch (action) {
      case "account_suspended":
      case "payment_refunded":
        return styles.danger;
      case "account_activated":
        return styles.success;
      case "plan_changed":
        return styles.info;
      case "role_changed":
        return styles.purple;
      case "settings_updated":
        return styles.neutral;
    }
  };

  const getActorInitials = (name: string) =>
    name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <div className={styles.page}>
      <PageHeader
        title="Activity Logs"
        description="Monitor administrative actions and maintain platform accountability."
      />

      {/* Summary cards */}
      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <Activity size={20} />
          </div>
          <div className={styles.statContent}>
            <span>Total Activities</span>
            <strong>{logs.length}</strong>
            <small>Recorded platform actions</small>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blue}`}>
            <CalendarDays size={20} />
          </div>
          <div className={styles.statContent}>
            <span>Today's Activities</span>
            <strong>{todayCount}</strong>
            <small>Actions recorded today</small>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.amber}`}>
            <ShieldCheck size={20} />
          </div>
          <div className={styles.statContent}>
            <span>Sensitive Actions</span>
            <strong>{sensitiveActions}</strong>
            <small>Security and financial actions</small>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.purple}`}>
            <UserCog size={20} />
          </div>
          <div className={styles.statContent}>
            <span>Active Administrators</span>
            <strong>{uniqueAdmins}</strong>
            <small>Admins with recorded activity</small>
          </div>
        </Card>
      </section>

      {/* Activity table */}
      <section className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Platform Activity History</h2>
            <p>Review actions performed by platform administrators.</p>
          </div>

          <span className={styles.resultCount}>
            {filteredLogs.length} results
          </span>
        </div>

        {/* Search and filters */}
        <div className={styles.filterSection}>
          <div className={styles.searchBox}>
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) =>
                handleFilterChange(() => setSearch(event.target.value))
              }
              placeholder="Search log ID, admin, business or record..."
              aria-label="Search activity logs"
            />
          </div>

          <div className={styles.filters}>
            <label className={styles.filterField}>
              <span>Administrator</span>
              <select
                value={selectedAdmin}
                onChange={(event) =>
                  handleFilterChange(() =>
                    setSelectedAdmin(event.target.value)
                  )
                }
              >
                <option value="all">All Administrators</option>
                {admins.map((admin) => (
                  <option key={admin} value={admin}>
                    {admin}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.filterField}>
              <span>Action Type</span>
              <select
                value={selectedAction}
                onChange={(event) =>
                  handleFilterChange(() =>
                    setSelectedAction(event.target.value)
                  )
                }
              >
                <option value="all">All Actions</option>
                {Object.entries(activityActionLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.filterField}>
              <span>Affected Business</span>
              <select
                value={businessFilter}
                onChange={(event) =>
                  handleFilterChange(() =>
                    setBusinessFilter(event.target.value)
                  )
                }
              >
                <option value="all">All Records</option>
                {businesses.map((business) => (
                  <option key={business} value={business}>
                    {business}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.filterField}>
              <span>From Date</span>
              <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(event) =>
                  handleFilterChange(() => setDateFrom(event.target.value))
                }
              />
            </label>

            <label className={styles.filterField}>
              <span>To Date</span>
              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(event) =>
                  handleFilterChange(() => setDateTo(event.target.value))
                }
              />
            </label>

            {hasFilters && (
              <button
                type="button"
                className={styles.resetButton}
                onClick={resetFilters}
              >
                <RotateCcw size={14} />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>LOG ID</th>
                <th>ADMINISTRATOR</th>
                <th>ACTION</th>
                <th>AFFECTED RECORD</th>
                <th>DATE & TIME</th>
                <th>DETAILS</th>
              </tr>
            </thead>

            <tbody>
              {paginatedLogs.map((log) => {
                const ActionIcon = actionIcons[log.action];

                return (
                  <tr key={log.id}>
                    <td className={styles.logId}>{log.id}</td>

                    <td>
                      <div className={styles.actorCell}>
                        <span className={styles.avatar}>
                          {getActorInitials(log.actorName)}
                        </span>
                        <div>
                          <strong>{log.actorName}</strong>
                          <small>{log.actorRole}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`${styles.actionBadge} ${getActionClass(
                          log.action
                        )}`}
                      >
                        <ActionIcon size={13} />
                        {activityActionLabels[log.action]}
                      </span>
                    </td>

                    <td>
                      <div className={styles.recordCell}>
                        <strong>{log.affectedBusiness}</strong>
                        <small>{log.affectedRecord}</small>
                      </div>
                    </td>

                    <td>
                      <div className={styles.dateCell}>
                        <strong>{formatDate(log.timestamp)}</strong>
                        <small>{formatTime(log.timestamp)}</small>
                      </div>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() => setSelectedLog(log)}
                        aria-label={`View details for ${log.id}`}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}

              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className={styles.emptyState}>
                      <FileText size={30} />
                      <strong>No activity logs found</strong>
                      <p>Try adjusting your search or filters.</p>
                      {hasFilters && (
                        <button type="button" onClick={resetFilters}>
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Shared pagination */}
        <div className={styles.paginationRow}>
          <span className={styles.showingText}>
            Showing{" "}
            <strong>
              {filteredLogs.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}
              –{Math.min(currentPage * PAGE_SIZE, filteredLogs.length)}
            </strong>{" "}
            of <strong>{filteredLogs.length}</strong>
          </span>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredLogs.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.panelFooter}>
          <span>
            Showing {filteredLogs.length} of {logs.length} recorded activities
          </span>
          <span className={styles.readOnlyInfo}>
            <ShieldCheck size={14} />
            Read-only audit history
          </span>
        </div>
      </section>

      {/* Details drawer */}
      {selectedLog && (
        <div
          className={styles.drawerOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedLog(null);
            }
          }}
        >
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-detail-title"
          >
            <div className={styles.drawerHeader}>
              <div>
                <span>ACTIVITY DETAILS</span>
                <h2 id="activity-detail-title">Audit Record</h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedLog(null)}
                aria-label="Close activity details"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.detailBanner}>
                <span className={styles.detailBannerIcon}>
                  <Activity size={22} />
                </span>
                <div>
                  <strong>
                    {activityActionLabels[selectedLog.action]}
                  </strong>
                  <small>{selectedLog.id}</small>
                </div>
              </div>

              <DetailGroup title="Administrator">
                <DetailRow label="Name" value={selectedLog.actorName} />
                <DetailRow label="Email" value={selectedLog.actorEmail} />
                <DetailRow label="Role" value={selectedLog.actorRole} />
              </DetailGroup>

              <DetailGroup title="Affected Record">
                <DetailRow
                  label="Business / Context"
                  value={selectedLog.affectedBusiness}
                />
                <DetailRow
                  label="Record ID"
                  value={selectedLog.affectedRecord}
                />
              </DetailGroup>

              <DetailGroup title="Action Information">
                <DetailRow
                  label="Action"
                  value={activityActionLabels[selectedLog.action]}
                />
                <DetailRow
                  label="Description"
                  value={selectedLog.description}
                />
                <DetailRow
                  label="Additional Context"
                  value={selectedLog.context}
                />
              </DetailGroup>

              <DetailGroup title="Request Information">
                <DetailRow
                  label="Date"
                  value={formatDate(selectedLog.timestamp)}
                />
                <DetailRow
                  label="Time"
                  value={formatTime(selectedLog.timestamp)}
                />
                <DetailRow
                  label="IP Address"
                  value={selectedLog.ipAddress}
                />
              </DetailGroup>

              <div className={styles.auditNotice}>
                <ShieldCheck size={17} />
                <p>
                  This is a read-only audit record. Activity history cannot
                  be edited or deleted from this interface.
                </p>
              </div>
            </div>

            <div className={styles.drawerFooter}>
              <button
                type="button"
                className={styles.closeFooterButton}
                onClick={() => setSelectedLog(null)}
              >
                Close details
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function DetailGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.detailGroup}>
      <h3>{title}</h3>
      <div>{children}</div>
    </section>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className={styles.detailRow}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

