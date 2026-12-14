
import type {
  CatalogueProduct,
  StockStatus,
} from "./catalogueTypes";

/**
 * Converts product names into URL-friendly slugs.
 * Example: "Premium Smart Watch" -> "premium-smart-watch"
 */
export function createSlug(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Calculates the discount percentage.
 */
export function calculateDiscountPercentage(
  price: number,
  compareAtPrice?: number
): number {
  if (
    !Number.isFinite(price) ||
    !Number.isFinite(compareAtPrice) ||
    !compareAtPrice ||
    compareAtPrice <= price ||
    price < 0
  ) {
    return 0;
  }

  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

/**
 * Derives stock status from the available quantity.
 */
export function deriveStockStatus(
  stockQuantity: number,
  lowStockThreshold = 5
): StockStatus {
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
    throw new Error("Stock quantity must be a non-negative whole number.");
  }

  if (stockQuantity === 0) {
    return "out-of-stock";
  }

  if (stockQuantity <= lowStockThreshold) {
    return "low-stock";
  }

  return "in-stock";
}

/**
 * Public storefront product type.
 * Internal cost price and SKU are excluded.
 */
export type PublicCatalogueProduct = Omit<
  CatalogueProduct,
  "costPrice" | "sku"
>;

/**
 * Removes internal-only fields before public display.
 */
export function toPublicCatalogueProduct(
  product: CatalogueProduct
): PublicCatalogueProduct {
  const {
    costPrice: _costPrice,
    sku: _sku,
    ...publicProduct
  } = product;

  return publicProduct;
}
