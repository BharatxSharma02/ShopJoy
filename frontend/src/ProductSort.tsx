
import "./ProductSort.css";

export type ProductSortOption =
  | "featured"
  | "price-low"
  | "price-high"
  | "name-az";

type ProductSortProps = {
  value: ProductSortOption;
  onChange: (value: ProductSortOption) => void;
};

export default function ProductSort({
  value,
  onChange,
}: ProductSortProps) {
  return (
    <div className="product-sort">
      <label htmlFor="shopjoy-product-sort">
        SORT COLLECTION
      </label>

      <select
        id="shopjoy-product-sort"
        value={value}
        onChange={(event) =>
          onChange(event.target.value as ProductSortOption)
        }
      >
        <option value="featured">Featured</option>
        <option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option>
        <option value="name-az">Name: A to Z</option>
      </select>
    </div>
  );
}
