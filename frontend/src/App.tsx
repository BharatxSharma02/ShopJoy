
import { useEffect, useMemo, useState } from "react";
import { categories, products } from "./data/products";
import type { Product } from "./data/products";
import ProductDetails from "./ProductDetails";
import CartDrawer from "./CartDrawer";
import WishlistDrawer from "./WishlistDrawer";
import { usePersistentCart } from "./usePersistentCart";
import { usePersistentWishlist } from "./usePersistentWishlist";
import MuseumEntrance from "./MuseumEntrance";
import MuseumDiscovery from "./MuseumDiscovery";
import type { MuseumCategory } from "./MuseumDiscovery";
import CategoryJourney from "./CategoryJourney";
import ProductSort from "./ProductSort";
import type { ProductSortOption } from "./ProductSort";
import { sortProducts } from "./productSorting";

import "./theme.css";
import "./App.css";
import "./HeroShowcase.css";
import "./MuseumExperience.css";

function App() {
  const [activeCategory, setActiveCategory] = useState("All Finds");
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] =
    useState<ProductSortOption>("featured");
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string | null>(null);

  const [cart, setCart] = usePersistentCart();
  const [wishlist, setWishlist] = usePersistentWishlist();

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const visibleProducts = useMemo(() => {
    const filteredProducts = products.filter((product) => {
      const matchesCategory =
        activeCategory === "All Finds" ||
        product.category === activeCategory;

      const searchTerm = search.trim().toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm);

      return matchesCategory && matchesSearch;
    });

    return sortProducts(filteredProducts, sortOption);
  }, [activeCategory, search, sortOption]);

  useEffect(() => {
    if (selectedCategoryId) {
      document.querySelector(".category-journey")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedCategoryId]);

  const addToCart = (id: number) => {
    const product = products.find((item) => item.id === id);

    if (product?.inStock) {
      setCart((current) => [...current, id]);
    }
  };

  const removeOneFromCart = (id: number) => {
    setCart((current) => {
      const index = current.indexOf(id);
      if (index === -1) return current;

      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const removeAllFromCart = (id: number) => {
    setCart((current) => current.filter((item) => item !== id));
  };

  const toggleWishlist = (id: number) => {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const removeFromWishlist = (id: number) => {
    setWishlist((current) => current.filter((item) => item !== id));
  };

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeProduct = () => {
    setSelectedProduct(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exploreMuseumCategory = (category: MuseumCategory) => {
    setActiveCategory("All Finds");
    setSearch("");
    setSelectedCategoryId(category.id);
  };

  const closeCategoryJourney = () => {
    setSelectedCategoryId(null);

    document.getElementById("museum-discovery")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="shopjoy">
      <div className="announcement">
        <span>THE JOY OF DISCOVERY</span>
        <p>Little things. Big happiness. Discover something wonderful.</p>
        <span className="announcement-right">✦ SHOP THE JOY</span>
      </div>

      <header className="site-header">
        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <button className="brand brand-button" onClick={closeProduct}>
          shop<span>joy</span><i>.</i>
        </button>

        <nav className={menuOpen ? "main-nav nav-open" : "main-nav"}>
          <a href="#discover" onClick={() => setMenuOpen(false)}>
            Discover
          </a>
          <a href="#museum-discovery" onClick={() => setMenuOpen(false)}>
            Collections
          </a>
          <a href="#popular" onClick={() => setMenuOpen(false)}>
            Best Sellers
          </a>
          <a href="#story" onClick={() => setMenuOpen(false)}>
            Our Story
          </a>
        </nav>

        <div className="header-actions">
          <label className="header-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search for joy..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search products"
            />
          </label>

          <button
            className="icon-button"
            aria-label="Open wishlist"
            onClick={() => setWishlistOpen(true)}
          >
            ♡
            {wishlist.length > 0 && <span>{wishlist.length}</span>}
          </button>

          <button
            className="cart-button"
            aria-label="Open shopping bag"
            onClick={() => setCartOpen(true)}
          >
            Bag <span>{cart.length}</span>
          </button>
        </div>
      </header>

      {selectedProduct ? (
        <ProductDetails
          product={selectedProduct}
          onBack={closeProduct}
          onAddToBag={addToCart}
        />
      ) : (
        <main>
          <div id="discover">
            <MuseumEntrance
              onExplore={() => {
                document
                  .getElementById("museum-discovery")
                  ?.scrollIntoView({
                    behavior: "smooth",
                  });
              }}
            />
          </div>

          <section className="trust-strip">
            <div><span>✦</span> Curated discoveries</div>
            <div><span>◇</span> Thoughtful choices</div>
            <div><span>♡</span> Made for everyday joy</div>
            <div><span>↗</span> New finds, always</div>
          </section>

          <MuseumDiscovery onSelectCategory={exploreMuseumCategory} />

          {selectedCategoryId && (
            <CategoryJourney
              categoryId={selectedCategoryId}
              onClose={closeCategoryJourney}
            />
          )}

          <section className="category-section" id="categories">
            <div className="section-heading">
              <div>
                <span className="eyebrow">QUICK PRODUCT FILTERS</span>
                <h2>Browse your <em>finds.</em></h2>
              </div>
              <p>Different interests. One happy place.</p>
            </div>

            <div className="category-list">
              {categories.map((category) => (
                <button
                  key={category.name}
                  className={
                    activeCategory === category.name
                      ? "category-chip active"
                      : "category-chip"
                  }
                  onClick={() => setActiveCategory(category.name)}
                >
                  <span>{category.icon}</span>
                  {category.name}
                  <span className="chip-arrow">↗</span>
                </button>
              ))}
            </div>
          </section>

          <section className="products-section" id="popular">
            <div className="section-heading product-heading">
              <div>
                <span className="eyebrow">THE SHOPJOY SELECTION</span>
                <h2>Today's little <em>obsessions.</em></h2>
              </div>

              <span className="product-count">
                {visibleProducts.length.toString().padStart(2, "0")} FINDS
              </span>
            </div>

            <ProductSort
              value={sortOption}
              onChange={setSortOption}
            />

            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div
                    className="product-image product-open"
                    onClick={() => openProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openProduct(product);
                      }
                    }}
                    aria-label={`View ${product.name}`}
                  >
                    <img src={product.image} alt={product.name} />
                    <span className="product-tag">{product.tag}</span>

                    <button
                      className="wishlist-button"
                      aria-label={
                        wishlist.includes(product.id)
                          ? `Remove ${product.name} from wishlist`
                          : `Save ${product.name} to wishlist`
                      }
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                    >
                      {wishlist.includes(product.id) ? "♥" : "♡"}
                    </button>

                    <button
                      className="quick-add"
                      onClick={(event) => {
                        event.stopPropagation();
                        addToCart(product.id);
                      }}
                      disabled={!product.inStock}
                    >
                      {product.inStock ? "Add to bag" : "Out of stock"}
                      <span>+</span>
                    </button>
                  </div>

                  <div
                    className="product-info product-open"
                    onClick={() => openProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") openProduct(product);
                    }}
                  >
                    <span className="product-category">
                      {product.category}
                    </span>
                    <h3>{product.name}</h3>
                    <div className="product-price">
                      <strong>
                        ₹{product.price.toLocaleString("en-IN")}
                      </strong>
                      <del>
                        ₹{product.oldPrice.toLocaleString("en-IN")}
                      </del>
                    </div>
                    <span className="view-product-link">
                      View details ↗
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {visibleProducts.length === 0 && (
              <div className="empty-results">
                <span>✦</span>
                <h3>No finds just yet.</h3>
                <p>
                  We're preparing genuine discoveries for this collection.
                  Try another search or explore all categories.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All Finds");
                    setSortOption("featured");
                  }}
                >
                  Show all finds
                </button>
              </div>
            )}

            <div className="collection-footer">
              <span>GOOD FINDS ARE JUST THE BEGINNING.</span>
              <span>MORE TO DISCOVER SOON ↗</span>
            </div>
          </section>

          <section className="story-section" id="story">
            <div className="story-mark">✦</div>
            <span className="eyebrow">THE SHOPJOY PHILOSOPHY</span>
            <h2>
              It's not just shopping.
              <br />
              It's the <em>joy of finding.</em>
            </h2>
            <p>
              We believe the best things aren't always the biggest things.
              Sometimes, happiness is a thoughtful little discovery you
              didn't know you needed.
            </p>
            <a href="#discover" className="text-link">
              A little more joy <span>↗</span>
            </a>
          </section>
        </main>
      )}

      <footer className="site-footer">
        <button
          className="brand footer-brand brand-button"
          onClick={closeProduct}
        >
          shop<span>joy</span><i>.</i>
        </button>
        <p>Discover More. Love Every Find.</p>
        <span>© 2026 SHOPJOY. MADE FOR THE JOY OF DISCOVERY.</span>
      </footer>

      <a
        className="whatsapp-float"
        href="#"
        aria-label="WhatsApp contact number to be configured"
        title="WhatsApp contact will be added before launch"
      >
        ☎
      </a>

      {cartOpen && (
        <CartDrawer
          products={products}
          cartIds={cart}
          onClose={() => setCartOpen(false)}
          onAdd={addToCart}
          onRemoveOne={removeOneFromCart}
          onRemoveAll={removeAllFromCart}
        />
      )}

      {wishlistOpen && (
        <WishlistDrawer
          products={products}
          wishlistIds={wishlist}
          onClose={() => setWishlistOpen(false)}
          onRemove={removeFromWishlist}
          onAddToBag={addToCart}
        />
      )}
    </div>
  );
}

export default App;
