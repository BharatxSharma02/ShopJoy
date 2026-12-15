
import { useMemo, useState } from "react";
import "./OrdersPage.css";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

type ShopJoyOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
};

const ORDER_STORAGE_KEY = "shopjoy-admin-orders";

const filters = [
  "All",
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

function readOrders(): ShopJoyOrder[] {
  try {
    const saved = localStorage.getItem(ORDER_STORAGE_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is ShopJoyOrder => {
      if (typeof item !== "object" || item === null) return false;

      const record = item as Record<string, unknown>;

      return (
        typeof record.id === "string" &&
        typeof record.orderNumber === "string" &&
        typeof record.customerName === "string" &&
        typeof record.customerEmail === "string" &&
        typeof record.items === "number" &&
        typeof record.total === "number" &&
        typeof record.status === "string" &&
        typeof record.createdAt === "string"
      );
    });
  } catch {
    return [];
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<ShopJoyOrder[]>(readOrders);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<(typeof filters)[number]>("All");

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerEmail.toLowerCase().includes(query);

      const matchesStatus =
        activeFilter === "All" || order.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, activeFilter]);

  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  function refreshOrders() {
    setOrders(readOrders());
  }

  function updateStatus(orderId: string, status: OrderStatus) {
    const updated = orders.map((order) =>
      order.id === orderId ? { ...order, status } : order
    );

    setOrders(updated);

    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      window.alert("Unable to save the order status in this browser.");
      setOrders(readOrders());
    }
  }

  return (
    <section className="orders-workspace">
      <div className="orders-toolbar">
        <div>
          <span className="orders-eyebrow">ORDER OPERATIONS</span>
          <h2>All orders</h2>
          <p>Review customer purchases and manage fulfilment progress.</p>
        </div>

        <button className="orders-refresh" onClick={refreshOrders}>
          ↻ Refresh orders
        </button>
      </div>

      <div className="orders-stats">
        <article className="orders-stat-card">
          <span>Total orders</span>
          <strong>{orders.length}</strong>
          <small>Orders recorded in this browser</small>
        </article>

        <article className="orders-stat-card">
          <span>Pending</span>
          <strong>{orders.filter((order) => order.status === "Pending").length}</strong>
          <small>Awaiting review</small>
        </article>

        <article className="orders-stat-card">
          <span>In fulfilment</span>
          <strong>
            {orders.filter((order) =>
              ["Confirmed", "Processing", "Shipped"].includes(order.status)
            ).length}
          </strong>
          <small>Confirmed, processing or shipped</small>
        </article>

        <article className="orders-stat-card">
          <span>Order value</span>
          <strong>{formatCurrency(totalRevenue)}</strong>
          <small>Excludes cancelled orders</small>
        </article>
      </div>

      <div className="orders-panel">
        <div className="orders-panel-heading">
          <div>
            <span className="orders-eyebrow">STORE ACTIVITY</span>
            <h3>Order register</h3>
          </div>

          <span className="orders-count">
            {filteredOrders.length} shown
          </span>
        </div>

        <div className="orders-controls">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order number or customer..."
            aria-label="Search orders"
          />
        </div>

        <div className="orders-filters" aria-label="Filter orders by status">
          {filters.map((filter) => (
            <button
              key={filter}
              className={
                activeFilter === filter
                  ? "orders-filter active"
                  : "orders-filter"
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="orders-empty">
            <div className="orders-empty-icon">▤</div>
            <h3>{orders.length === 0 ? "Your order register is empty" : "No matching orders"}</h3>
            <p>
              {orders.length === 0
                ? "Customer orders will appear here after the storefront checkout is connected."
                : "Try another search or choose a different order status."}
            </p>
            {orders.length > 0 && (
              <button
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.orderNumber}</strong>
                    </td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <small>{order.customerEmail}</small>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.items}</td>
                    <td>{formatCurrency(order.total)}</td>
                    <td>
                      <span
                        className={`orders-status status-${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(event) =>
                          updateStatus(
                            order.id,
                            event.target.value as OrderStatus
                          )
                        }
                        aria-label={`Update ${order.orderNumber} status`}
                      >
                        {filters
                          .filter((filter) => filter !== "All")
                          .map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="orders-notice">
        Development preview: order records are stored in this browser only.
        Real checkout, customer records and secure order processing are not connected yet.
      </p>
    </section>
  );
}
