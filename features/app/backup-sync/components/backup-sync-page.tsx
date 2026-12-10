
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  Archive,
  ArrowDownToLine,
  CheckCircle2,
  Clock3,
  Cloud,
  CloudDownload,
  CloudUpload,
  Database,
  HardDrive,
  History,
  RefreshCw,
  Search,
  ShieldCheck,
  Wifi,
  WifiOff,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";

import {
  mockBackupRecords,
  mockSyncOperations,
} from "../mock/mock-backup-sync";

import type {
  SyncFilter,
  SyncOperation,
} from "../types/backup-sync.types";

import styles from "./backup-sync-page.module.css";

const PAGE_SIZE = 6;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getStatusClass(status: SyncOperation["status"]) {
  switch (status) {
    case "Synced":
      return styles.syncedBadge;
    case "Pending":
      return styles.pendingBadge;
    case "Failed":
      return styles.failedBadge;
    case "Syncing":
      return styles.syncingBadge;
    default:
      return "";
  }
}

export function BackupSyncPage() {
  const [isOnline, setIsOnline] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<SyncFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const updateConnection = () => {
      setIsOnline(navigator.onLine);
    };

    updateConnection();

    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);

    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  const pendingCount = mockSyncOperations.filter(
    (item) => item.status === "Pending",
  ).length;

  const failedCount = mockSyncOperations.filter(
    (item) => item.status === "Failed",
  ).length;

  const syncedCount = mockSyncOperations.filter(
    (item) => item.status === "Synced",
  ).length;

  const filteredOperations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return mockSyncOperations.filter((item) => {
      const matchesSearch =
        !query ||
        item.reference.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const totalPages = Math.ceil(
    filteredOperations.length / PAGE_SIZE,
  );

  const paginatedOperations = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredOperations.slice(
      startIndex,
      startIndex + PAGE_SIZE,
    );
  }, [filteredOperations, currentPage]);

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  function showDemoMessage(action: string) {
    window.alert(
      `${action} is a frontend demo action. Actual functionality will be connected during backend and offline-sync development.`,
    );
  }

  return (
    <main className={styles.page}>
      {/* Page Header */}
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Backup & Sync</h1>
            <Badge className={styles.pageBadge}>
              Data Protection
            </Badge>
          </div>

          <p className={styles.pageDescription}>
            Monitor offline activity, synchronize business data and
            manage backups.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button
            type="button"
            variant="outline"
            className={styles.secondaryButton}
            onClick={() => showDemoMessage("Sync now")}
          >
            <RefreshCw size={15} />
            Sync Now
          </Button>

          <Button
            type="button"
            className={styles.primaryButton}
            onClick={() => showDemoMessage("Create backup")}
          >
            <Archive size={15} />
            Create Backup
          </Button>
        </div>
      </header>

      {/* Connection Status */}
      <section className={styles.connectionCard}>
        <div className={styles.connectionInfo}>
          <div
            className={`${styles.connectionIcon} ${
              isOnline ? styles.onlineIcon : styles.offlineIcon
            }`}
          >
            {isOnline ? (
              <Wifi size={21} />
            ) : (
              <WifiOff size={21} />
            )}
          </div>

          <div>
            <div className={styles.connectionTitle}>
              <h2>{isOnline ? "You're Online" : "You're Offline"}</h2>
              <Badge
                className={
                  isOnline ? styles.onlineBadge : styles.offlineBadge
                }
              >
                {isOnline ? "Connected" : "Disconnected"}
              </Badge>
            </div>

            <p>
              {isOnline
                ? "Internet connection is available. Pending operations can be synchronized."
                : "No internet connection. Offline operations remain on this device until connection returns."}
            </p>
          </div>
        </div>

        <div className={styles.connectionMeta}>
          <span>Last successful sync</span>
          <strong>10 Dec 2026, 09:45 AM</strong>
          <small>
            <CheckCircle2 size={13} />
            Last sync completed
          </small>
        </div>
      </section>

      {/* Summary Cards */}
      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Activity size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Total Operations</span>
            <strong>{mockSyncOperations.length}</strong>
            <small>Recorded sync operations</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.warningIcon}`}>
            <Clock3 size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Pending Sync</span>
            <strong>{pendingCount}</strong>
            <small>Waiting to synchronize</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.dangerIcon}`}>
            <AlertCircle size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Failed Operations</span>
            <strong>{failedCount}</strong>
            <small>Require attention</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.successIcon}`}>
            <CheckCircle2 size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Successfully Synced</span>
            <strong>{syncedCount}</strong>
            <small>Completed operations</small>
          </div>
        </article>
      </section>

      {/* Sync Operations */}
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Sync Operations</h2>
            <p>
              Track offline transactions and their synchronization
              status.
            </p>
          </div>

          <Badge variant="outline">
            {filteredOperations.length} results
          </Badge>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={17} />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search reference, type or description..."
              className={styles.searchInput}
            />
          </div>

          <div className={styles.selectWrapper}>
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as SyncFilter);
                setCurrentPage(1);
              }}
              className={styles.filterSelect}
              aria-label="Filter by sync status"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Synced">Synced</option>
            </select>
          </div>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.operationTable}>
            <thead>
              <tr>
                <th>REFERENCE</th>
                <th>OPERATION</th>
                <th>CREATED AT</th>
                <th>ATTEMPTS</th>
                <th>STATUS</th>
                <th>DETAILS</th>
                <th className={styles.actionHeading}>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {paginatedOperations.map((operation) => (
                <tr key={operation.id}>
                  <td>
                    <div className={styles.referenceCell}>
                      <strong>{operation.reference}</strong>
                      <small>{operation.id}</small>
                    </div>
                  </td>

                  <td>
                    <div className={styles.operationCell}>
                      <span>{operation.type}</span>
                      <small>{operation.description}</small>
                    </div>
                  </td>

                  <td className={styles.dateCell}>
                    {formatDate(operation.createdAt)}
                  </td>

                  <td>
                    <span className={styles.attemptCount}>
                      {operation.attempts}
                    </span>
                  </td>

                  <td>
                    <Badge className={getStatusClass(operation.status)}>
                      {operation.status}
                    </Badge>
                  </td>

                  <td>
                    {operation.error ? (
                      <span className={styles.errorText}>
                        <AlertCircle size={13} />
                        {operation.error}
                      </span>
                    ) : (
                      <span className={styles.mutedText}>
                        {operation.status === "Synced"
                          ? "Sync completed"
                          : "Waiting for sync"}
                      </span>
                    )}
                  </td>

                  <td>
                    {operation.status === "Failed" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={styles.retryButton}
                        onClick={() => showDemoMessage("Retry sync")}
                      >
                        <RefreshCw size={13} />
                        Retry
                      </Button>
                    ) : (
                      <span className={styles.noAction}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOperations.length === 0 && (
            <div className={styles.emptyState}>
              <Cloud size={30} />
              <h3>No operations found</h3>
              <p>
                Try changing your search or status filter.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {filteredOperations.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalItems={filteredOperations.length}
            pageSize={PAGE_SIZE}
            onPageChange={(page) =>
              setCurrentPage(
                Math.min(Math.max(page, 1), totalPages),
              )
            }
          />
        )}

        <div className={styles.tableFooter}>
          <span>
            Showing <strong>{paginatedOperations.length}</strong> of{" "}
            <strong>{filteredOperations.length}</strong> operations
          </span>
          <span className={styles.footerNote}>
            <ShieldCheck size={14} />
            Unique operation IDs help prevent duplicate processing
          </span>
        </div>
      </section>

      {/* Backup Management */}
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Backup Management</h2>
            <p>
              Review backup history and manage data protection.
            </p>
          </div>

          <Badge className={styles.backupInfoBadge}>
            <HardDrive size={12} />
            Local demo records
          </Badge>
        </div>

        <div className={styles.backupOverview}>
          <div className={styles.backupOverviewIcon}>
            <Database size={23} />
          </div>

          <div className={styles.backupOverviewContent}>
            <strong>Business Data Backup</strong>
            <p>
              Keep a recoverable copy of business records. Actual
              backup storage and restore validation will be connected
              in the backend phase.
            </p>
          </div>

          <div className={styles.backupActions}>
            <Button
              type="button"
              variant="outline"
              className={styles.secondaryButton}
              onClick={() => showDemoMessage("Restore backup")}
            >
              <CloudDownload size={15} />
              Restore
            </Button>

            <Button
              type="button"
              className={styles.primaryButton}
              onClick={() => showDemoMessage("Create backup")}
            >
              <CloudUpload size={15} />
              Backup Now
            </Button>
          </div>
        </div>

        <div className={styles.backupMetaGrid}>
          <div className={styles.backupMetaCard}>
            <span>Last Backup</span>
            <strong>10 Dec 2026, 08:00 AM</strong>
            <small>
              <CheckCircle2 size={12} />
              Completed successfully
            </small>
          </div>

          <div className={styles.backupMetaCard}>
            <span>Backup Frequency</span>
            <strong>Daily</strong>
            <small>Configured schedule (demo)</small>
          </div>

          <div className={styles.backupMetaCard}>
            <span>Stored Backup Records</span>
            <strong>{mockBackupRecords.length}</strong>
            <small>Sample backup history</small>
          </div>
        </div>

        <div className={styles.backupHistoryHeader}>
          <div>
            <h3>Backup History</h3>
            <p>Previously recorded backup activity.</p>
          </div>
        </div>

        <div className={styles.backupHistoryList}>
          {mockBackupRecords.map((backup) => (
            <div className={styles.backupRow} key={backup.id}>
              <div className={styles.backupFileIcon}>
                <Archive size={17} />
              </div>

              <div className={styles.backupFileInfo}>
                <strong>{backup.name}</strong>
                <small>
                  {backup.id} · {backup.size} ·{" "}
                  {formatDate(backup.createdAt)}
                </small>
              </div>

              <Badge
                className={
                  backup.status === "Completed"
                    ? styles.syncedBadge
                    : styles.failedBadge
                }
              >
                {backup.status}
              </Badge>

              {backup.status === "Completed" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={styles.downloadButton}
                  onClick={() => showDemoMessage("Download backup")}
                  aria-label={`Download ${backup.name}`}
                >
                  <ArrowDownToLine size={14} />
                  <span>Download</span>
                </Button>
              ) : (
                <span className={styles.noAction}>—</span>
              )}
            </div>
          ))}
        </div>

        <div className={styles.backupWarning}>
          <AlertCircle size={16} />
          <p>
            <strong>Restore caution:</strong> Restoring a backup can
            replace existing business data. A real restore flow must
            verify the backup, confirm the business and branch, and
            require explicit owner approval before proceeding.
          </p>
        </div>
      </section>

      {/* Offline Information */}
      <section className={styles.infoCard}>
        <div className={styles.infoIcon}>
          <History size={19} />
        </div>

        <div>
          <h3>How offline synchronization works</h3>
          <p>
            POS operations created offline are stored in a local
            outbox. When the connection returns, supported operations
            can be validated and synchronized. Failed items remain
            visible for review and retry.
          </p>
          <small>
            First release supports one primary offline POS device per
            branch. Multi-device offline stock coordination is not
            included.
          </small>
        </div>
      </section>
    </main>
  );
}

