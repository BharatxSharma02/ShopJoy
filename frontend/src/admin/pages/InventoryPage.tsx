
import { useMemo, useState } from "react";
import {
  getAdminProducts,
  saveAdminProducts,
  getInventoryHistory,
  saveInventoryHistory,
  type AdminProduct,
  type InventoryMovement,
} from "../data/adminStore";
import "./InventoryPage.css";

type Filter = "all" | "in-stock" | "low-stock" | "out-of-stock";

const LOW_STOCK_LIMIT = 5;

export default function InventoryPage() {
  const [products, setProducts] = useState<AdminProduct[]>(getAdminProducts);
  const [history, setHistory] = useState<InventoryMovement[]>(
    getInventoryHistory
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState("Stock received");
  const [adjustment, setAdjustment] = useState<"add" | "remove">("add");
  const [message, setMessage] = useState("");

  const stats = useMemo(() => ({
    total: products.length,
    inStock: products.filter((p) => p.stock > LOW_STOCK_LIMIT).length,
    lowStock: products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_LIMIT).length,
    outOfStock: products.filter((p) => p.stock === 0).length,
    units: products.reduce((sum, p) => sum + p.stock, 0),
  }), [products]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term);

      const matchesFilter =
        filter === "all" ||
        (filter === "in-stock" && product.stock > LOW_STOCK_LIMIT) ||
        (filter === "low-stock" && product.stock > 0 && product.stock <= LOW_STOCK_LIMIT) ||
        (filter === "out-of-stock" && product.stock === 0);

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  function getStatus(stock: number) {
    if (stock === 0) return "Out of stock";
    if (stock <= LOW_STOCK_LIMIT) return "Low stock";
    return "In stock";
  }

  function refreshProducts() {
    setProducts(getAdminProducts());
  }

  function handleAdjustment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const product = products.find((item) => item.id === selectedProduct);
    const amount = Number(quantity);

    if (!product) {
      setMessage("Please select a product.");
      return;
    }

    if (!Number.isInteger(amount) || amount <= 0) {
      setMessage("Enter a valid whole quantity greater than zero.");
      return;
    }

    const change = adjustment === "add" ? amount : -amount;
    const newStock = product.stock + change;

    if (newStock < 0) {
      setMessage("Stock cannot be reduced below zero.");
      return;
    }

    const updatedProducts = products.map((item) =>
      item.id === product.id ? { ...item, stock: newStock } : item
    );

    const movement: InventoryMovement = {
      id: `movement-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productId: product.id,
      productName: product.name,
      change,
      previousStock: product.stock,
      newStock,
      reason: reason.trim() || "Manual adjustment",
      createdAt: new Date().toISOString(),
    };

    const updatedHistory = [movement, ...history].slice(0, 200);

    saveAdminProducts(updatedProducts);
    saveInventoryHistory(updatedHistory);

    setProducts(updatedProducts);
    setHistory(updatedHistory);
    setQuantity("1");
    setMessage(`Stock updated successfully. New quantity: ${newStock}`);
  }

  function handleRefresh() {
    refreshProducts();
    setHistory(getInventoryHistory());
    setMessage("Inventory data refreshed from shared browser storage.");
  }

  return (
    <div className="inventory-workspace">
      <div className="inventory-toolbar">
        <div>
          <span className="inventory-eyebrow">STOCK CONTROL</span>
          <h2>Inventory overview</h2>
          <p>Track quantities and manage your available product stock.</p>
        </div>
        <button className="inventory-refresh" onClick={handleRefresh}>
          ↻ Refresh data
        </button>
      </div>

      <div className="inventory-stat-grid">
        <article className="inventory-stat">
          <span>Total products</span>
          <strong>{stats.total}</strong>
          <small>Catalogue records</small>
        </article>
        <article className="inventory-stat">
          <span>Total units</span>
          <strong>{stats.units}</strong>
          <small>Combined stock quantity</small>
        </article>
        <article className="inventory-stat">
          <span>Low stock</span>
          <strong>{stats.lowStock}</strong>
          <small>1 to {LOW_STOCK_LIMIT} units</small>
        </article>
        <article className="inventory-stat">
          <span>Out of stock</span>
          <strong>{stats.outOfStock}</strong>
          <small>Requires replenishment</small>
        </article>
      </div>

      <div className="inventory-columns">
        <section className="inventory-panel">
          <div className="inventory-panel-heading">
            <div>
              <span className="inventory-eyebrow">STOCK ADJUSTMENT</span>
              <h3>Update product stock</h3>
            </div>
          </div>

          <form className="inventory-form" onSubmit={handleAdjustment}>
            <label>
              Select product
              <select
                value={selectedProduct}
                onChange={(event) => setSelectedProduct(event.target.value)}
                required
              >
                <option value="">Choose a product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} — Current: {product.stock}
                  </option>
                ))}
              </select>
            </label>

            <div className="inventory-adjustment-toggle">
              <button
                type="button"
                className={adjustment === "add" ? "selected" : ""}
                onClick={() => setAdjustment("add")}
              >
                + Add stock
              </button>
              <button
                type="button"
                className={adjustment === "remove" ? "selected" : ""}
                onClick={() => setAdjustment("remove")}
              >
                − Remove stock
              </button>
            </div>

            <label>
              Quantity
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </label>

            <label>
              Reason for adjustment
              <select
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              >
                <option>Stock received</option>
                <option>Damaged goods</option>
                <option>Manual correction</option>
                <option>Returned goods</option>
                <option>Other adjustment</option>
              </select>
            </label>

            <button className="inventory-submit" type="submit">
              Save stock adjustment
            </button>

            {message && (
              <p className="inventory-message" role="status">{message}</p>
            )}
          </form>
        </section>

        <section className="inventory-panel inventory-alert-panel">
          <span className="inventory-eyebrow">ATTENTION REQUIRED</span>
          <h3>Stock alerts</h3>

          {products.filter((p) => p.stock <= LOW_STOCK_LIMIT).length === 0 ? (
            <p className="inventory-empty">All products are above the low-stock threshold.</p>
          ) : (
            <div className="inventory-alert-list">
              {products
                .filter((p) => p.stock <= LOW_STOCK_LIMIT)
                .map((product) => (
                  <div className="inventory-alert" key={product.id}>
                    <div>
                      <strong>{product.name}</strong>
                      <small>{product.category}</small>
                    </div>
                    <span className={product.stock === 0 ? "alert-zero" : "alert-low"}>
                      {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>

      <section className="inventory-panel inventory-table-panel">
        <div className="inventory-panel-heading inventory-table-heading">
          <div>
            <span className="inventory-eyebrow">PRODUCT STOCK</span>
            <h3>Inventory records</h3>
          </div>
          <span className="inventory-record-count">
            {filteredProducts.length} records
          </span>
        </div>

        <div className="inventory-filters">
          <input
            type="search"
            placeholder="Search products or categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
          >
            <option value="all">All stock</option>
            <option value="in-stock">In stock</option>
            <option value="low-stock">Low stock</option>
            <option value="out-of-stock">Out of stock</option>
          </select>
        </div>

        <div className="inventory-table-wrap">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td><strong>{product.name}</strong></td>
                  <td>{product.category}</td>
                  <td className="inventory-quantity">{product.stock}</td>
                  <td>
                    <span className={`inventory-status ${product.stock === 0 ? "zero" : product.stock <= LOW_STOCK_LIMIT ? "low" : "available"}`}>
                      {getStatus(product.stock)}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={4} className="inventory-no-results">
                    No matching inventory records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="inventory-panel inventory-history-panel">
        <div className="inventory-panel-heading">
          <div>
            <span className="inventory-eyebrow">AUDIT TRAIL</span>
            <h3>Recent stock movements</h3>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="inventory-empty">
            No stock adjustments recorded yet.
          </p>
        ) : (
          <div className="inventory-history-list">
            {history.slice(0, 10).map((movement) => (
              <article className="inventory-history-item" key={movement.id}>
                <div className={movement.change > 0 ? "history-indicator added" : "history-indicator removed"}>
                  {movement.change > 0 ? "+" : "−"}
                </div>
                <div className="inventory-history-details">
                  <strong>{movement.productName}</strong>
                  <small>{movement.reason}</small>
                  <small>
                    {new Date(movement.createdAt).toLocaleString()}
                  </small>
                </div>
                <div className="inventory-history-quantity">
                  <strong>{movement.change > 0 ? "+" : ""}{movement.change}</strong>
                  <small>{movement.previousStock} → {movement.newStock}</small>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
