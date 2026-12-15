
import { useEffect, useMemo, useState } from "react";
import "./ProductsPage.css";
import {
  getAdminCategories,
  getAdminProducts,
  saveAdminProducts,
  type AdminCategory,
  type AdminProduct,
} from "../data/adminStore";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  stock: "",
  status: "Draft" as "Active" | "Draft",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>(getAdminProducts);
  const [categories, setCategories] = useState<AdminCategory[]>(getAdminCategories);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    saveAdminProducts(products);
  }, [products]);

  useEffect(() => {
    function refreshCategories() {
      setCategories(getAdminCategories());
    }

    window.addEventListener("storage", refreshCategories);
    window.addEventListener("focus", refreshCategories);

    return () => {
      window.removeEventListener("storage", refreshCategories);
      window.removeEventListener("focus", refreshCategories);
    };
  }, []);

  const availableCategories = useMemo(
    () => categories.filter((category) => category.active),
    [categories]
  );

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function openAddForm() {
    const currentCategories = getAdminCategories();
    setCategories(currentCategories);

    const firstActive = currentCategories.find((category) => category.active);

    setForm({
      ...emptyForm,
      category: firstActive?.name ?? "",
    });
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditForm(product: AdminProduct) {
    setCategories(getAdminCategories());

    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      status: product.status,
    });

    setEditingId(product.id);
    setError("");
    setShowForm(true);
  }

  function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const price = Number(form.price);
    const stock = Number(form.stock);
    const currentCategories = getAdminCategories();

    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a valid price greater than zero.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    const selectedCategory = currentCategories.find(
      (category) => category.name === form.category && category.active
    );

    if (!selectedCategory) {
      setError("Please select an active category from Category Manager.");
      setCategories(currentCategories);
      return;
    }

    const product: AdminProduct = {
      id: editingId ?? `product-${Date.now()}`,
      name: form.name.trim(),
      category: selectedCategory.name,
      price,
      stock,
      status: form.status,
    };

    if (editingId) {
      setProducts((current) =>
        current.map((item) => item.id === editingId ? product : item)
      );
    } else {
      setProducts((current) => [product, ...current]);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  }

  function deleteProduct(id: string) {
    if (!window.confirm("Delete this product from this browser's demo catalogue?")) {
      return;
    }

    setProducts((current) => current.filter((product) => product.id !== id));
  }

  return (
    <section className="product-manager">
      <div className="pm-toolbar">
        <div className="pm-search-wrap">
          <span>⌕</span>
          <input
            aria-label="Search products"
            placeholder="Search products or categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button className="pm-primary-button" onClick={openAddForm}>
          + Add product
        </button>
      </div>

      <div className="pm-summary">
        <div>
          <strong>{products.length}</strong>
          <span>Total products</span>
        </div>
        <div>
          <strong>{products.filter((item) => item.status === "Active").length}</strong>
          <span>Active</span>
        </div>
        <div>
          <strong>{products.filter((item) => item.stock <= 5).length}</strong>
          <span>Low stock / out of stock</span>
        </div>
      </div>

      {showForm && (
        <form className="pm-form" onSubmit={saveProduct}>
          <div className="pm-form-heading">
            <div>
              <span className="admin-eyebrow">PRODUCT CATALOGUE</span>
              <h3>{editingId ? "Edit product" : "Add a new product"}</h3>
            </div>
            <button
              type="button"
              className="pm-close-button"
              onClick={() => setShowForm(false)}
              aria-label="Close product form"
            >
              ×
            </button>
          </div>

          <label>
            Product name
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Enter product name"
              required
            />
          </label>

          <div className="pm-form-grid">
            <label>
              Category
              <select
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                required
                disabled={availableCategories.length === 0}
              >
                {availableCategories.length === 0 && (
                  <option value="">No active categories available</option>
                )}
                {availableCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Selling price (₹)
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                placeholder="e.g. 1499"
                required
              />
            </label>

            <label>
              Stock quantity
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(event) => setForm({ ...form, stock: event.target.value })}
                placeholder="e.g. 20"
                required
              />
            </label>

            <label>
              Product status
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({
                    ...form,
                    status: event.target.value as "Active" | "Draft",
                  })
                }
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
              </select>
            </label>
          </div>

          {error && <p className="pm-error">{error}</p>}

          <div className="pm-form-actions">
            <button
              type="button"
              className="pm-secondary-button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pm-primary-button"
              disabled={availableCategories.length === 0}
            >
              {editingId ? "Save changes" : "Create product"}
            </button>
          </div>
        </form>
      )}

      <div className="pm-table-heading">
        <div>
          <span className="admin-eyebrow">YOUR INVENTORY</span>
          <h3>All products</h3>
        </div>
        <span>{filteredProducts.length} results</span>
      </div>

      <div className="pm-table-scroll">
        <table className="pm-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <strong>{product.name}</strong>
                  <small>{product.id}</small>
                </td>
                <td>{product.category}</td>
                <td>₹{product.price.toLocaleString("en-IN")}</td>
                <td>{product.stock}</td>
                <td>
                  <span className={`pm-status ${product.status.toLowerCase()}`}>
                    {product.status}
                  </span>
                </td>
                <td>
                  <div className="pm-actions">
                    <button onClick={() => openEditForm(product)}>Edit</button>
                    <button
                      className="pm-delete"
                      onClick={() => deleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={6} className="pm-empty">
                  No products found. Try another search or add a product.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="pm-disclaimer">
        Preview mode: product changes are stored only in this browser.
        They do not update the public storefront or a live database.
      </p>
    </section>
  );
}
