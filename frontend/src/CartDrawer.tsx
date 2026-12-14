
import type { Product } from "./data/products";
import "./CartDrawer.css";

type CartDrawerProps = {
  products: Product[];
  cartIds: number[];
  onClose: () => void;
  onAdd: (id: number) => void;
  onRemoveOne: (id: number) => void;
  onRemoveAll: (id: number) => void;
};

function CartDrawer({
  products,
  cartIds,
  onClose,
  onAdd,
  onRemoveOne,
  onRemoveAll,
}: CartDrawerProps) {
  const cartItems = products
    .filter((product) => cartIds.includes(product.id))
    .map((product) => ({
      product,
      quantity: cartIds.filter((id) => id === product.id).length,
    }));

  const subtotal = cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside
        className="cart-drawer"
        onClick={(event) => event.stopPropagation()}
        aria-label="Shopping bag"
      >
        <div className="cart-header">
          <div>
            <span className="eyebrow">YOUR LITTLE DISCOVERIES</span>
            <h2>Your bag <span>({cartIds.length})</span></h2>
          </div>
          <button className="cart-close" onClick={onClose} aria-label="Close bag">
            ×
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <span>♡</span>
            <h3>Your bag is waiting for joy.</h3>
            <p>Discover something wonderful and add it here.</p>
            <button onClick={onClose}>Continue exploring</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map(({ product, quantity }) => (
                <article className="cart-item" key={product.id}>
                  <img src={product.image} alt={product.name} />

                  <div className="cart-item-info">
                    <span>{product.category}</span>
                    <h3>{product.name}</h3>
                    <strong>₹{product.price.toLocaleString("en-IN")}</strong>

                    <div className="cart-quantity">
                      <button
                        onClick={() => onRemoveOne(product.id)}
                        aria-label={`Decrease ${product.name} quantity`}
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        onClick={() => onAdd(product.id)}
                        aria-label={`Increase ${product.name} quantity`}
                        disabled={!product.inStock}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    className="cart-remove"
                    onClick={() => onRemoveAll(product.id)}
                    aria-label={`Remove ${product.name}`}
                    title="Remove product"
                  >
                    ×
                  </button>
                </article>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-subtotal">
                <span>Subtotal</span>
                <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
              </div>
              <p>Shipping and final charges will be calculated before checkout.</p>
              <button className="cart-checkout" disabled>
                Checkout — Coming soon
              </button>
              <button className="cart-continue" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
