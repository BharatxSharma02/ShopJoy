
import { useMemo, useState } from "react";
import "./CustomersPage.css";

type CustomerStatus = "Active" | "Blocked";

type ShopJoyCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  joinedAt: string;
  status: CustomerStatus;
};

const CUSTOMER_STORAGE_KEY = "shopjoy-admin-customers";

function readCustomers(): ShopJoyCustomer[] {
  try {
    const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is ShopJoyCustomer => {
      if (typeof item !== "object" || item === null) return false;

      const record = item as Record<string, unknown>;

      return (
        typeof record.id === "string" &&
        typeof record.name === "string" &&
        typeof record.email === "string" &&
        typeof record.phone === "string" &&
        typeof record.orders === "number" &&
        typeof record.totalSpent === "number" &&
        typeof record.joinedAt === "string" &&
        (record.status === "Active" || record.status === "Blocked")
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

export default function CustomersPage() {
  const [customers, setCustomers] = useState<ShopJoyCustomer[]>(readCustomers);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<ShopJoyCustomer | null>(null);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query)
    );
  }, [customers, search]);

  const activeCustomers = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const totalOrders = customers.reduce(
    (sum, customer) => sum + customer.orders,
    0
  );

  const totalRevenue = customers.reduce(
    (sum, customer) => sum + customer.totalSpent,
    0
  );

  function refreshCustomers() {
    setCustomers(readCustomers());
    setSelectedCustomer(null);
  }

  function updateCustomerStatus(
    customerId: string,
    status: CustomerStatus
  ) {
    const updated = customers.map((customer) =>
      customer.id === customerId ? { ...customer, status } : customer
    );

    try {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(updated));
      setCustomers(updated);

      if (selectedCustomer?.id === customerId) {
        const updatedCustomer = updated.find(
          (customer) => customer.id === customerId
        );
        setSelectedCustomer(updatedCustomer ?? null);
      }
    } catch {
      window.alert("Unable to save customer status in this browser.");
    }
  }

  return (
    <section className="customers-workspace">
      <div className="customers-toolbar">
        <div>
          <span className="customers-eyebrow">CUSTOMER RELATIONSHIPS</span>
          <h2>Customer directory</h2>
          <p>Manage customer records and review their shopping activity.</p>
        </div>

        <button className="customers-refresh" onClick={refreshCustomers}>
          ↻ Refresh customers
        </button>
      </div>

      <div className="customers-stats">
        <article className="customers-stat-card">
          <span>Total customers</span>
          <strong>{customers.length}</strong>
          <small>Records in this browser</small>
        </article>

        <article className="customers-stat-card">
          <span>Active customers</span>
          <strong>{activeCustomers}</strong>
          <small>Currently marked active</small>
        </article>

        <article className="customers-stat-card">
          <span>Customer orders</span>
          <strong>{totalOrders}</strong>
          <small>Recorded customer order count</small>
        </article>

        <article className="customers-stat-card">
          <span>Customer value</span>
          <strong>{formatCurrency(totalRevenue)}</strong>
          <small>Sum of recorded customer spending</small>
        </article>
      </div>

      <div className="customers-layout">
        <section className="customers-panel">
          <div className="customers-panel-heading">
            <div>
              <span className="customers-eyebrow">STORE RELATIONSHIPS</span>
              <h3>All customers</h3>
            </div>
            <span className="customers-count">
              {filteredCustomers.length} shown
            </span>
          </div>

          <div className="customers-search">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone..."
              aria-label="Search customers"
            />
          </div>

          {filteredCustomers.length === 0 ? (
            <div className="customers-empty">
              <div className="customers-empty-icon">◎</div>
              <h3>
                {customers.length === 0
                  ? "Your customer directory is empty"
                  : "No matching customers"}
              </h3>
              <p>
                {customers.length === 0
                  ? "Customer records will appear here after account registration is connected."
                  : "Try searching with another name, email or phone number."}
              </p>
              {customers.length > 0 && (
                <button onClick={() => setSearch("")}>Clear search</button>
              )}
            </div>
          ) : (
            <div className="customers-table-wrap">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Orders</th>
                    <th>Total spent</th>
                    <th>Status</th>
                    <th>Profile</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <strong>{customer.name}</strong>
                        <small>{customer.email}</small>
                      </td>
                      <td>{customer.phone || "Not provided"}</td>
                      <td>{customer.orders}</td>
                      <td>{formatCurrency(customer.totalSpent)}</td>
                      <td>
                        <span
                          className={`customers-status status-${customer.status.toLowerCase()}`}
                        >
                          {customer.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="customers-view-button"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          View profile →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedCustomer && (
          <aside className="customers-profile-panel">
            <div className="customers-profile-heading">
              <div>
                <span className="customers-eyebrow">CUSTOMER PROFILE</span>
                <h3>Customer details</h3>
              </div>
              <button
                className="customers-close"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer profile"
              >
                ×
              </button>
            </div>

            <div className="customers-profile-avatar">
              {selectedCustomer.name.charAt(0).toUpperCase()}
            </div>

            <h4>{selectedCustomer.name}</h4>
            <p className="customers-profile-email">
              {selectedCustomer.email}
            </p>

            <div className="customers-profile-details">
              <div>
                <span>Phone</span>
                <strong>{selectedCustomer.phone || "Not provided"}</strong>
              </div>
              <div>
                <span>Joined</span>
                <strong>{formatDate(selectedCustomer.joinedAt)}</strong>
              </div>
              <div>
                <span>Total orders</span>
                <strong>{selectedCustomer.orders}</strong>
              </div>
              <div>
                <span>Total spent</span>
                <strong>{formatCurrency(selectedCustomer.totalSpent)}</strong>
              </div>
            </div>

            <div className="customers-profile-action">
              <label htmlFor="customer-status">Account status</label>
              <select
                id="customer-status"
                value={selectedCustomer.status}
                onChange={(event) =>
                  updateCustomerStatus(
                    selectedCustomer.id,
                    event.target.value as CustomerStatus
                  )
                }
              >
                <option value="Active">Active</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>

            <p className="customers-profile-note">
              Preview only. This status does not block real account access
              until secure backend authorization is implemented.
            </p>
          </aside>
        )}
      </div>

      <p className="customers-notice">
        Development preview: customer records are stored in this browser only.
        Real registration, authentication and order history are not connected.
      </p>
    </section>
  );
}
