
"use client";

import { useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Search,
  Plus,
  Pencil,
  Download,
  X,
  Clock3,
  Shield,
  Check,
  Activity,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";

import {
  employeeRoles,
  mockEmployees,
  mockEmployeeActivities,
} from "../mock/mock-employees";

import type {
  Employee,
  EmployeeFormValues,
  EmployeeRole,
  EmployeeTab,
  EmployeeStatus,
} from "../types/employee.types";

import styles from "./employees-page.module.css";

const PAGE_SIZE = 8;

const initialForm: EmployeeFormValues = {
  name: "",
  email: "",
  phone: "",
  role: "Cashier",
  joinedAt: "2026-12-10",
};

const permissions = [
  {
    module: "Dashboard",
    description: "View business overview and statistics",
    roles: ["Owner", "Manager"],
  },
  {
    module: "POS & Billing",
    description: "Create sales and process customer payments",
    roles: ["Owner", "Manager", "Cashier"],
  },
  {
    module: "Products",
    description: "View and manage product catalogue",
    roles: ["Owner", "Manager", "Inventory Manager"],
  },
  {
    module: "Inventory",
    description: "Manage stock levels and adjustments",
    roles: ["Owner", "Manager", "Inventory Manager"],
  },
  {
    module: "Purchases",
    description: "Create and manage supplier purchases",
    roles: ["Owner", "Manager", "Inventory Manager"],
  },
  {
    module: "Customers",
    description: "Manage customer information and balances",
    roles: ["Owner", "Manager", "Cashier"],
  },
  {
    module: "Suppliers",
    description: "Manage supplier profiles and payments",
    roles: ["Owner", "Manager", "Inventory Manager"],
  },
  {
    module: "Expenses",
    description: "View and record business expenses",
    roles: ["Owner", "Manager"],
  },
  {
    module: "Reports",
    description: "View business and financial reports",
    roles: ["Owner", "Manager"],
  },
  {
    module: "Employees",
    description: "Manage employees and access roles",
    roles: ["Owner"],
  },
  {
    module: "Settings",
    description: "Manage shop configuration",
    roles: ["Owner"],
  },
];

function formatEmployeeDate(value: string) {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function createEmployeeCode(employees: Employee[]) {
  const highestNumber = employees.reduce((highest, employee) => {
    const number = Number(employee.employeeCode.replace("EMP-", ""));
    return Number.isFinite(number) ? Math.max(highest, number) : highest;
  }, 0);

  return `EMP-${String(highestNumber + 1).padStart(3, "0")}`;
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [activeTab, setActiveTab] = useState<EmployeeTab>("employees");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeFormValues>(initialForm);
  const [formError, setFormError] = useState("");

  const [selectedRole, setSelectedRole] =
    useState<EmployeeRole>("Manager");

  const [activities, setActivities] = useState(mockEmployeeActivities);

  const activeCount = employees.filter(
    (employee) => employee.status === "Active",
  ).length;

  const inactiveCount = employees.length - activeCount;

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    return employees.filter((employee) => {
      const matchesSearch =
        !query ||
        employee.name.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query) ||
        employee.phone.includes(query) ||
        employee.employeeCode.toLowerCase().includes(query);

      const matchesRole =
        roleFilter === "all" || employee.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || employee.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [employees, search, roleFilter, statusFilter]);

  const totalPages = Math.ceil(filteredEmployees.length / PAGE_SIZE);

  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredEmployees.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredEmployees, currentPage]);

  function resetFilters() {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  function openCreateModal() {
    setEditingEmployee(null);
    setForm({
      ...initialForm,
      joinedAt: new Date().toISOString().slice(0, 10),
    });
    setFormError("");
    setIsModalOpen(true);
  }

  function openEditModal(employee: Employee) {
    setEditingEmployee(employee);
    setForm({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      joinedAt: employee.joinedAt,
    });
    setFormError("");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingEmployee(null);
    setFormError("");
  }

  function addActivity(
    employeeName: string,
    action: string,
    description: string,
  ) {
    setActivities((previous) => [
      {
        id: `ACT-${Date.now()}`,
        employeeName,
        action,
        description,
        date: new Date().toISOString().slice(0, 10),
        time: new Intl.DateTimeFormat("en-PK", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      },
      ...previous,
    ]);
  }

  function handleSaveEmployee(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (!name || !email || !phone || !form.joinedAt) {
      setFormError("Please complete all required fields.");
      return;
    }

    const emailExists = employees.some(
      (employee) =>
        employee.email.toLowerCase() === email &&
        employee.id !== editingEmployee?.id,
    );

    if (emailExists) {
      setFormError("An employee with this email already exists.");
      return;
    }

    const phoneExists = employees.some(
      (employee) =>
        employee.phone === phone &&
        employee.id !== editingEmployee?.id,
    );

    if (phoneExists) {
      setFormError("An employee with this phone number already exists.");
      return;
    }

    if (editingEmployee) {
      setEmployees((previous) =>
        previous.map((employee) =>
          employee.id === editingEmployee.id
            ? {
                ...employee,
                name,
                email,
                phone,
                role: form.role,
                joinedAt: form.joinedAt,
              }
            : employee,
        ),
      );

      addActivity(
        name,
        "Employee updated",
        "Employee profile information was updated.",
      );
    } else {
      const newEmployee: Employee = {
        id: `EMP-${Date.now()}`,
        employeeCode: createEmployeeCode(employees),
        name,
        email,
        phone,
        role: form.role,
        joinedAt: form.joinedAt,
        lastActive: form.joinedAt,
        status: "Active",
      };

      setEmployees((previous) => [newEmployee, ...previous]);

      addActivity(
        name,
        "Employee created",
        "A new employee account was created.",
      );
    }

    setCurrentPage(1);
    closeModal();
  }

  function toggleEmployeeStatus(employee: Employee) {
    const nextStatus: EmployeeStatus =
      employee.status === "Active" ? "Inactive" : "Active";

    setEmployees((previous) =>
      previous.map((item) =>
        item.id === employee.id
          ? { ...item, status: nextStatus }
          : item,
      ),
    );

    addActivity(
      employee.name,
      nextStatus === "Active" ? "Account activated" : "Account deactivated",
      `Employee account status changed to ${nextStatus}.`,
    );
  }

  function exportEmployees() {
    const headers = [
      "Employee Code",
      "Name",
      "Email",
      "Phone",
      "Role",
      "Joined Date",
      "Last Active",
      "Status",
    ];

    const rows = filteredEmployees.map((employee) => [
      employee.employeeCode,
      employee.name,
      employee.email,
      employee.phone,
      employee.role,
      employee.joinedAt,
      employee.lastActive,
      employee.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "retailos-employees.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Employees</h1>
            <Badge className={styles.pageBadge}>Staff Management</Badge>
          </div>

          <p className={styles.pageDescription}>
            Manage your team, roles, access and staff information.
          </p>
        </div>

        <div className={styles.headerActions}>
          {activeTab === "employees" && (
            <>
              <Button
                type="button"
                variant="outline"
                className={styles.exportButton}
                onClick={exportEmployees}
              >
                <Download size={15} />
                Export
              </Button>

              <Button
                type="button"
                className={styles.addButton}
                onClick={openCreateModal}
              >
                <span className={styles.addButtonIcon}>
                  <Plus size={16} />
                </span>
                Add Employee
              </Button>
            </>
          )}
        </div>
      </header>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Users size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Total Employees</span>
            <strong>{employees.length}</strong>
            <small>All staff accounts</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.successIcon}`}>
            <UserCheck size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Active Employees</span>
            <strong>{activeCount}</strong>
            <small>Currently active accounts</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.dangerIcon}`}>
            <UserX size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Inactive Employees</span>
            <strong>{inactiveCount}</strong>
            <small>Deactivated accounts</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.warningIcon}`}>
            <ShieldCheck size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Available Roles</span>
            <strong>{employeeRoles.length}</strong>
            <small>Configured access roles</small>
          </div>
        </article>
      </section>

      <section className={styles.managementPanel}>
        <nav className={styles.tabs} aria-label="Employee management tabs">
          <button
            type="button"
            className={activeTab === "employees" ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab("employees")}
          >
            Employees
          </button>

          <button
            type="button"
            className={activeTab === "permissions" ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab("permissions")}
          >
            Roles & Permissions
          </button>

          <button
            type="button"
            className={activeTab === "activity" ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab("activity")}
          >
            Activity Logs
          </button>
        </nav>

        {activeTab === "employees" && (
          <>
            <div className={styles.panelHeader}>
              <div>
                <h2>Staff Directory</h2>
                <p>Search and manage your shop employees.</p>
              </div>
              <Badge variant="outline">
                {filteredEmployees.length} results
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
                  placeholder="Search name, email, phone or employee ID..."
                  className={styles.searchInput}
                />
              </div>

              <select
                value={roleFilter}
                onChange={(event) => {
                  setRoleFilter(event.target.value);
                  setCurrentPage(1);
                }}
                className={styles.filterSelect}
                aria-label="Filter by employee role"
              >
                <option value="all">All Roles</option>
                {employeeRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                className={styles.filterSelect}
                aria-label="Filter by employee status"
              >
                <option value="all">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className={styles.tableContainer}>
              <table className={styles.employeeTable}>
                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>CONTACT</th>
                    <th>ROLE</th>
                    <th>JOINED DATE</th>
                    <th>LAST ACTIVE</th>
                    <th>STATUS</th>
                    <th className={styles.actionHeading}>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className={styles.employeeCell}>
                          <div className={styles.avatar}>
                            {getInitials(employee.name)}
                          </div>

                          <div className={styles.employeeDetails}>
                            <strong>{employee.name}</strong>
                            <span>{employee.employeeCode}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className={styles.contactCell}>
                          <span>{employee.email}</span>
                          <small>{employee.phone}</small>
                        </div>
                      </td>

                      <td>
                        <Badge className={styles.roleBadge}>
                          {employee.role}
                        </Badge>
                      </td>

                      <td>{formatEmployeeDate(employee.joinedAt)}</td>

                      <td>{formatEmployeeDate(employee.lastActive)}</td>

                      <td>
                        <Badge
                          className={
                            employee.status === "Active"
                              ? styles.activeBadge
                              : styles.inactiveBadge
                          }
                        >
                          {employee.status}
                        </Badge>
                      </td>

                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            className={styles.iconButton}
                            onClick={() => openEditModal(employee)}
                            title="Edit employee"
                            aria-label={`Edit ${employee.name}`}
                          >
                            <Pencil size={14} />
                          </button>

                          {employee.role !== "Owner" && (
                            <button
                              type="button"
                              className={styles.statusAction}
                              onClick={() => toggleEmployeeStatus(employee)}
                            >
                              {employee.status === "Active"
                                ? "Deactivate"
                                : "Activate"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredEmployees.length === 0 && (
                <div className={styles.emptyState}>
                  <Users size={30} />
                  <h3>No employees found</h3>
                  <p>
                    Try another search term or change your filters.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetFilters}
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>

            {filteredEmployees.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalItems={filteredEmployees.length}
                pageSize={PAGE_SIZE}
                onPageChange={(page) =>
                  setCurrentPage(
                    Math.min(Math.max(page, 1), totalPages),
                  )
                }
              />
            )}

            <footer className={styles.tableFooter}>
              <span>
                Showing <strong>{paginatedEmployees.length}</strong> of{" "}
                <strong>{filteredEmployees.length}</strong> employees
              </span>
              <span className={styles.footerNote}>
                <Users size={14} />
                {activeCount} active staff accounts
              </span>
            </footer>
          </>
        )}

        {activeTab === "permissions" && (
          <section className={styles.permissionsSection}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Roles & Permissions</h2>
                <p>
                  Review the access assigned to each employee role.
                </p>
              </div>
              <Badge variant="outline">
                {employeeRoles.length} roles
              </Badge>
            </div>

            <div className={styles.permissionLayout}>
              <div className={styles.roleList}>
                <h3>Available Roles</h3>

                {employeeRoles.map((role) => {
                  const count = employees.filter(
                    (employee) => employee.role === role,
                  ).length;

                  return (
                    <button
                      type="button"
                      key={role}
                      className={
                        selectedRole === role
                          ? styles.selectedRole
                          : styles.roleOption
                      }
                      onClick={() => setSelectedRole(role)}
                    >
                      <span className={styles.roleOptionIcon}>
                        <Shield size={16} />
                      </span>

                      <span className={styles.roleOptionText}>
                        <strong>{role}</strong>
                        <small>{count} assigned employees</small>
                      </span>

                      {selectedRole === role && (
                        <Check size={16} className={styles.selectedCheck} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className={styles.permissionContent}>
                <div className={styles.permissionHeading}>
                  <div>
                    <h3>{selectedRole} Permissions</h3>
                    <p>
                      Module access configured for this role.
                    </p>
                  </div>
                  <Badge className={styles.roleBadge}>
                    {selectedRole}
                  </Badge>
                </div>

                <div className={styles.permissionTable}>
                  <div className={styles.permissionTableHeader}>
                    <span>MODULE</span>
                    <span>ACCESS</span>
                  </div>

                  {permissions.map((permission) => {
                    const hasAccess = permission.roles.includes(selectedRole);

                    return (
                      <div
                        className={styles.permissionRow}
                        key={permission.module}
                      >
                        <div>
                          <strong>{permission.module}</strong>
                          <small>{permission.description}</small>
                        </div>

                        <Badge
                          className={
                            hasAccess
                              ? styles.grantedBadge
                              : styles.deniedBadge
                          }
                        >
                          {hasAccess ? "Granted" : "No Access"}
                        </Badge>
                      </div>
                    );
                  })}
                </div>

                <div className={styles.permissionNote}>
                  <ShieldCheck size={17} />
                  <p>
                    This is a frontend permission preview. Actual role-based
                    authorization will be enforced by the backend during
                    backend development.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "activity" && (
          <section className={styles.activitySection}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Employee Activity Logs</h2>
                <p>
                  Review recent employee management activities.
                </p>
              </div>
              <Badge variant="outline">
                {activities.length} activities
              </Badge>
            </div>

            {activities.length > 0 ? (
              <div className={styles.activityList}>
                {activities.map((activity) => (
                  <article className={styles.activityItem} key={activity.id}>
                    <div className={styles.activityIcon}>
                      <Activity size={17} />
                    </div>

                    <div className={styles.activityDetails}>
                      <div className={styles.activityTitleRow}>
                        <strong>{activity.action}</strong>
                        <span>{activity.employeeName}</span>
                      </div>

                      <p>{activity.description}</p>

                      <small>
                        <Clock3 size={12} />
                        {formatEmployeeDate(activity.date)} · {activity.time}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Activity size={30} />
                <h3>No activity recorded</h3>
                <p>Employee activities will appear here.</p>
              </div>
            )}
          </section>
        )}
      </section>

      {isModalOpen && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <h2 id="employee-modal-title">
                  {editingEmployee ? "Edit Employee" : "Add Employee"}
                </h2>
                <p>
                  {editingEmployee
                    ? "Update employee profile information."
                    : "Enter the details to create a staff account."}
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee}>
              <div className={styles.formGrid}>
                <label className={styles.formField}>
                  <span>Full Name <b>*</b></span>
                  <Input
                    value={form.name}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    placeholder="Enter employee name"
                    required
                  />
                </label>

                <label className={styles.formField}>
                  <span>Email Address <b>*</b></span>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        email: event.target.value,
                      }))
                    }
                    placeholder="employee@example.com"
                    required
                  />
                </label>

                <label className={styles.formField}>
                  <span>Phone Number <b>*</b></span>
                  <Input
                    type="tel"
                    value={form.phone}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        phone: event.target.value,
                      }))
                    }
                    placeholder="03XXXXXXXXX"
                    required
                  />
                </label>

                <label className={styles.formField}>
                  <span>Employee Role <b>*</b></span>
                  <select
                    value={form.role}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        role: event.target.value as EmployeeRole,
                      }))
                    }
                    className={styles.formSelect}
                    required
                  >
                    {employeeRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.formField}>
                  <span>Joining Date <b>*</b></span>
                  <Input
                    type="date"
                    value={form.joinedAt}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        joinedAt: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
              </div>

              {formError && (
                <p className={styles.formError}>{formError}</p>
              )}

              <div className={styles.modalNote}>
                Employee access and permissions will follow the selected role.
              </div>

              <div className={styles.modalActions}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                >
                  Cancel
                </Button>

                <Button type="submit" className={styles.addButton}>
                  {editingEmployee ? "Save Changes" : "Create Employee"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
