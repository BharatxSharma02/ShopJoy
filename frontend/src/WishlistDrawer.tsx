
import type { Product } from "./data/products";
import "./WishlistDrawer.css";

type WishlistDrawerProps = {
  products: Product[];
  wishlistIds: number[];
  onClose: () => void;
  onRemove: (productId: number) => void;
  onAddToBag: (productId: number) => void;
};

export default function WishlistDrawer({
  products,
  wishlistIds,
  onClose,
  onRemove,
  onAddToBag,
}: WishlistDrawerProps) {
  const savedProducts = products.filter((product) =>
    wishlistIds.includes(product.id)
  );

  return (
    <div className="wishlist-overlay" onClick={onClose}>
      <aside
        className="wishlist-drawer"
        onClick={(event) => event.stopPropagation()}
        aria-label="Your wishlist"
      >
        <div className="wishlist-header">
          <div>
            <span className="wishlist-eyebrow">YOUR COLLECTION</span>
            <h2>
              Wishlist <span>({savedProducts.length})</span>
            </h2>
          </div>

          <button
            className="wishlist-close"
            onClick={onClose}
            aria-label="Close wishlist"
          >
            ×
          </button>
        </div>

        {savedProducts.length === 0 ? (
          <div className="wishlist-empty">
            <span>♡</span>
            <h3>Your wishlist is waiting</h3>
            <p>Save the finds you love and come back to them anytime.</p>
            <button onClick={onClose}>Continue Exploring</button>
          </div>
        ) : (
          <div className="wishlist-items">
            {savedProducts.map((product) => (
              <article className="wishlist-item" key={product.id}>
                <img src={product.image} alt={product.name} />

                <div className="wishlist-item-info">
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                  <strong>₹{product.price.toLocaleString("en-IN")}</strong>

                  <button
                    className="wishlist-add-button"
                    onClick={() => onAddToBag(product.id)}
                    disabled={!product.inStock}
                  >
                    {product.inStock ? "Add to Bag" : "Currently Unavailable"}
                  </button>
                </div>

                <button
                  className="wishlist-remove"
                  onClick={() => onRemove(product.id)}
                  aria-label={`Remove ${product.name} from wishlist`}
                >
                  ×
                </button>
              </article>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
