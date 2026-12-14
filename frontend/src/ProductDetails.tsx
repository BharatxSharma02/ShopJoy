import type { Product } from "./data/products";
import "./ProductDetails.css";

type ProductDetailsProps = {
  product: Product;
  onBack: () => void;
  onAddToBag: (id: number) => void;
};

function ProductDetails({
  product,
  onBack,
  onAddToBag,
}: ProductDetailsProps) {
  return (
    <main className="product-details-page">
      <button className="details-back" onClick={onBack}>
        ← Back to shopping
      </button>

      <div className="details-layout">
        <div className="details-image">
          <img src={product.image} alt={product.name} />
          <span className="product-tag">{product.tag}</span>
        </div>

        <div className="details-information">
          <span className="eyebrow">{product.category}</span>

          <h1>{product.name}</h1>

          <div className="details-price">
            <strong>₹{product.price.toLocaleString("en-IN")}</strong>
            <del>₹{product.oldPrice.toLocaleString("en-IN")}</del>
          </div>

          <p className="details-description">
            {product.description}
          </p>

          <p className="details-stock">
            <span className={product.inStock ? "stock-dot" : "stock-dot unavailable"} />
            {product.inStock ? "Available (demo inventory)" : "Currently unavailable"}
          </p>

          <button
            className="details-add-button"
            onClick={() => onAddToBag(product.id)}
            disabled={!product.inStock}
          >
            {product.inStock ? "Add to bag" : "Out of stock"}
            <span>→</span>
          </button>

          <div className="details-note">
            <p>✳ Thoughtfully discovered</p>
            <p>♡ A little more joy in every find</p>
          </div>

          <div className="details-disclaimer">
            Demonstration product information. Price, stock and availability
            must be verified before this product is offered for sale.
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
