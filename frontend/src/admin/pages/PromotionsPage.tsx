
import { useState } from "react";
import "./PromotionsPage.css";

const STORAGE_KEY = "shopjoy-admin-promotions";

type DiscountType = "percentage" | "fixed";
type PromotionStatus = "active" | "inactive";

type Promotion = {
  id: string;
  code: string;
  title: string;
  type: DiscountType;
  value: number;
  minimumOrder: number;
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  status: PromotionStatus;
  createdAt: string;
};

const initialPromotions: Promotion[] = [];

function readPromotions(): Promotion[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return initialPromotions;

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return initialPromotions;

    return parsed.filter((item: unknown): item is Promotion => {
      if (typeof item !== "object" || item === null) return false;

      const record = item as Record<string, unknown>;

      return (
        typeof record.id === "string" &&
        typeof record.code === "string" &&
        typeof record.title === "string" &&
        (record.type === "percentage" || record.type === "fixed") &&
        typeof record.value === "number" &&
        typeof record.minimumOrder === "number" &&
        typeof record.usageLimit === "number" &&
        typeof record.usedCount === "number" &&
        typeof record.expiryDate === "string" &&
        (record.status === "active" || record.status === "inactive") &&
        typeof record.createdAt === "string"
      );
    });
  } catch {
    return initialPromotions;
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>(readPromotions);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<DiscountType>("percentage");
  const [value, setValue] = useState("10");
  const [minimumOrder, setMinimumOrder] = useState("0");
  const [usageLimit, setUsageLimit] = useState("100");
  const [expiryDate, setExpiryDate] = useState("");

  function persist(next: Promotion[]) {
    setPromotions(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      window.alert("Unable to save promotions in this browser.");
    }
  }

  function resetForm() {
    setCode("");
    setTitle("");
    setType("percentage");
    setValue("10");
    setMinimumOrder("0");
    setUsageLimit("100");
    setExpiryDate("");
    setEditingId(null);
    setShowForm(false);
  }

  function openCreateForm() {
    resetForm();
    setShowForm(true);
  }

  function editPromotion(promotion: Promotion) {
    setEditingId(promotion.id);
    setCode(promotion.code);
    setTitle(promotion.title);
    setType(promotion.type);
    setValue(String(promotion.value));
    setMinimumOrder(String(promotion.minimumOrder));
    setUsageLimit(String(promotion.usageLimit));
    setExpiryDate(promotion.expiryDate);
    setShowForm(true);
  }

  function savePromotion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanCode = code.trim().toUpperCase();
    const numericValue = Number(value);
    const numericMinimum = Number(minimumOrder);
    const numericLimit = Number(usageLimit);

    if (!/^[A-Z0-9_-]{3,24}$/.test(cleanCode)) {
      window.alert("Coupon code must be 3–24 characters using letters, numbers, hyphens or underscores.");
      return;
    }

    if (
      !Number.isFinite(numericValue) ||
      numericValue <= 0 ||
      (type === "percentage" && numericValue > 100)
    ) {
      window.alert("Enter a valid discount value. Percentage must be between 1 and 100.");
      return;
    }

    if (
      !Number.isFinite(numericMinimum) ||
      numericMinimum < 0 ||
      !Number.isInteger(numericMinimum)
    ) {
      window.alert("Minimum order must be a non-negative whole number.");
      return;
    }

    if (
      !Number.isInteger(numericLimit) ||
      numericLimit < 1
    ) {
      window.alert("Usage limit must be at least 1.");
      return;
    }

    if (!expiryDate || expiryDate < new Date().toISOString().slice(0, 10)) {
      window.alert("Choose today or a future expiry date.");
      return;
    }

    const duplicate = promotions.some(
      (item) =>
        item.code.toUpperCase() === cleanCode &&
        item.id !== editingId
    );

    if (duplicate) {
      window.alert("This coupon code already exists.");
      return;
    }

    const existing = promotions.find((item) => item.id === editingId);

    const promotion: Promotion = {
      id: editingId ?? `promo-${Date.now()}`,
      code: cleanCode,
      title: title.trim(),
      type,
      value: numericValue,
      minimumOrder: numericMinimum,
      usageLimit: numericLimit,
      usedCount: existing?.usedCount ?? 0,
      expiryDate,
      status: existing?.status ?? "active",
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    const next = editingId
      ? promotions.map((item) =>
          item.id === editingId ? promotion : item
        )
      : [promotion, ...promotions];

    persist(next);
    resetForm();
  }

  function toggleStatus(id: string) {
    persist(
      promotions.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "active" ? "inactive" : "active",
            }
          : item
      )
    );
  }

  function deletePromotion(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this promotion?"
    );

    if (!confirmed) return;

    persist(promotions.filter((item) => item.id !== id));
  }

  const today = new Date().toISOString().slice(0, 10);

  const filteredPromotions = promotions.filter((promotion) => {
    const matchesSearch =
      promotion.code.toLowerCase().includes(search.toLowerCase()) ||
      promotion.title.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && promotion.status === "active") ||
      (filter === "inactive" && promotion.status === "inactive") ||
      (filter === "expired" && promotion.expiryDate < today);

    return matchesSearch && matchesFilter;
  });

  const activeCount = promotions.filter(
    (item) => item.status === "active" && item.expiryDate >= today
  ).length;

  const totalUses = promotions.reduce(
    (sum, item) => sum + item.usedCount,
    0
  );

  return (
    <section className="promotions-workspace">
      <div className="promotions-heading">
        <div>
          <span className="promotions-eyebrow">GROW YOUR BUSINESS</span>
          <h2>Promotions & Discounts</h2>
          <p>Create coupon codes and manage promotional campaigns.</p>
        </div>

        <button
          className="promotion-create-button"
          onClick={openCreateForm}
        >
          + Create promotion
        </button>
      </div>

      <div className="promotion-stat-grid">
        <article className="promotion-stat-card">
          <span>Total promotions</span>
          <strong>{promotions.length}</strong>
          <small>All created coupons</small>
        </article>

        <article className="promotion-stat-card">
          <span>Active promotions</span>
          <strong>{activeCount}</strong>
          <small>Currently marked active</small>
        </article>

        <article className="promotion-stat-card">
          <span>Recorded coupon uses</span>
          <strong>{totalUses}</strong>
          <small>Demo records only</small>
        </article>

        <article className="promotion-stat-card">
          <span>Expired promotions</span>
          <strong>
            {promotions.filter((item) => item.expiryDate < today).length}
          </strong>
          <small>Past expiry date</small>
        </article>
      </div>

      {showForm && (
        <form className="promotion-form-panel" onSubmit={savePromotion}>
          <div className="promotion-form-heading">
            <div>
              <span className="promotions-eyebrow">PROMOTION SETUP</span>
              <h3>{editingId ? "Edit promotion" : "Create a promotion"}</h3>
            </div>

            <button type="button" onClick={resetForm} className="promotion-close">
              ✕
            </button>
          </div>

          <div className="promotion-form-grid">
            <label>
              Coupon code
              <input
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="e.g. JOY10"
                maxLength={24}
                required
              />
            </label>

            <label>
              Promotion title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Welcome offer"
                required
              />
            </label>

            <label>
              Discount type
              <select
                value={type}
                onChange={(event) => setType(event.target.value as DiscountType)}
              >
                <option value="percentage">Percentage discount</option>
                <option value="fixed">Fixed amount discount</option>
              </select>
            </label>

            <label>
              Discount value {type === "percentage" ? "(%)" : "(₹)"}
              <input
                type="number"
                min="1"
                max={type === "percentage" ? "100" : undefined}
                step="1"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                required
              />
            </label>

            <label>
              Minimum order value (₹)
              <input
                type="number"
                min="0"
                step="1"
                value={minimumOrder}
                onChange={(event) => setMinimumOrder(event.target.value)}
                required
              />
            </label>

            <label>
              Maximum usage limit
              <input
                type="number"
                min="1"
                step="1"
                value={usageLimit}
                onChange={(event) => setUsageLimit(event.target.value)}
                required
              />
            </label>

            <label>
              Expiry date
              <input
                type="date"
                min={today}
                value={expiryDate}
                onChange={(event) => setExpiryDate(event.target.value)}
                required
              />
            </label>
          </div>

          <div className="promotion-form-actions">
            <button type="button" className="promotion-cancel" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" className="promotion-submit">
              {editingId ? "Save changes" : "Create promotion"}
            </button>
          </div>
        </form>
      )}

      <div className="promotion-list-panel">
        <div className="promotion-list-heading">
          <div>
            <h3>Your promotions</h3>
            <p>Manage coupon codes and discount offers.</p>
          </div>
          <button
            className="promotion-refresh"
            onClick={() => setPromotions(readPromotions())}
          >
            ↻ Refresh
          </button>
        </div>

        <div className="promotion-toolbar">
          <input
            className="promotion-search"
            placeholder="Search coupon or promotion..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter promotions"
          >
            <option value="all">All promotions</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {filteredPromotions.length === 0 ? (
          <div className="promotion-empty">
            <span>✦</span>
            <h3>No promotions found</h3>
            <p>Create your first coupon to start building your offers.</p>
          </div>
        ) : (
          <div className="promotion-table-wrap">
            <table className="promotion-table">
              <thead>
                <tr>
                  <th>Promotion</th>
                  <th>Discount</th>
                  <th>Minimum order</th>
                  <th>Usage</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPromotions.map((promotion) => {
                  const expired = promotion.expiryDate < today;

                  return (
                    <tr key={promotion.id}>
                      <td>
                        <strong>{promotion.code}</strong>
                        <small>{promotion.title}</small>
                      </td>

                      <td>
                        {promotion.type === "percentage"
                          ? `${promotion.value}% OFF`
                          : `${formatCurrency(promotion.value)} OFF`}
                      </td>

                      <td>{formatCurrency(promotion.minimumOrder)}</td>

                      <td>
                        {promotion.usedCount} / {promotion.usageLimit}
                      </td>

                      <td>{promotion.expiryDate}</td>

                      <td>
                        <span
                          className={`promotion-status ${
                            expired
                              ? "expired"
                              : promotion.status
                          }`}
                        >
                          {expired
                            ? "Expired"
                            : promotion.status}
                        </span>
                      </td>

                      <td>
                        <div className="promotion-actions">
                          <button onClick={() => editPromotion(promotion)}>
                            Edit
                          </button>
                          <button onClick={() => toggleStatus(promotion.id)}>
                            {promotion.status === "active" ? "Disable" : "Enable"}
                          </button>
                          <button
                            className="promotion-delete"
                            onClick={() => deletePromotion(promotion.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="promotion-preview-notice">
        Development preview: promotions are stored only in this browser.
        Coupon validation, discount calculation and redemption are not
        connected to the real checkout or backend yet.
      </p>
    </section>
  );
}
