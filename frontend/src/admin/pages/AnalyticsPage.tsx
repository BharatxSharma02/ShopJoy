
import { useMemo, useState } from "react";
import "./AnalyticsPage.css";

type DateRange = "7" | "30" | "90" | "all";

type Order = {
  id?: string;
  orderNumber?: string;
  customerName?: string;
  total?: number;
  status?: string;
  createdAt?: string;
  items?: Array<{
    name?: string;
    productName?: string;
    quantity?: number;
    price?: number;
    total?: number;
  }>;
};

type Product = {
  id?: string;
  name?: string;
  title?: string;
  category?: string;
  stock?: number;
  price?: number;
  status?: string;
};

type Customer = {
  id?: string;
  name?: string;
  email?: string;
  joinedAt?: string;
  totalSpent?: number;
  orders?: number;
};

function readList<T,>(key: string): T[] {
  try {
    const value = localStorage.getItem(key);
    const parsed: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function money(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function validDate(value?: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isCancelled(order: Order): boolean {
  return (order.status || "").toLowerCase() === "cancelled";
}

function AnalyticsPage() {
  const [range, setRange] = useState<DateRange>("30");
  const [refreshKey, setRefreshKey] = useState(0);

  const analytics = useMemo(() => {
    const orders = readList<Order>("shopjoy-admin-orders");
    const products = readList<Product>("shopjoy-admin-products");
    const customers = readList<Customer>("shopjoy-admin-customers");

    const now = new Date();
    const startDate = new Date(now);

    if (range !== "all") {
      startDate.setDate(now.getDate() - Number(range));
      startDate.setHours(0, 0, 0, 0);
    }

    const filteredOrders = orders.filter((order) => {
      if (isCancelled(order)) return false;
      if (range === "all") return true;

      const date = validDate(order.createdAt);
      return date !== null && date >= startDate && date <= now;
    });

    const revenue = filteredOrders.reduce(
      (sum, order) => sum + (Number(order.total) || 0),
      0
    );

    const averageOrderValue =
      filteredOrders.length > 0 ? revenue / filteredOrders.length : 0;

    const pendingOrders = orders.filter(
      (order) => (order.status || "").toLowerCase() === "pending"
    ).length;

    const activeProducts = products.filter(
      (product) => (product.status || "").toLowerCase() === "active"
    ).length;

    const lowStockProducts = products.filter(
      (product) => Number(product.stock) > 0 && Number(product.stock) <= 5
    ).length;

    const outOfStockProducts = products.filter(
      (product) => Number(product.stock) === 0
    ).length;

    const productSales = new Map<string, number>();

    filteredOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const name = item.productName || item.name || "Unknown product";
        const quantity = Math.max(0, Number(item.quantity) || 1);
        productSales.set(name, (productSales.get(name) || 0) + quantity);
      });
    });

    const topProducts = Array.from(productSales.entries())
      .map(([name, units]) => ({ name, units }))
      .sort((a, b) => b.units - a.units)
      .slice(0, 5);

    const categoryCounts = new Map<string, number>();
    products.forEach((product) => {
      const category = product.category || "Uncategorised";
      categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
    });

    const categories = Array.from(categoryCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const maxCategory = Math.max(1, ...categories.map((item) => item.count));
    const maxProduct = Math.max(1, ...topProducts.map((item) => item.units));

    const newCustomers = customers.filter((customer) => {
      if (range === "all") return true;
      const date = validDate(customer.joinedAt);
      return date !== null && date >= startDate && date <= now;
    }).length;

    return {
      totalOrders: filteredOrders.length,
      revenue,
      averageOrderValue,
      pendingOrders,
      totalCustomers: customers.length,
      newCustomers,
      totalProducts: products.length,
      activeProducts,
      lowStockProducts,
      outOfStockProducts,
      topProducts,
      categories,
      maxCategory,
      maxProduct,
      hasOrderData: orders.length > 0,
      hasCustomerData: customers.length > 0,
      hasProductData: products.length > 0,
    };
  }, [range, refreshKey]);

  return (
    <section className="analytics-page">
      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">BUSINESS INTELLIGENCE</span>
          <h1>Analytics & Reports</h1>
          <p>
            Understand your store performance and discover useful business
            insights.
          </p>
        </div>

        <div className="analytics-actions">
          <select
            value={range}
            onChange={(event) =>
              setRange(event.target.value as DateRange)
            }
            aria-label="Analytics date range"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All available data</option>
          </select>

          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
          >
            Refresh data
          </button>
        </div>
      </div>

      <div className="analytics-notice">
        <strong>Development analytics</strong>
        <span>
          These figures are calculated from locally saved demo records. They
          are not verified sales, payments or live business results.
        </span>
      </div>

      <div className="analytics-stat-grid">
        <article className="analytics-stat-card">
          <span>Revenue</span>
          <strong>{money(analytics.revenue)}</strong>
          <small>Non-cancelled orders in selected period</small>
        </article>

        <article className="analytics-stat-card">
          <span>Orders</span>
          <strong>{analytics.totalOrders}</strong>
          <small>Non-cancelled orders in selected period</small>
        </article>

        <article className="analytics-stat-card">
          <span>Average order value</span>
          <strong>{money(analytics.averageOrderValue)}</strong>
          <small>Revenue divided by included orders</small>
        </article>

        <article className="analytics-stat-card">
          <span>Pending orders</span>
          <strong>{analytics.pendingOrders}</strong>
          <small>All locally saved pending orders</small>
        </article>
      </div>

      <div className="analytics-section-grid">
        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <span className="analytics-eyebrow">PRODUCT PERFORMANCE</span>
              <h2>Best-selling products</h2>
            </div>
          </div>

          {analytics.topProducts.length === 0 ? (
            <div className="analytics-empty">
              <strong>No product sales data yet</strong>
              <p>
                Product sales will appear when order records contain product
                names and quantities.
              </p>
            </div>
          ) : (
            <div className="analytics-bars">
              {analytics.topProducts.map((product) => (
                <div className="analytics-bar-row" key={product.name}>
                  <div className="analytics-bar-label">
                    <span>{product.name}</span>
                    <strong>{product.units} units</strong>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{
                        width: `${(product.units / analytics.maxProduct) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <span className="analytics-eyebrow">CATALOGUE INSIGHTS</span>
              <h2>Products by category</h2>
            </div>
          </div>

          {analytics.categories.length === 0 ? (
            <div className="analytics-empty">
              <strong>No category data yet</strong>
              <p>Add products to the catalogue to see category distribution.</p>
            </div>
          ) : (
            <div className="analytics-bars">
              {analytics.categories.map((category) => (
                <div className="analytics-bar-row" key={category.name}>
                  <div className="analytics-bar-label">
                    <span>{category.name}</span>
                    <strong>{category.count} products</strong>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill analytics-category-fill"
                      style={{
                        width: `${(category.count / analytics.maxCategory) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="analytics-panel analytics-inventory-panel">
        <div className="analytics-panel-heading">
          <div>
            <span className="analytics-eyebrow">STORE HEALTH</span>
            <h2>Inventory & customer overview</h2>
          </div>
        </div>

        <div className="analytics-overview-grid">
          <div>
            <span>Total products</span>
            <strong>{analytics.totalProducts}</strong>
          </div>
          <div>
            <span>Active products</span>
            <strong>{analytics.activeProducts}</strong>
          </div>
          <div>
            <span>Low stock</span>
            <strong>{analytics.lowStockProducts}</strong>
          </div>
          <div>
            <span>Out of stock</span>
            <strong>{analytics.outOfStockProducts}</strong>
          </div>
          <div>
            <span>Total customers</span>
            <strong>{analytics.totalCustomers}</strong>
          </div>
          <div>
            <span>New customers in period</span>
            <strong>{analytics.newCustomers}</strong>
          </div>
        </div>
      </section>

      <section className="analytics-panel analytics-data-status">
        <div className="analytics-panel-heading">
          <div>
            <span className="analytics-eyebrow">DATA AVAILABILITY</span>
            <h2>Connected local records</h2>
          </div>
        </div>

        <div className="analytics-source-list">
          <div>
            <span>Orders</span>
            <strong>{analytics.hasOrderData ? "Records found" : "No records yet"}</strong>
          </div>
          <div>
            <span>Products</span>
            <strong>{analytics.hasProductData ? "Records found" : "No records yet"}</strong>
          </div>
          <div>
            <span>Customers</span>
            <strong>{analytics.hasCustomerData ? "Records found" : "No records yet"}</strong>
          </div>
        </div>

        <p className="analytics-footnote">
          Analytics will become authoritative only after the shared backend,
          verified order records and payment reconciliation are implemented.
        </p>
      </section>
    </section>
  );
}

export default AnalyticsPage;
