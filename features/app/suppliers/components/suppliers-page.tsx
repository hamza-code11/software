
"use client";

import { useMemo, useState } from "react";
import {
  Search, Plus, Eye, CreditCard, Download, X, Truck,
  Wallet, Users, AlertCircle, FileText, Printer,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate } from "@/lib/utils/format-date";

import { mockSuppliers, supplierSummary } from "../mock/mock-suppliers";
import type {
  Supplier,
  SupplierFormValues,
  SupplierPaymentMethod,
} from "../types/supplier.types";

import styles from "./suppliers.module.css";

const PAGE_SIZE = 8;

type ProfileTab = "overview" | "purchases" | "ledger" | "payments";

const initialForm: SupplierFormValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  openingBalance: "0",
};

function getPaymentStatus(outstanding: number, total: number) {
  if (outstanding <= 0) return "Paid";
  if (outstanding >= total) return "Unpaid";
  return "Partial";
}

export function SuppliersPage() {
  const [suppliers, setSuppliers] = useState(mockSuppliers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dueFilter, setDueFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [profileTab, setProfileTab] = useState<ProfileTab>("overview");
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const [supplierForm, setSupplierForm] = useState(initialForm);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<SupplierPaymentMethod>("Cash");
  const [paymentNote, setPaymentNote] = useState("");
  const [formError, setFormError] = useState("");

  const filteredSuppliers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return suppliers.filter((supplier) => {
      const matchesSearch =
        !query ||
        supplier.name.toLowerCase().includes(query) ||
        supplier.phone.toLowerCase().includes(query) ||
        supplier.id.toLowerCase().includes(query) ||
        supplier.email?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || supplier.status === statusFilter;

      const matchesDue =
        dueFilter === "All" ||
        (dueFilter === "Due" && supplier.outstanding > 0) ||
        (dueFilter === "Clear" && supplier.outstanding === 0);

      return matchesSearch && matchesStatus && matchesDue;
    });
  }, [suppliers, search, statusFilter, dueFilter]);

  const paginatedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const totals = useMemo(() => ({
    total: suppliers.length,
    active: suppliers.filter((supplier) => supplier.status === "Active").length,
    outstanding: suppliers.reduce((sum, supplier) => sum + supplier.outstanding, 0),
    dueCount: suppliers.filter((supplier) => supplier.outstanding > 0).length,
  }), [suppliers]);

  const updateSupplier = (updated: Supplier) => {
    setSuppliers((current) =>
      current.map((supplier) =>
        supplier.id === updated.id ? updated : supplier
      )
    );
    setSelectedSupplier(updated);
  };

  const openProfile = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setProfileTab("overview");
  };

  const handleAddSupplier = () => {
    setFormError("");

    const openingBalance = Number(supplierForm.openingBalance);

    if (!supplierForm.name.trim() || !supplierForm.phone.trim()) {
      setFormError("Supplier name and phone number are required.");
      return;
    }

    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      setFormError("Enter a valid opening balance.");
      return;
    }

    const newSupplier: Supplier = {
      id: `SUP-${String(Date.now()).slice(-6)}`,
      name: supplierForm.name.trim(),
      phone: supplierForm.phone.trim(),
      email: supplierForm.email.trim() || undefined,
      address: supplierForm.address.trim(),
      openingBalance,
      totalPurchases: 0,
      totalPaid: 0,
      outstanding: openingBalance,
      status: "Active",
      createdAt: new Date().toISOString(),
      purchases: [],
      payments: [],
      ledger: openingBalance > 0
        ? [{
            id: `L-${Date.now()}`,
            date: new Date().toISOString(),
            reference: "OPENING",
            description: "Opening balance",
            debit: 0,
            credit: openingBalance,
            balance: openingBalance,
          }]
        : [],
    };

    setSuppliers((current) => [newSupplier, ...current]);
    setSupplierForm(initialForm);
    setShowSupplierForm(false);
    setCurrentPage(1);
  };

  const handleSupplierPayment = () => {
    if (!selectedSupplier) return;

    const amount = Number(paymentAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter a valid payment amount.");
      return;
    }

    if (amount > selectedSupplier.outstanding) {
      setFormError("Payment cannot exceed the outstanding balance.");
      return;
    }

    const now = new Date().toISOString();
    const receiptNumber = `SP-${Date.now().toString().slice(-6)}`;
    const newBalance = selectedSupplier.outstanding - amount;

    const payment = {
      id: `PAY-${Date.now()}`,
      receiptNumber,
      date: now,
      amount,
      method: paymentMethod,
      note: paymentNote.trim() || undefined,
    };

    const updatedSupplier: Supplier = {
      ...selectedSupplier,
      totalPaid: selectedSupplier.totalPaid + amount,
      outstanding: newBalance,
      payments: [payment, ...selectedSupplier.payments],
      ledger: [
        {
          id: `L-${Date.now()}`,
          date: now,
          reference: receiptNumber,
          description: "Supplier payment",
          debit: 0,
          credit: amount,
          balance: newBalance,
        },
        ...selectedSupplier.ledger,
      ],
    };

    updateSupplier(updatedSupplier);
    setPaymentAmount("");
    setPaymentNote("");
    setPaymentMethod("Cash");
    setFormError("");
    setShowPaymentForm(false);
  };

  const exportCSV = () => {
    const rows = [
      ["Supplier ID", "Supplier Name", "Phone", "Email", "Status", "Total Purchases", "Total Paid", "Outstanding"],
      ...filteredSuppliers.map((supplier) => [
        supplier.id,
        supplier.name,
        supplier.phone,
        supplier.email ?? "",
        supplier.status,
        supplier.totalPurchases,
        supplier.totalPaid,
        supplier.outstanding,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "retailos-suppliers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const printStatement = () => {
    if (!selectedSupplier) return;

    const supplier = selectedSupplier;
    const rows = supplier.ledger.map((entry) => `
      <tr>
        <td>${formatDate(entry.date)}</td>
        <td>${entry.reference}</td>
        <td>${entry.description}</td>
        <td>${formatCurrency(entry.debit)}</td>
        <td>${formatCurrency(entry.credit)}</td>
        <td>${formatCurrency(entry.balance)}</td>
      </tr>
    `).join("");

    const popup = window.open("", "_blank", "width=900,height=700");
    if (!popup) return;

    popup.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Supplier Statement - ${supplier.name}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #26352b; }
            h1 { margin-bottom: 5px; }
            p { color: #64736a; font-size: 13px; }
            .summary { display: flex; gap: 35px; margin: 25px 0; }
            .summary strong { display: block; margin-top: 7px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { padding: 10px 8px; border-bottom: 1px solid #ddd; text-align: left; }
            th { background: #f1f4f0; }
            @media print { button { display: none; } }
          </style>
        </head>
        <body>
          <h1>RetailOS</h1>
          <p>Supplier Statement</p>
          <h2>${supplier.name}</h2>
          <p>${supplier.phone} · ${supplier.address}</p>
          <div class="summary">
            <div>Total Purchases<strong>${formatCurrency(supplier.totalPurchases)}</strong></div>
            <div>Total Paid<strong>${formatCurrency(supplier.totalPaid)}</strong></div>
            <div>Outstanding<strong>${formatCurrency(supplier.outstanding)}</strong></div>
          </div>
          <table>
            <thead><tr><th>Date</th><th>Reference</th><th>Description</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    popup.document.close();
  };

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>Dashboard / Suppliers</div>
          <h1>Suppliers</h1>
          <p>Manage vendors, purchase relationships and outstanding payments.</p>
        </div>

        <div className={styles.headerActions}>
          <Button variant="outline" onClick={exportCSV}>
            <Download size={16} /> Export
          </Button>
          <Button onClick={() => {
            setSupplierForm(initialForm);
            setFormError("");
            setShowSupplierForm(true);
          }}>
            <Plus size={16} /> Add Supplier
          </Button>
        </div>
      </header>

      <section className={styles.summaryGrid}>
        <SummaryCard
          title="Total Suppliers"
          value={String(totals.total)}
          description="All registered vendors"
          icon={<Truck size={18} />}
          tone="green"
        />
        <SummaryCard
          title="Active Suppliers"
          value={String(totals.active)}
          description="Currently active vendors"
          icon={<Users size={18} />}
          tone="sage"
        />
        <SummaryCard
          title="Total Payables"
          value={formatCurrency(totals.outstanding)}
          description="Outstanding supplier balances"
          icon={<Wallet size={18} />}
          tone="amber"
        />
        <SummaryCard
          title="Suppliers with Due"
          value={String(totals.dueCount)}
          description="Suppliers with pending payments"
          icon={<AlertCircle size={18} />}
          tone="teal"
        />
      </section>

      <section className={styles.contentCard}>
        <div className={styles.tableToolbar}>
          <div>
            <h2>Supplier Directory</h2>
            <p>{filteredSuppliers.length} suppliers found</p>
          </div>

          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <Search size={16} />
              <Input
                placeholder="Search name, phone or ID..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by status"
              className={styles.filterSelect}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              value={dueFilter}
              onChange={(event) => {
                setDueFilter(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by outstanding balance"
              className={styles.filterSelect}
            >
              <option value="All">All Balances</option>
              <option value="Due">Outstanding</option>
              <option value="Clear">No Due</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Contact</th>
                <th>Total Purchases</th>
                <th>Total Paid</th>
                <th>Outstanding</th>
                <th>Status</th>
                <th className={styles.actionsHeading}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedSuppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td>
                    <div className={styles.supplierCell}>
                      <div className={styles.supplierAvatar}>
                        {supplier.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <strong>{supplier.name}</strong>
                        <small>{supplier.id}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong className={styles.contactText}>{supplier.phone}</strong>
                    <small className={styles.secondaryText}>{supplier.email || "No email"}</small>
                  </td>
                  <td>{formatCurrency(supplier.totalPurchases)}</td>
                  <td>{formatCurrency(supplier.totalPaid)}</td>
                  <td>
                    <strong className={supplier.outstanding > 0 ? styles.dueAmount : styles.paidAmount}>
                      {formatCurrency(supplier.outstanding)}
                    </strong>
                  </td>
                  <td>
                    <Badge
                      className={supplier.status === "Active" ? styles.activeBadge : styles.inactiveBadge}
                    >
                      {supplier.status}
                    </Badge>
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        title="View supplier"
                        onClick={() => openProfile(supplier)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className={styles.payButton}
                        disabled={supplier.outstanding <= 0}
                        onClick={() => {
                          openProfile(supplier);
                          setFormError("");
                          setPaymentAmount("");
                          setShowPaymentForm(true);
                        }}
                      >
                        <CreditCard size={14} /> Pay
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedSuppliers.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.emptyState}>
                      <Truck size={28} />
                      <strong>No suppliers found</strong>
                      <span>Try changing your search or filters.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredSuppliers.length > 0 && (
          <div className={styles.pagination}>
            <Pagination
              currentPage={currentPage}
              totalItems={filteredSuppliers.length}
              pageSize={PAGE_SIZE}
              onPageChange={(page) =>
                setCurrentPage(
                  Math.min(
                    Math.max(page, 1),
                    Math.ceil(filteredSuppliers.length / PAGE_SIZE)
                  )
                )
              }
            />
          </div>
        )}
      </section>

      {selectedSupplier && !showSupplierForm && !showPaymentForm && (
        <Modal
          title="Supplier Profile"
          subtitle={`${selectedSupplier.id} · ${selectedSupplier.name}`}
          onClose={() => setSelectedSupplier(null)}
          wide
        >
          <div className={styles.profileHeader}>
            <div className={styles.profileIdentity}>
              <div className={styles.profileAvatar}>
                {selectedSupplier.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h3>{selectedSupplier.name}</h3>
                <p>{selectedSupplier.phone} · {selectedSupplier.address}</p>
                <Badge className={selectedSupplier.status === "Active" ? styles.activeBadge : styles.inactiveBadge}>
                  {selectedSupplier.status}
                </Badge>
              </div>
            </div>
            <Button
              disabled={selectedSupplier.outstanding <= 0}
              onClick={() => {
                setFormError("");
                setPaymentAmount("");
                setShowPaymentForm(true);
              }}
            >
              <CreditCard size={15} /> Record Payment
            </Button>
          </div>

          <div className={styles.profileStats}>
            <ProfileStat label="Total Purchases" value={formatCurrency(selectedSupplier.totalPurchases)} />
            <ProfileStat label="Total Paid" value={formatCurrency(selectedSupplier.totalPaid)} />
            <ProfileStat label="Outstanding" value={formatCurrency(selectedSupplier.outstanding)} highlight />
          </div>

          <div className={styles.tabs}>
            {(["overview", "purchases", "ledger", "payments"] as ProfileTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                className={profileTab === tab ? styles.activeTab : ""}
                onClick={() => setProfileTab(tab)}
              >
                {tab === "overview" ? "Overview" :
                 tab === "purchases" ? "Purchase History" :
                 tab === "ledger" ? "Payable Ledger" : "Payments"}
              </button>
            ))}
          </div>

          {profileTab === "overview" && (
            <div className={styles.overviewGrid}>
              <InfoItem label="Supplier Name" value={selectedSupplier.name} />
              <InfoItem label="Phone Number" value={selectedSupplier.phone} />
              <InfoItem label="Email Address" value={selectedSupplier.email || "—"} />
              <InfoItem label="Address" value={selectedSupplier.address || "—"} />
              <InfoItem label="Opening Balance" value={formatCurrency(selectedSupplier.openingBalance)} />
              <InfoItem label="Registration Date" value={formatDate(selectedSupplier.createdAt)} />
            </div>
          )}

          {profileTab === "purchases" && (
            <DataTable
              headers={["Invoice", "Date", "Total", "Paid", "Due", "Status"]}
              empty="No purchase history available."
              rows={selectedSupplier.purchases.map((purchase) => [
                purchase.invoiceNumber,
                formatDate(purchase.date),
                formatCurrency(purchase.total),
                formatCurrency(purchase.paid),
                formatCurrency(purchase.due),
                purchase.status,
              ])}
            />
          )}

          {profileTab === "ledger" && (
            <>
              <div className={styles.ledgerNote}>
                <FileText size={15} />
                Debit increases the amount payable to this supplier. Credit reduces the payable balance.
              </div>
              <DataTable
                headers={["Date", "Reference", "Description", "Debit", "Credit", "Balance"]}
                empty="No ledger entries available."
                rows={selectedSupplier.ledger.map((entry) => [
                  formatDate(entry.date),
                  entry.reference,
                  entry.description,
                  formatCurrency(entry.debit),
                  formatCurrency(entry.credit),
                  formatCurrency(entry.balance),
                ])}
              />
            </>
          )}

          {profileTab === "payments" && (
            <DataTable
              headers={["Receipt", "Date", "Method", "Note", "Amount"]}
              empty="No supplier payments recorded."
              rows={selectedSupplier.payments.map((payment) => [
                payment.receiptNumber,
                formatDate(payment.date),
                payment.method,
                payment.note || "—",
                formatCurrency(payment.amount),
              ])}
            />
          )}

          <div className={styles.modalFooter}>
            <Button variant="outline" onClick={printStatement}>
              <Printer size={15} /> Print Statement
            </Button>
            <Button variant="outline" onClick={() => setSelectedSupplier(null)}>
              Close
            </Button>
          </div>
        </Modal>
      )}

      {showSupplierForm && (
        <Modal
          title="Add New Supplier"
          subtitle="Enter supplier contact details and opening balance."
          onClose={() => setShowSupplierForm(false)}
        >
          <div className={styles.formGrid}>
            <FormField label="Supplier Name *">
              <Input
                value={supplierForm.name}
                placeholder="Enter supplier name"
                onChange={(event) => setSupplierForm({ ...supplierForm, name: event.target.value })}
              />
            </FormField>
            <FormField label="Phone Number *">
              <Input
                value={supplierForm.phone}
                placeholder="03XX-XXXXXXX"
                onChange={(event) => setSupplierForm({ ...supplierForm, phone: event.target.value })}
              />
            </FormField>
            <FormField label="Email Address">
              <Input
                value={supplierForm.email}
                placeholder="supplier@example.com"
                onChange={(event) => setSupplierForm({ ...supplierForm, email: event.target.value })}
              />
            </FormField>
            <FormField label="Opening Balance (PKR)">
              <Input
                inputMode="decimal"
                value={supplierForm.openingBalance}
                onChange={(event) => setSupplierForm({ ...supplierForm, openingBalance: event.target.value })}
              />
            </FormField>
            <FormField label="Business Address" full>
              <Input
                value={supplierForm.address}
                placeholder="Enter supplier address"
                onChange={(event) => setSupplierForm({ ...supplierForm, address: event.target.value })}
              />
            </FormField>
          </div>

          {formError && <div className={styles.formError}>{formError}</div>}

          <div className={styles.modalFooter}>
            <Button variant="outline" onClick={() => setShowSupplierForm(false)}>Cancel</Button>
            <Button onClick={handleAddSupplier}>Save Supplier</Button>
          </div>
        </Modal>
      )}

      {showPaymentForm && selectedSupplier && (
        <Modal
          title="Record Supplier Payment"
          subtitle={`Payment to ${selectedSupplier.name}`}
          onClose={() => setShowPaymentForm(false)}
        >
          <div className={styles.paymentBalance}>
            <span>Outstanding Balance</span>
            <strong>{formatCurrency(selectedSupplier.outstanding)}</strong>
          </div>

          <div className={styles.formGrid}>
            <FormField label="Payment Amount (PKR) *" full>
              <Input
                inputMode="decimal"
                placeholder="Enter payment amount"
                value={paymentAmount}
                onChange={(event) => setPaymentAmount(event.target.value)}
              />
            </FormField>
            <FormField label="Payment Method" full>
              <select
                className={styles.formSelect}
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value as SupplierPaymentMethod)}
              >
                <option value="Cash">Cash</option>
                <option value="Bank">Bank Transfer</option>
                <option value="Card">Card</option>
              </select>
            </FormField>
            <FormField label="Note (Optional)" full>
              <Input
                value={paymentNote}
                placeholder="Add payment note"
                onChange={(event) => setPaymentNote(event.target.value)}
              />
            </FormField>
          </div>

          {paymentAmount && Number(paymentAmount) > 0 && Number(paymentAmount) <= selectedSupplier.outstanding && (
            <div className={styles.paymentPreview}>
              <span>Remaining Balance</span>
              <strong>{formatCurrency(selectedSupplier.outstanding - Number(paymentAmount))}</strong>
            </div>
          )}

          {formError && <div className={styles.formError}>{formError}</div>}

          <div className={styles.modalFooter}>
            <Button variant="outline" onClick={() => setShowPaymentForm(false)}>Cancel</Button>
            <Button onClick={handleSupplierPayment}>Confirm Payment</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SummaryCard({
  title, value, description, icon, tone,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryTop}>
        <span className={styles.summaryTitle}>{title}</span>
        <div className={`${styles.summaryIcon} ${styles[tone]}`}>{icon}</div>
      </div>
      <div className={styles.summaryValue}>{value}</div>
      <p className={styles.summaryDescription}>{description}</p>
    </div>
  );
}

function Modal({
  title, subtitle, onClose, children, wide = false,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={styles.modalOverlay} onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className={`${styles.modal} ${wide ? styles.wideModal : ""}`}>
        <div className={styles.modalHeader}>
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}

function ProfileStat({
  label, value, highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className={styles.profileStat}>
      <span>{label}</span>
      <strong className={highlight ? styles.dueAmount : ""}>{value}</strong>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.infoItem}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function FormField({
  label, children, full = false,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`${styles.formField} ${full ? styles.fullField : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function DataTable({
  headers, rows, empty,
}: {
  headers: string[];
  rows: (string | number)[][];
  empty: string;
}) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={headers.length}>
              <div className={styles.emptyState}>{empty}</div>
            </td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}


