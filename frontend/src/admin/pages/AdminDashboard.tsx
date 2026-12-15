
import { useState } from "react";
import ProductsPage from "./ProductsPage";
import CategoriesPage from "./CategoriesPage";
import InventoryPage from "./InventoryPage";
import OrdersPage from "./OrdersPage";
import CustomersPage from "./CustomersPage";
import SettingsPage from "./SettingsPage";
import PromotionsPage from "./PromotionsPage";
import ContentPage from "./ContentPage";
import AnalyticsPage from "./AnalyticsPage";
import "./AdminDashboard.css";

type AdminSection =
  | "overview"
  | "products"
  | "categories"
  | "inventory"
  | "orders"
  | "customers"
  | "promotions"
  | "settings"
  | "content"
  | "analytics";

const navigation: { id: AdminSection; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "products", label: "Products", icon: "▣" },
  { id: "categories", label: "Categories", icon: "▤" },
  { id: "inventory", label: "Inventory", icon: "◈" },
  { id: "orders", label: "Orders", icon: "▧" },
  { id: "customers", label: "Customers", icon: "♙" },
  { id: "promotions", label: "Promotions", icon: "✦" },
  { id: "content", label: "Content & Banners", icon: "▧" },
  { id: "analytics", label: "Analytics & Reports", icon: "▥" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

const descriptions: Record<AdminSection, string> = {
  overview: "Your store at a glance.",
  products: "Manage your product catalogue.",
  categories: "Organise your shopping collections.",
  inventory: "Monitor product stock levels.",
  orders: "Review and manage customer orders.",
  customers: "Manage customer relationships and records.",
  promotions: "Create and manage discount campaigns.",
  content: "Manage homepage banners, announcements and featured content.",
  analytics: "Understand store performance and business insights.",
  settings: "Configure your store identity and preferences.",
};

export default function AdminDashboard() {
  const [activeSection, setActiveSection] =
    useState<AdminSection>("overview");

  const activeLabel =
    navigation.find((item) => item.id === activeSection)?.label ?? "Overview";

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/">
          <span className="admin-brand-mark">S</span>
          <span>
            SHOPJOY
            <small>ADMIN STUDIO</small>
          </span>
        </a>

        <div className="admin-workspace">
          <span className="admin-workspace-dot" />
          Store workspace
          <span className="admin-workspace-arrow">⌄</span>
        </div>

        <span className="admin-nav-heading">WORKSPACE</span>

        <nav className="admin-navigation" aria-label="Admin navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={
                activeSection === item.id
                  ? "admin-nav-item active"
                  : "admin-nav-item"
              }
              onClick={() => setActiveSection(item.id)}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              {item.label}
              {item.id === "orders" && (
                <span className="admin-nav-badge">0</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">S</div>
            <div>
              <strong>Store Owner</strong>
              <small>Administrator preview</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-breadcrumb">SHOPJOY / ADMIN</span>
            <h1>Store management</h1>
          </div>
          <a className="admin-store-link" href="/">
            View storefront →
          </a>
        </header>

        <div className="admin-content">
          <div className="admin-page-intro">
            <div>
              <span className="admin-eyebrow">YOUR BUSINESS</span>
              <h2>{activeLabel}</h2>
              <p>{descriptions[activeSection]}</p>
            </div>
            <span className="admin-preview-label">PREVIEW MODE</span>
          </div>

          {activeSection === "products" ? (
            <ProductsPage />
          ) : activeSection === "categories" ? (
            <CategoriesPage />
          ) : activeSection === "inventory" ? (
            <InventoryPage />
          ) : activeSection === "orders" ? (
            <OrdersPage />
          ) : activeSection === "customers" ? (
            <CustomersPage />
          ) : activeSection === "promotions" ? (
            <PromotionsPage />
          ) : activeSection === "content" ? (
            <ContentPage />
          ) : activeSection === "analytics" ? (
            <AnalyticsPage />
          ) : activeSection === "settings" ? (
            <SettingsPage />
          ) : activeSection === "overview" ? (
            <>
              <div className="admin-welcome">
                <div>
                  <span>WELCOME TO YOUR STORE</span>
                  <h2>Make room for more joy.</h2>
                  <p>
                    Your ShopJoy management workspace is taking shape.
                    Build your catalogue and prepare your store for launch.
                  </p>
                </div>
                <div className="admin-welcome-symbol">S</div>
              </div>

              <div className="admin-stat-grid">
                <article className="admin-stat-card">
                  <span>Total products</span>
                  <strong>04</strong>
                  <small>Demo catalogue only</small>
                </article>
                <article className="admin-stat-card">
                  <span>Active orders</span>
                  <strong>00</strong>
                  <small>No real orders connected</small>
                </article>
                <article className="admin-stat-card">
                  <span>Customers</span>
                  <strong>00</strong>
                  <small>Customer system pending</small>
                </article>
                <article className="admin-stat-card">
                  <span>Store status</span>
                  <strong className="admin-status">Building</strong>
                  <small>Not accepting orders</small>
                </article>
              </div>

              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <span className="admin-eyebrow">NEXT STEPS</span>
                    <h3>Prepare your store</h3>
                  </div>
                </div>

                {[
                  ["01", "Build your product catalogue", "Add and organise products."],
                  ["02", "Configure inventory", "Prepare accurate stock records."],
                  ["03", "Set up store operations", "Prepare shipping and return policies."],
                  ["04", "Prepare checkout", "Connect verified payment and order systems."],
                ].map(([number, title, description]) => (
                  <div className="admin-task" key={number}>
                    <span>{number}</span>
                    <div>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </div>
                    <span className="admin-task-status">PENDING</span>
                  </div>
                ))}
              </section>
            </>
          ) : null}
        </div>

        <footer className="admin-footer">
          SHOPJOY ADMIN STUDIO <span>·</span> DEVELOPMENT PREVIEW
        </footer>
      </section>
    </main>
  );
}
