
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  UserRound,
  CreditCard,
  Banknote,
  Wallet,
  CheckCircle2,
  Package,
  ReceiptText,
  Printer,
  UserPlus,
  X,
  Pencil,
  Tag,
  FileText,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils/format-currency";

import styles from "./pos-workspace.module.css";
import { mockCustomers, mockProducts, productCategories } from "../mock/pos.mock";
import type { PaymentMethod, POSProduct } from "../types/pos.types";

type DiscountType = "fixed" | "percentage";
type PrintDocumentType = "invoice" | "quotation";

type SaleItem = POSProduct & {
  quantity: number;
  discountValue: number;
  discountType: DiscountType;
};

const paymentOptions: {
  value: PaymentMethod;
  label: string;
  icon: typeof Banknote;
}[] = [
  { value: "cash", label: "Cash", icon: Banknote },
  { value: "card", label: "Card", icon: CreditCard },
  { value: "bank", label: "Bank", icon: Wallet },
  { value: "credit", label: "Credit", icon: UserRound },
];

function calculateDiscount(
  amount: number,
  value: number,
  type: DiscountType,
) {
  const safeValue = Math.max(0, value);
  const discount =
    type === "percentage"
      ? (amount * Math.min(100, safeValue)) / 100
      : safeValue;

  return Math.min(amount, discount);
}

export function POSWorkspace() {
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [customerId, setCustomerId] = useState("1");
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [billDiscountValue, setBillDiscountValue] = useState("0");
  const [billDiscountType, setBillDiscountType] =
    useState<DiscountType>("fixed");
  const [paidAmount, setPaidAmount] = useState("0");

  const [editingItem, setEditingItem] = useState<SaleItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDiscountValue, setEditDiscountValue] = useState("0");
  const [editDiscountType, setEditDiscountType] =
    useState<DiscountType>("fixed");

  const [showSuccess, setShowSuccess] = useState(false);
  const [printDocumentType, setPrintDocumentType] =
    useState<PrintDocumentType>("invoice");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const productButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const customers = mockCustomers;
  const products = mockProducts;

  const selectedCustomer = customers.find(
    (customer) => customer.id === customerId,
  );

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();

    return customers
      .filter(
        (customer) =>
          customer.name.toLowerCase().includes(query) ||
          customer.phone.includes(query),
      )
      .sort((a, b) => {
        if (!query) return 0;

        const aStarts = a.name.toLowerCase().startsWith(query);
        const bStarts = b.name.toLowerCase().startsWith(query);

        return Number(bStarts) - Number(aStarts);
      });
  }, [customers, customerSearch]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [products, search, category]);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const itemDiscountTotal = cart.reduce((sum, item) => {
    const itemSubtotal = item.price * item.quantity;

    return (
      sum +
      calculateDiscount(
        itemSubtotal,
        item.discountValue,
        item.discountType,
      )
    );
  }, 0);

  const afterItemDiscount = Math.max(0, subtotal - itemDiscountTotal);

  const billDiscount = calculateDiscount(
    afterItemDiscount,
    Number(billDiscountValue) || 0,
    billDiscountType,
  );

  const total = Math.max(0, afterItemDiscount - billDiscount);
  const amountReceived = Math.max(0, Number(paidAmount) || 0);
  const paid = Math.min(total, amountReceived);
  const due = Math.max(0, total - amountReceived);
  const changeReturned = Math.max(0, amountReceived - total);

  const addToCart = (product: POSProduct) => {
    if (product.stock <= 0) return;

    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        if (existing.quantity >= existing.stock) return current;

        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...current,
        {
          ...product,
          quantity: 1,
          discountValue: 0,
          discountType: "fixed",
        },
      ];
    });
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();

      const firstAvailableProduct = filteredProducts.find(
        (product) => product.stock > 0,
      );

      if (firstAvailableProduct) {
        addToCart(firstAvailableProduct);
        setSearch("");
        searchInputRef.current?.focus();
      }

      return;
    }

    if (event.key === "ArrowDown" && filteredProducts.length > 0) {
      event.preventDefault();
      productButtonRefs.current[0]?.focus();
    }
  };

  const handleProductKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const columns =
      typeof window === "undefined"
        ? 4
        : window.innerWidth <= 640
          ? 2
          : window.innerWidth <= 1023
            ? 4
            : window.innerWidth <= 1279
              ? 3
              : 4;

    let nextIndex: number | null = null;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = Math.min(index + 1, filteredProducts.length - 1);
        break;
      case "ArrowLeft":
        nextIndex = Math.max(index - 1, 0);
        break;
      case "ArrowDown":
        nextIndex = Math.min(index + columns, filteredProducts.length - 1);
        break;
      case "ArrowUp":
        nextIndex = Math.max(index - columns, 0);
        break;
      case "Escape":
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      default:
        return;
    }

    event.preventDefault();
    productButtonRefs.current[nextIndex]?.focus();
  };

  const updateQuantity = (productId: string, change: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: Math.min(item.stock, item.quantity + change),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (productId: string) => {
    setCart((current) => current.filter((item) => item.id !== productId));
  };

  const openEditModal = (item: SaleItem) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditPrice(String(item.price));
    setEditDiscountValue(String(item.discountValue));
    setEditDiscountType(item.discountType);
  };

  const saveItemChanges = () => {
    if (!editingItem) return;

    const price = Math.max(0, Number(editPrice) || 0);
    const discountValue = Math.max(0, Number(editDiscountValue) || 0);

    setCart((current) =>
      current.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              name: editName.trim() || item.name,
              price,
              discountValue:
                editDiscountType === "percentage"
                  ? Math.min(100, discountValue)
                  : Math.min(price * item.quantity, discountValue),
              discountType: editDiscountType,
            }
          : item,
      ),
    );

    setEditingItem(null);
  };

  const handleCheckout = () => {
    if (!cart.length) return;
    if (paymentMethod !== "credit" && amountReceived < total) return;
    if (paymentMethod === "credit" && !selectedCustomer?.phone) return;

    setShowSuccess(true);
  };

  const handlePrint = (documentType: PrintDocumentType) => {
    if (!cart.length) return;

    setPrintDocumentType(documentType);
    window.requestAnimationFrame(() => window.print());
  };

  const resetSale = () => {
    setCart([]);
    setBillDiscountValue("0");
    setBillDiscountType("fixed");
    setPaidAmount("0");
    setPaymentMethod("cash");
    setCustomerId("1");
    setCustomerSearch("");
    setSearch("");
    setShowSuccess(false);
    setPrintDocumentType("invoice");
    searchInputRef.current?.focus();
  };

  return (
    <div className={styles.workspace}>
      <div className={styles.pageHeader}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Point of Sale</h1>
            <Badge className={styles.saleBadge}>New Sale</Badge>
          </div>
          <p className={styles.pageDescription}>
            Create a sale and generate a customer invoice.
          </p>
        </div>

        <div className={styles.connectionStatus}>
          <span className={styles.statusDot} />
          Online · Demo mode
        </div>
      </div>

      <div className={styles.workspaceGrid}>
        <section className={styles.productSection}>
          <div className={styles.searchPanel}>
            <div className={styles.searchWrapper}>
              <Search className={styles.searchIcon} />
              <Input
                ref={searchInputRef}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search product name or SKU... (Enter to add)"
                className={styles.searchInput}
                aria-label="Search products"
              />
            </div>

            <div className={styles.categoryList}>
              {productCategories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`${styles.categoryButton} ${
                    category === item ? styles.categoryActive : ""
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Products</h2>
              <p className={styles.sectionDescription}>
                {filteredProducts.length} products available
              </p>
            </div>
            <Badge variant="outline">{cart.length} items in cart</Badge>
          </div>

          <div className={styles.productGrid}>
            {filteredProducts.map((product, index) => {
              const cartItem = cart.find((item) => item.id === product.id);
              const stockPercentage = Math.min(
                100,
                Math.max(0, (product.stock / 50) * 100),
              );

              return (
                <div key={product.id} className={styles.productCard}>
                  <Link
                    href={`/products/${product.id}/edit`}
                    className={styles.productEditLink}
                    aria-label={`Edit ${product.name}`}
                    title="Edit product"
                    tabIndex={-1}
                  >
                    <Pencil size={14} />
                  </Link>

                  <button
                    ref={(element) => {
                      productButtonRefs.current[index] = element;
                    }}
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => addToCart(product)}
                    onKeyDown={(event) => handleProductKeyDown(event, index)}
                    className={styles.productAddArea}
                    aria-label={`Add ${product.name} to cart`}
                  >
                    <div className={styles.productVisual}>
                      <Package className={styles.productIcon} />
                    </div>

                    <div className={styles.productInfo}>
                      <p className={styles.productName}>{product.name}</p>
                      <p className={styles.productSku}>{product.sku}</p>
                    </div>

                    <div className={styles.productFooter}>
                      <span className={styles.productPrice}>
                        {formatCurrency(product.price)}
                      </span>
                      <span className={styles.productStock}>
                        {product.stock} left
                      </span>
                    </div>

                    <div className={styles.stockTrack}>
                      <span
                        className={styles.stockProgress}
                        style={{ width: `${stockPercentage}%` }}
                      />
                    </div>

                    {cartItem && (
                      <span className={styles.addedLabel}>
                        {cartItem.quantity} added
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className={styles.emptyProducts}>
              <Package className={styles.emptyIcon} />
              <p>No products found</p>
              <span>Try another product name or category.</span>
            </div>
          )}

          <p className={styles.keyboardHint}>
            Keyboard: Search + Enter to add · Arrow keys to navigate products ·
            Enter to select
          </p>
        </section>

        <aside className={styles.cartPanel}>
          <div className={styles.cartHeader}>
            <div className={styles.cartHeading}>
              <ShoppingCart />
              <h2>Current Sale</h2>
            </div>
            <Badge variant="outline">{cart.length} items</Badge>
          </div>

          <div className={styles.cartContent}>
            <div className={styles.customerSection}>
              <div className={styles.customerLabelRow}>
                <label className={styles.fieldLabel}>CUSTOMER</label>
                <Link href="/customers/new" className={styles.addCustomerLink}>
                  <UserPlus size={14} />
                  Add New
                </Link>
              </div>

              <div className={styles.customerSelectWrapper}>
                <UserRound className={styles.customerIcon} />
                <Input
                  value={
                    customerDropdownOpen
                      ? customerSearch
                      : selectedCustomer?.name ?? ""
                  }
                  onFocus={() => {
                    setCustomerDropdownOpen(true);
                    setCustomerSearch("");
                  }}
                  onChange={(event) => {
                    setCustomerSearch(event.target.value);
                    setCustomerDropdownOpen(true);
                  }}
                  onBlur={() => {
                    window.setTimeout(
                      () => setCustomerDropdownOpen(false),
                      150,
                    );
                  }}
                  placeholder="Search customer name or phone..."
                  className={styles.customerSearchInput}
                />

                {customerDropdownOpen && (
                  <div className={styles.customerDropdown}>
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((customer) => (
                        <button
                          key={customer.id}
                          type="button"
                          className={styles.customerOption}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setCustomerId(customer.id);
                            setCustomerSearch("");
                            setCustomerDropdownOpen(false);
                          }}
                        >
                          <span>{customer.name}</span>
                          <small>{customer.phone || "No phone"}</small>
                        </button>
                      ))
                    ) : (
                      <p className={styles.noCustomer}>
                        No matching customer found
                      </p>
                    )}
                  </div>
                )}
              </div>

              {selectedCustomer?.phone && (
                <p className={styles.customerPhone}>
                  {selectedCustomer.phone}
                </p>
              )}
            </div>

            <Separator />

            <div className={styles.cartItemsSection}>
              <div className={styles.cartItemsHeader}>
                <p>Cart Items</p>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className={styles.clearButton}
                  >
                    Clear all
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className={styles.emptyCart}>
                  <ShoppingCart />
                  <p>Your cart is empty</p>
                  <span>Select products to start a sale.</span>
                </div>
              ) : (
                <div className={styles.cartItems}>
                  {cart.map((item) => {
                    const lineSubtotal = item.price * item.quantity;
                    const lineDiscount = calculateDiscount(
                      lineSubtotal,
                      item.discountValue,
                      item.discountType,
                    );
                    const lineTotal = lineSubtotal - lineDiscount;

                    return (
                      <div key={item.id} className={styles.cartItem}>
                        <div className={styles.cartItemTop}>
                          <div className={styles.cartItemInfo}>
                            <p className={styles.cartItemName}>{item.name}</p>
                            <span className={styles.cartItemSku}>
                              {item.sku}
                            </span>
                          </div>

                          <div className={styles.cartItemActions}>
                            <strong className={styles.cartItemPrice}>
                              {formatCurrency(lineTotal)}
                            </strong>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className={styles.editItemButton}
                              aria-label={`Edit ${item.name}`}
                              title="Edit item"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className={styles.removeButton}
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className={styles.cartItemBottom}>
                          <div className={styles.quantityControls}>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              className={styles.quantityButton}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span className={styles.quantityValue}>
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= item.stock}
                              onClick={() => updateQuantity(item.id, 1)}
                              className={styles.quantityButton}
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <div className={styles.itemPriceSummary}>
                            <span>
                              {formatCurrency(item.price)} × {item.quantity}
                            </span>
                            {lineDiscount > 0 && (
                              <small>
                                Discount: -{formatCurrency(lineDiscount)}
                              </small>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <Separator />

            <div className={styles.billDiscount}>
              <div className={styles.discountHeading}>
                <label className={styles.fieldLabel}>BILL DISCOUNT</label>
                <div className={styles.discountTypeSwitch}>
                  <button
                    type="button"
                    onClick={() => setBillDiscountType("fixed")}
                    className={
                      billDiscountType === "fixed"
                        ? styles.discountTypeActive
                        : ""
                    }
                  >
                    PKR
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillDiscountType("percentage")}
                    className={
                      billDiscountType === "percentage"
                        ? styles.discountTypeActive
                        : ""
                    }
                  >
                    %
                  </button>
                </div>
              </div>

              <div className={styles.discountInputWrapper}>
                <Tag size={15} />
                <Input
                  type="number"
                  min="0"
                  max={
                    billDiscountType === "percentage"
                      ? 100
                      : afterItemDiscount
                  }
                  value={billDiscountValue}
                  onChange={(event) => setBillDiscountValue(event.target.value)}
                  className={styles.amountInput}
                />
              </div>
              <p className={styles.discountHint}>
                Applied discount: {formatCurrency(billDiscount)}
              </p>
            </div>

            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Item discounts</span>
                <span>- {formatCurrency(itemDiscountTotal)}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Bill discount</span>
                <span>- {formatCurrency(billDiscount)}</span>
              </div>
              <Separator />
              <div className={styles.grandTotal}>
                <span>Grand Total</span>
                <strong>{formatCurrency(total)}</strong>
              </div>
            </div>

            <Separator />

            <div>
              <p className={styles.fieldLabel}>PAYMENT METHOD</p>
              <div className={styles.paymentGrid}>
                {paymentOptions.map((option) => {
                  const Icon = option.icon;
                  const active = paymentMethod === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(option.value);
                        setPaidAmount(
                          option.value === "credit" ? "0" : String(total),
                        );
                      }}
                      className={`${styles.paymentButton} ${
                        active ? styles.paymentActive : ""
                      }`}
                    >
                      <Icon size={15} />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.paymentSummary}>
              <label className={styles.fieldLabel}>AMOUNT RECEIVED (PKR)</label>
              <Input
                type="number"
                min="0"
                value={paidAmount}
                onChange={(event) => setPaidAmount(event.target.value)}
                placeholder="Enter received amount"
                className={styles.amountInput}
              />

              <div className={styles.paymentResultRow}>
                <span>Amount paid</span>
                <strong>{formatCurrency(paid)}</strong>
              </div>
              <div className={styles.paymentResultRow}>
                <span>Change to return</span>
                <strong className={styles.changeAmount}>
                  {formatCurrency(changeReturned)}
                </strong>
              </div>
              <div className={styles.paymentResultRow}>
                <span>Remaining due</span>
                <strong className={styles.dueAmount}>
                  {formatCurrency(due)}
                </strong>
              </div>
            </div>
          </div>

          <div className={styles.actionBar}>
            <Button
              type="button"
              variant="outline"
              onClick={() => handlePrint("invoice")}
              disabled={cart.length === 0}
              className={styles.printButton}
            >
              <Printer size={15} />
              <span>Print / PDF</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => handlePrint("quotation")}
              disabled={cart.length === 0}
              className={styles.quotationButton}
            >
              <FileText size={15} />
              <span>Quotation</span>
            </Button>

            <Button
              type="button"
              onClick={handleCheckout}
              disabled={
                cart.length === 0 ||
                (paymentMethod !== "credit" && amountReceived < total) ||
                (paymentMethod === "credit" && !selectedCustomer?.phone)
              }
              className={styles.checkoutButton}
            >
              <ReceiptText size={15} />
              <span>Complete Sale</span>
            </Button>
          </div>

          <p className={styles.demoNote}>
            Demo checkout · No actual payment will be processed
          </p>
        </aside>
      </div>

      {editingItem && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditingItem(null);
            }
          }}
        >
          <div
            className={styles.editModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-item-title"
          >
            <div className={styles.editModalHeader}>
              <div>
                <h3 id="edit-item-title">Edit Cart Item</h3>
                <p>Update product details, price and discount.</p>
              </div>
              <button
                type="button"
                className={styles.modalCloseButton}
                onClick={() => setEditingItem(null)}
                aria-label="Close edit dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.editModalBody}>
              <label className={styles.modalField}>
                <span>Product name</span>
                <Input
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  placeholder="Product name"
                />
              </label>

              <label className={styles.modalField}>
                <span>Unit price (PKR)</span>
                <Input
                  type="number"
                  min="0"
                  value={editPrice}
                  onChange={(event) => setEditPrice(event.target.value)}
                />
              </label>

              <div className={styles.modalField}>
                <div className={styles.discountHeading}>
                  <span>Item discount</span>
                  <div className={styles.discountTypeSwitch}>
                    <button
                      type="button"
                      onClick={() => setEditDiscountType("fixed")}
                      className={
                        editDiscountType === "fixed"
                          ? styles.discountTypeActive
                          : ""
                      }
                    >
                      PKR
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDiscountType("percentage")}
                      className={
                        editDiscountType === "percentage"
                          ? styles.discountTypeActive
                          : ""
                      }
                    >
                      %
                    </button>
                  </div>
                </div>

                <Input
                  type="number"
                  min="0"
                  max={editDiscountType === "percentage" ? 100 : undefined}
                  value={editDiscountValue}
                  onChange={(event) =>
                    setEditDiscountValue(event.target.value)
                  }
                />
              </div>

              <div className={styles.modalPricePreview}>
                <span>Discounted line total</span>
                <strong>
                  {formatCurrency(
                    Math.max(
                      0,
                      (Number(editPrice) || 0) * editingItem.quantity -
                        calculateDiscount(
                          (Number(editPrice) || 0) * editingItem.quantity,
                          Number(editDiscountValue) || 0,
                          editDiscountType,
                        ),
                    ),
                  )}
                </strong>
              </div>
            </div>

            <div className={styles.editModalFooter}>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingItem(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={saveItemChanges}
                className={styles.saveEditButton}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}

      {showSuccess && (
        <div className={styles.confirmationOverlay}>
          <div className={styles.confirmationDialog}>
            <button
              type="button"
              onClick={() => setShowSuccess(false)}
              className={styles.confirmationClose}
              aria-label="Close confirmation"
            >
              <X size={18} />
            </button>

            <div className={styles.confirmationIcon}>
              <CheckCircle2 size={30} />
            </div>
            <h3>Sale completed!</h3>
            <p>Demo invoice generated successfully.</p>

            <div className={styles.confirmationDetails}>
              <div>
                <span>Customer</span>
                <strong>{selectedCustomer?.name ?? "Walk-in Customer"}</strong>
              </div>
              <div>
                <span>Grand total</span>
                <strong>{formatCurrency(total)}</strong>
              </div>
              <div>
                <span>Amount received</span>
                <strong>{formatCurrency(amountReceived)}</strong>
              </div>
              <div>
                <span>Change returned</span>
                <strong>{formatCurrency(changeReturned)}</strong>
              </div>
              <div>
                <span>Remaining due</span>
                <strong>{formatCurrency(due)}</strong>
              </div>
            </div>

            <Button onClick={resetSale} className={styles.newSaleButton}>
              Start New Sale
            </Button>
          </div>
        </div>
      )}

      <div className={styles.printInvoice}>
        <h1>RetailOS</h1>
        <p>
          {printDocumentType === "quotation"
            ? "Sales Quotation"
            : "Sales Invoice"}
        </p>
        <Separator />

        <div className={styles.printCustomer}>
          <span>Customer: {selectedCustomer?.name ?? "Walk-in Customer"}</span>
          <span>Phone: {selectedCustomer?.phone || "—"}</span>
          <span>Date: {new Date().toLocaleDateString("en-PK")}</span>
        </div>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Discount</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {cart.map((item) => {
              const lineSubtotal = item.price * item.quantity;
              const lineDiscount = calculateDiscount(
                lineSubtotal,
                item.discountValue,
                item.discountType,
              );

              return (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.price)}</td>
                  <td>{formatCurrency(lineDiscount)}</td>
                  <td>{formatCurrency(lineSubtotal - lineDiscount)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className={styles.printTotals}>
          <p>Subtotal: {formatCurrency(subtotal)}</p>
          <p>Item discounts: {formatCurrency(itemDiscountTotal)}</p>
          <p>Bill discount: {formatCurrency(billDiscount)}</p>
          <h3>Grand total: {formatCurrency(total)}</h3>
          {printDocumentType === "invoice" && (
            <>
              <p>Amount received: {formatCurrency(amountReceived)}</p>
              <p>Amount paid: {formatCurrency(paid)}</p>
              <p>Change returned: {formatCurrency(changeReturned)}</p>
              <p>Remaining due: {formatCurrency(due)}</p>
            </>
          )}
        </div>
        <p className={styles.printFooter}>
          {printDocumentType === "quotation"
            ? "This quotation is not a payment receipt."
            : "Thank you for shopping with us."}
        </p>
      </div>
    </div>
  );
}
