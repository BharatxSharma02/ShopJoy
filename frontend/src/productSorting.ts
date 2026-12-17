
import type { Product } from "./data/products";
import type { ProductSortOption } from "./ProductSort";

export function sortProducts(
  products: Product[],
  sortOption: ProductSortOption
): Product[] {
  const sorted = [...products];

  switch (sortOption) {
    case "price-low":
      return sorted.sort((a, b) => a.price - b.price);

    case "price-high":
      return sorted.sort((a, b) => b.price - a.price);

    case "name-az":
      return sorted.sort((a, b) =>
        a.name.localeCompare(b.name)
      );

    case "featured":
    default:
      return sorted;
  }
}
