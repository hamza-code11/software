
import type { Supplier } from "../types/supplier.types";

export const mockSuppliers: Supplier[] = [
  {
    id: "SUP-001",
    name: "Al-Madina Wholesale",
    phone: "0300-1234567",
    email: "sales@almadina.pk",
    address: "Jodia Bazaar, Karachi",
    openingBalance: 15000,
    totalPurchases: 285000,
    totalPaid: 220000,
    outstanding: 80000,
    status: "Active",
    createdAt: "2026-08-12",
    purchases: [
      { id: "PUR-1024", invoiceNumber: "PINV-1024", date: "2026-12-06", total: 45000, paid: 30000, due: 15000, status: "Partial" },
      { id: "PUR-1018", invoiceNumber: "PINV-1018", date: "2026-12-02", total: 32000, paid: 32000, due: 0, status: "Paid" },
      { id: "PUR-1009", invoiceNumber: "PINV-1009", date: "2026-11-25", total: 28000, paid: 0, due: 28000, status: "Unpaid" },
    ],
    payments: [
      { id: "PAY-301", receiptNumber: "SP-301", date: "2026-12-06", amount: 30000, method: "Bank", note: "Payment against PINV-1024" },
      { id: "PAY-288", receiptNumber: "SP-288", date: "2026-12-02", amount: 32000, method: "Cash" },
    ],
    ledger: [
      { id: "L-1", date: "2026-08-12", reference: "OPENING", description: "Opening balance", debit: 0, credit: 15000, balance: 15000 },
      { id: "L-2", date: "2026-12-02", reference: "PINV-1018", description: "Purchase invoice", debit: 32000, credit: 0, balance: 47000 },
      { id: "L-3", date: "2026-12-02", reference: "SP-288", description: "Supplier payment", debit: 0, credit: 32000, balance: 15000 },
      { id: "L-4", date: "2026-12-06", reference: "PINV-1024", description: "Purchase invoice", debit: 45000, credit: 0, balance: 60000 },
      { id: "L-5", date: "2026-12-06", reference: "SP-301", description: "Partial payment", debit: 0, credit: 30000, balance: 30000 },
    ],
  },
  {
    id: "SUP-002",
    name: "Fresh Foods Distributors",
    phone: "0321-7654321",
    email: "info@freshfoods.pk",
    address: "Saddar, Karachi",
    openingBalance: 0,
    totalPurchases: 195000,
    totalPaid: 165000,
    outstanding: 30000,
    status: "Active",
    createdAt: "2026-09-05",
    purchases: [
      { id: "PUR-1021", invoiceNumber: "PINV-1021", date: "2026-12-05", total: 30000, paid: 0, due: 30000, status: "Unpaid" },
      { id: "PUR-1005", invoiceNumber: "PINV-1005", date: "2026-11-20", total: 55000, paid: 55000, due: 0, status: "Paid" },
    ],
    payments: [
      { id: "PAY-275", receiptNumber: "SP-275", date: "2026-11-20", amount: 55000, method: "Bank" },
    ],
    ledger: [
      { id: "L-6", date: "2026-11-20", reference: "PINV-1005", description: "Purchase invoice", debit: 55000, credit: 0, balance: 55000 },
      { id: "L-7", date: "2026-11-20", reference: "SP-275", description: "Supplier payment", debit: 0, credit: 55000, balance: 0 },
      { id: "L-8", date: "2026-12-05", reference: "PINV-1021", description: "Purchase invoice", debit: 30000, credit: 0, balance: 30000 },
    ],
  },
  {
    id: "SUP-003",
    name: "Karachi Packaging Store",
    phone: "0312-9876543",
    address: "Bolton Market, Karachi",
    openingBalance: 5000,
    totalPurchases: 85000,
    totalPaid: 70000,
    outstanding: 20000,
    status: "Active",
    createdAt: "2026-07-18",
    purchases: [
      { id: "PUR-1012", invoiceNumber: "PINV-1012", date: "2026-11-28", total: 25000, paid: 10000, due: 15000, status: "Partial" },
    ],
    payments: [
      { id: "PAY-280", receiptNumber: "SP-280", date: "2026-11-28", amount: 10000, method: "Cash" },
    ],
    ledger: [
      { id: "L-9", date: "2026-07-18", reference: "OPENING", description: "Opening balance", debit: 0, credit: 5000, balance: 5000 },
      { id: "L-10", date: "2026-11-28", reference: "PINV-1012", description: "Purchase invoice", debit: 25000, credit: 0, balance: 30000 },
      { id: "L-11", date: "2026-11-28", reference: "SP-280", description: "Partial payment", debit: 0, credit: 10000, balance: 20000 },
    ],
  },
  {
    id: "SUP-004",
    name: "United Traders",
    phone: "0333-4567890",
    address: "Tariq Road, Karachi",
    openingBalance: 0,
    totalPurchases: 120000,
    totalPaid: 120000,
    outstanding: 0,
    status: "Active",
    createdAt: "2026-10-01",
    purchases: [
      { id: "PUR-1001", invoiceNumber: "PINV-1001", date: "2026-11-15", total: 40000, paid: 40000, due: 0, status: "Paid" },
    ],
    payments: [
      { id: "PAY-250", receiptNumber: "SP-250", date: "2026-11-15", amount: 40000, method: "Bank" },
    ],
    ledger: [
      { id: "L-12", date: "2026-11-15", reference: "PINV-1001", description: "Purchase invoice", debit: 40000, credit: 0, balance: 40000 },
      { id: "L-13", date: "2026-11-15", reference: "SP-250", description: "Supplier payment", debit: 0, credit: 40000, balance: 0 },
    ],
  },
  {
    id: "SUP-005",
    name: "National Supply Co.",
    phone: "0301-2223344",
    address: "SITE Area, Karachi",
    openingBalance: 10000,
    totalPurchases: 65000,
    totalPaid: 35000,
    outstanding: 40000,
    status: "Inactive",
    createdAt: "2026-06-10",
    purchases: [],
    payments: [],
    ledger: [
      { id: "L-14", date: "2026-06-10", reference: "OPENING", description: "Opening balance", debit: 0, credit: 10000, balance: 10000 },
    ],
  },
];

export const supplierSummary = {
  totalSuppliers: mockSuppliers.length,
  activeSuppliers: mockSuppliers.filter((supplier) => supplier.status === "Active").length,
  totalPayables: mockSuppliers.reduce((sum, supplier) => sum + supplier.outstanding, 0),
  suppliersWithDue: mockSuppliers.filter((supplier) => supplier.outstanding > 0).length,
};


