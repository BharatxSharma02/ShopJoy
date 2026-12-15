
import { useEffect, useMemo, useState } from "react";
import "./CategoriesPage.css";
import {
  createAdminSlug,
  getAdminCategories,
  getAdminProducts,
  saveAdminCategories,
  saveAdminProducts,
  type AdminCategory,
} from "../data/adminStore";

function createId() {
  return `category-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>(getAdminCategories);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    saveAdminCategories(categories);
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) =>
      `${category.name} ${category.description}`.toLowerCase().includes(query)
    );
  }, [categories, search]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setError("");
  }

  function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanDescription = description.trim();

    if (!cleanName) {
      setError("Category name is required.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.id !== editingId &&
        category.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (duplicate) {
      setError("A category with this name already exists.");
      return;
    }

    const updatedCategory: AdminCategory = {
      id: editingId ?? createId(),
      name: cleanName,
      description: cleanDescription,
      slug: createAdminSlug(cleanName),
      active: editingId
        ? categories.find((category) => category.id === editingId)?.active ?? true
        : true,
    };

    if (editingId) {
      const previousCategory = categories.find(
        (category) => category.id === editingId
      );

      if (previousCategory && previousCategory.name !== cleanName) {
        const products = getAdminProducts();

        const updatedProducts = products.map((product) =>
          product.category === previousCategory.name
            ? { ...product, category: cleanName }
            : product
        );

        saveAdminProducts(updatedProducts);
      }

      setCategories((current) =>
        current.map((category) =>
          category.id === editingId ? updatedCategory : category
        )
      );
    } else {
      setCategories((current) => [...current, updatedCategory]);
    }

    resetForm();
  }

  function editCategory(category: AdminCategory) {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteCategory(category: AdminCategory) {
    const products = getAdminProducts();

    const linkedProducts = products.filter(
      (product) => product.category === category.name
    );

    if (linkedProducts.length > 0) {
      window.alert(
        `This category cannot be deleted because ${linkedProducts.length} product(s) are using it. Reassign those products first.`
      );
      return;
    }

    if (!window.confirm(`Delete "${category.name}" permanently from this browser preview?`)) {
      return;
    }

    setCategories((current) =>
      current.filter((item) => item.id !== category.id)
    );

    if (editingId === category.id) {
      resetForm();
    }
  }

  function toggleCategory(id: string) {
    setCategories((current) =>
      current.map((category) =>
        category.id === id
          ? { ...category, active: !category.active }
          : category
      )
    );
  }

  const activeCount = categories.filter((category) => category.active).length;

  return (
    <main className="category-manager">
      <header className="category-topbar">
        <a className="category-brand" href="/admin.html">
          SHOP<span>JOY</span>
          <small>ADMIN STUDIO</small>
        </a>
        <a className="category-back" href="/admin.html">
          ← Back to dashboard
        </a>
      </header>

      <section className="category-heading">
        <div>
          <p className="category-eyebrow">STORE ORGANIZATION</p>
          <h1>
            Category <span>Management</span>
          </h1>
          <p className="category-subtitle">
            Organize your collections and make product discovery effortless.
          </p>
        </div>
        <div className="category-heading-mark">SJ.</div>
      </section>

      <section className="category-stats">
        <article>
          <span>Total categories</span>
          <strong>{categories.length}</strong>
        </article>
        <article>
          <span>Active categories</span>
          <strong>{activeCount}</strong>
        </article>
        <article>
          <span>Inactive categories</span>
          <strong>{categories.length - activeCount}</strong>
        </article>
      </section>

      <section className="category-layout">
        <form className="category-form" onSubmit={saveCategory}>
          <div className="category-form-heading">
            <p className="category-eyebrow">CATEGORY DETAILS</p>
            <h2>{editingId ? "Edit category" : "Create a category"}</h2>
          </div>

          <label htmlFor="category-name">Category name</label>
          <input
            id="category-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Premium Footwear"
            maxLength={60}
            required
          />

          <label htmlFor="category-description">Description</label>
          <textarea
            id="category-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What will customers find in this category?"
            rows={4}
            maxLength={180}
          />

          <div className="category-slug-preview">
            <span>URL preview</span>
            <code>/category/{createAdminSlug(name || "your-category")}</code>
          </div>

          {error && <p className="category-error">{error}</p>}

          <div className="category-form-actions">
            <button className="category-save" type="submit">
              {editingId ? "Save changes" : "Create category"}
            </button>

            {editingId && (
              <button
                className="category-cancel"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <section className="category-list-panel">
          <div className="category-list-heading">
            <div>
              <p className="category-eyebrow">YOUR COLLECTIONS</p>
              <h2>All categories</h2>
            </div>
            <span className="category-count">
              {filteredCategories.length} shown
            </span>
          </div>

          <input
            className="category-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories..."
            aria-label="Search categories"
          />

          <div className="category-table">
            <div className="category-table-head">
              <span>Category</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

            {filteredCategories.map((category) => {
              const linkedCount = getAdminProducts().filter(
                (product) => product.category === category.name
              ).length;

              return (
                <article className="category-row" key={category.id}>
                  <div className="category-info">
                    <strong>{category.name}</strong>
                    <span>
                      {category.description || "No description added"}
                    </span>
                    {linkedCount > 0 && (
                      <small>{linkedCount} linked product(s)</small>
                    )}
                  </div>

                  <div>
                    <button
                      type="button"
                      className={`category-status ${
                        category.active ? "is-active" : "is-inactive"
                      }`}
                      onClick={() => toggleCategory(category.id)}
                    >
                      {category.active ? "Active" : "Inactive"}
                    </button>
                  </div>

                  <div className="category-actions">
                    <button
                      type="button"
                      onClick={() => editCategory(category)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="category-delete"
                      onClick={() => deleteCategory(category)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}

            {filteredCategories.length === 0 && (
              <div className="category-empty">
                <strong>No categories found</strong>
                <span>Try another search or create a new category.</span>
              </div>
            )}
          </div>
        </section>
      </section>

      <footer className="category-footer">
        SHOPJOY ADMIN STUDIO · CATEGORY MANAGER · LOCAL PREVIEW
      </footer>
    </main>
  );
}
