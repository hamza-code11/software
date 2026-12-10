
"use client";

import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Search,
  SlidersHorizontal,
  Users,
  ShieldCheck,
  Headset,
  Eye,
  X,
  UserPlus,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Pagination } from "@/components/ui/pagination/pagination";

import {
  initialPlatformUsers,
  rolePermissions,
} from "../mock/platform-users-data";

import {
  PlatformUser,
  PlatformUserRole,
  PlatformUserStatus,
  platformUserRoleLabels,
  platformUserStatusLabels,
} from "../types/platform-user";

import styles from "./PlatformUsersView.module.css";

const PAGE_SIZE = 8;

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

const formatDateTime = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));

export function PlatformUsersView() {
  const [users, setUsers] = useState<PlatformUser[]>(initialPlatformUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedUser, setSelectedUser] = useState<PlatformUser | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    user: PlatformUser;
    action: "activate" | "deactivate";
  } | null>(null);

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] =
    useState<PlatformUserRole>("support_admin");
  const [formError, setFormError] = useState("");

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.id.toLowerCase().includes(query);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const activeCount = users.filter((user) => user.status === "active").length;
  const inactiveCount = users.filter(
    (user) => user.status === "inactive"
  ).length;

  const superAdminCount = users.filter(
    (user) => user.role === "super_admin"
  ).length;

  const supportAdminCount = users.filter(
    (user) => user.role === "support_admin"
  ).length;

  const financeAdminCount = users.filter(
    (user) => user.role === "finance_admin"
  ).length;

  const handleFilterChange = (callback: () => void) => {
    callback();
    setCurrentPage(1);
  };

  const handleInvite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const normalizedEmail = inviteEmail.trim().toLowerCase();

    if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
      setFormError("An administrator with this email already exists.");
      return;
    }

    const newUser: PlatformUser = {
      id: `ADM-${String(users.length + 1).padStart(3, "0")}`,
      name: inviteName.trim(),
      email: normalizedEmail,
      role: inviteRole,
      status: "inactive",
      lastActivity: "",
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    setUsers((previous) => [newUser, ...previous]);
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
    setInviteOpen(false);
    setInviteName("");
    setInviteEmail("");
    setInviteRole("support_admin");
  };

  const handleConfirmAction = () => {
    if (!confirmAction) return;

    const nextStatus: PlatformUserStatus =
      confirmAction.action === "activate" ? "active" : "inactive";

    setUsers((previous) =>
      previous.map((user) =>
        user.id === confirmAction.user.id
          ? { ...user, status: nextStatus }
          : user
      )
    );

    if (selectedUser?.id === confirmAction.user.id) {
      setSelectedUser({ ...selectedUser, status: nextStatus });
    }

    setConfirmAction(null);
  };

  const getRoleClass = (role: PlatformUserRole) => {
    switch (role) {
      case "super_admin":
        return styles.superAdminRole;
      case "support_admin":
        return styles.supportRole;
      case "finance_admin":
        return styles.financeRole;
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeading}>
        <PageHeader
          title="Platform Users"
          description="Manage RetailOS platform administrators, roles and access."
        />

        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setInviteOpen(true)}
        >
          <UserPlus size={17} />
          Invite Admin
        </button>
      </div>

      {/* Summary Cards */}
      <section className={styles.statsGrid}>
        <StatCard
          icon={<Users size={20} />}
          label="Total Admins"
          value={users.length}
          hint="Platform administrator accounts"
          variant="green"
        />
        <StatCard
          icon={<CheckCircle2 size={20} />}
          label="Active Admins"
          value={activeCount}
          hint="Currently active accounts"
          variant="blue"
        />
        <StatCard
          icon={<ShieldCheck size={20} />}
          label="Super Admins"
          value={superAdminCount}
          hint="Full platform access"
          variant="purple"
        />
        <StatCard
          icon={<Headset size={20} />}
          label="Support / Finance"
          value={supportAdminCount + financeAdminCount}
          hint={`${supportAdminCount} support · ${financeAdminCount} finance`}
          variant="amber"
        />
      </section>

      {/* Users Table */}
      <section className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Administrator Accounts</h2>
            <p>Search and manage platform staff accounts.</p>
          </div>

          <span className={styles.resultCount}>
            {filteredUsers.length} results
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, email or admin ID..."
              value={search}
              onChange={(event) =>
                handleFilterChange(() => setSearch(event.target.value))
              }
            />
          </div>

          <div className={styles.filterSelect}>
            <SlidersHorizontal size={16} />
            <select
              aria-label="Filter by administrator role"
              value={roleFilter}
              onChange={(event) =>
                handleFilterChange(() => setRoleFilter(event.target.value))
              }
            >
              <option value="all">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="support_admin">Support Admin</option>
              <option value="finance_admin">Finance Admin</option>
            </select>
          </div>

          <div className={styles.filterSelect}>
            <select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(event) =>
                handleFilterChange(() => setStatusFilter(event.target.value))
              }
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ADMINISTRATOR</th>
                <th>ADMIN ID</th>
                <th>ROLE</th>
                <th>JOINED DATE</th>
                <th>LAST ACTIVITY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {paginatedUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className={styles.userCell}>
                      <div className={styles.avatar}>
                        {user.name
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </div>
                  </td>

                  <td className={styles.idCell}>{user.id}</td>

                  <td>
                    <span
                      className={`${styles.roleBadge} ${getRoleClass(
                        user.role
                      )}`}
                    >
                      {platformUserRoleLabels[user.role]}
                    </span>
                  </td>

                  <td className={styles.dateCell}>
                    {formatDate(user.joinedAt)}
                  </td>

                  <td className={styles.activityCell}>
                    {user.lastActivity
                      ? formatDateTime(user.lastActivity)
                      : "Never logged in"}
                  </td>

                  <td>
                    <span
                      className={`${styles.statusBadge} ${
                        user.status === "active"
                          ? styles.active
                          : styles.inactive
                      }`}
                    >
                      {platformUserStatusLabels[user.status]}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={styles.actionButton}
                      title="View administrator"
                      aria-label={`View ${user.name}`}
                      onClick={() => setSelectedUser(user)}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.emptyState}>
                      <Users size={26} />
                      <strong>No administrators found</strong>
                      <p>Try changing your search or filters.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setRoleFilter("all");
                          setStatusFilter("all");
                          setCurrentPage(1);
                        }}
                      >
                        <RotateCcw size={14} />
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.paginationRow}>
          <span className={styles.showingText}>
            Showing{" "}
            <strong>
              {filteredUsers.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}
              –
              {Math.min(currentPage * PAGE_SIZE, filteredUsers.length)}
            </strong>{" "}
            of <strong>{filteredUsers.length}</strong>
          </span>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredUsers.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.panelFooter}>
          <span>
            Showing {filteredUsers.length} of {users.length} platform
            administrators
          </span>
          <span className={styles.footerInfo}>
            <ShieldCheck size={15} />
            Platform staff only
          </span>
        </div>
      </section>

      {/* Role Permissions */}
      <section className={styles.permissionsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Role & Permissions Overview</h2>
            <p>Access levels assigned to platform administrator roles.</p>
          </div>
        </div>

        <div className={styles.permissionGrid}>
          {rolePermissions.map((item) => (
            <div className={styles.permissionCard} key={item.role}>
              <div className={styles.permissionCardHeader}>
                <div className={styles.permissionIcon}>
                  <ShieldCheck size={18} />
                </div>
                <span>{item.role}</span>
              </div>

              <p>{item.description}</p>

              <div className={styles.permissionList}>
                {item.permissions.map((permission) => (
                  <div key={permission}>
                    <CheckCircle2 size={14} />
                    <span>{permission}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* User Details Drawer */}
      {selectedUser && (
        <div
          className={styles.drawerOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedUser(null);
            }
          }}
        >
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-drawer-title"
          >
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.drawerEyebrow}>
                  PLATFORM ADMINISTRATOR
                </span>
                <h2 id="user-drawer-title">Administrator details</h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                aria-label="Close details"
                onClick={() => setSelectedUser(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.profileCard}>
                <div className={styles.profileAvatar}>
                  {selectedUser.name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </div>

                <strong>{selectedUser.name}</strong>
                <span>{selectedUser.email}</span>

                <span
                  className={`${styles.roleBadge} ${getRoleClass(
                    selectedUser.role
                  )}`}
                >
                  {platformUserRoleLabels[selectedUser.role]}
                </span>
              </div>

              <div className={styles.detailSection}>
                <h3>Account information</h3>
                <DetailRow label="Admin ID" value={selectedUser.id} />
                <DetailRow
                  label="Email"
                  value={selectedUser.email}
                />
                <DetailRow
                  label="Role"
                  value={platformUserRoleLabels[selectedUser.role]}
                />
                <DetailRow
                  label="Status"
                  value={platformUserStatusLabels[selectedUser.status]}
                />
                <DetailRow
                  label="Joined date"
                  value={formatDate(selectedUser.joinedAt)}
                />
                <DetailRow
                  label="Last activity"
                  value={
                    selectedUser.lastActivity
                      ? formatDateTime(selectedUser.lastActivity)
                      : "Never logged in"
                  }
                />
              </div>

              <div className={styles.detailSection}>
                <h3>Assigned access</h3>
                {rolePermissions
                  .filter(
                    (item) =>
                      item.role ===
                      platformUserRoleLabels[selectedUser.role]
                  )
                  .flatMap((item) => item.permissions)
                  .map((permission) => (
                    <div className={styles.accessItem} key={permission}>
                      <CheckCircle2 size={14} />
                      {permission}
                    </div>
                  ))}
              </div>

              <div className={styles.accountAction}>
                <div>
                  <strong>
                    {selectedUser.status === "active"
                      ? "Deactivate account"
                      : "Activate account"}
                  </strong>
                  <p>
                    {selectedUser.status === "active"
                      ? "This administrator will lose platform access."
                      : "This administrator will regain platform access."}
                  </p>
                </div>

                <button
                  type="button"
                  className={
                    selectedUser.status === "active"
                      ? styles.dangerButton
                      : styles.activateButton
                  }
                  onClick={() =>
                    setConfirmAction({
                      user: selectedUser,
                      action:
                        selectedUser.status === "active"
                          ? "deactivate"
                          : "activate",
                    })
                  }
                >
                  {selectedUser.status === "active"
                    ? "Deactivate"
                    : "Activate"}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Invite Admin Modal */}
      {inviteOpen && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setInviteOpen(false);
              setFormError("");
            }
          }}
        >
          <form className={styles.modal} onSubmit={handleInvite}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.drawerEyebrow}>
                  PLATFORM ACCESS
                </span>
                <h2>Invite administrator</h2>
                <p>Add a new platform staff account.</p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                aria-label="Close invite form"
                onClick={() => {
                  setInviteOpen(false);
                  setFormError("");
                }}
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.formBody}>
              <label className={styles.formField}>
                <span>Full name</span>
                <input
                  required
                  value={inviteName}
                  onChange={(event) => setInviteName(event.target.value)}
                  placeholder="Enter administrator name"
                />
              </label>

              <label className={styles.formField}>
                <span>Email address</span>
                <input
                  required
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  placeholder="admin@example.com"
                />
              </label>

              <label className={styles.formField}>
                <span>Administrator role</span>
                <select
                  value={inviteRole}
                  onChange={(event) =>
                    setInviteRole(event.target.value as PlatformUserRole)
                  }
                >
                  <option value="support_admin">Support Admin</option>
                  <option value="finance_admin">Finance Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </label>

              <div className={styles.inviteNotice}>
                <ShieldAlert size={17} />
                <p>
                  This is a frontend demo. No invitation email will be sent.
                  New mock accounts are created as inactive.
                </p>
              </div>

              {formError && (
                <p className={styles.formError}>{formError}</p>
              )}
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => {
                  setInviteOpen(false);
                  setFormError("");
                }}
              >
                Cancel
              </button>
              <button type="submit" className={styles.primaryButton}>
                <UserPlus size={16} />
                Add Admin
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.confirmModal}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <div className={styles.confirmIcon}>
              <ShieldAlert size={22} />
            </div>

            <h2 id="confirm-title">
              {confirmAction.action === "deactivate"
                ? "Deactivate administrator?"
                : "Activate administrator?"}
            </h2>

            <p>
              {confirmAction.action === "deactivate"
                ? `${confirmAction.user.name} will lose access to the Super Admin Panel.`
                : `${confirmAction.user.name} will regain access to the Super Admin Panel.`}
            </p>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={
                  confirmAction.action === "deactivate"
                    ? styles.dangerButton
                    : styles.activateButton
                }
                onClick={handleConfirmAction}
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

function StatCard({
  icon,
  label,
  value,
  hint,
  variant,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  variant: "green" | "blue" | "purple" | "amber";
}) {
  return (
    <div className={styles.statCard}>
      <div className={`${styles.statIcon} ${styles[variant]}`}>
        {icon}
      </div>
      <div className={styles.statContent}>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{hint}</small>
      </div>
    </div>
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
      <strong>{value || "—"}</strong>
    </div>
  );
}

