
import type {
  CatalogueProduct,
  ProductImage,
} from "./catalogueTypes";

export interface CatalogueValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateProduct(
  product: CatalogueProduct,
  existingProducts: CatalogueProduct[] = []
): CatalogueValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!product.name.trim()) {
    errors.push("Product name is required.");
  }

  if (!product.slug.trim()) {
    errors.push("Product slug is required.");
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) {
    errors.push("Slug must contain lowercase letters, numbers and hyphens only.");
  }

  if (!product.sku.trim()) {
    errors.push("SKU is required.");
  }

  if (!product.category.trim()) {
    errors.push("Product category is required.");
  }

  if (!Number.isFinite(product.price) || product.price <= 0) {
    errors.push("Product price must be greater than zero.");
  }

  if (
    product.compareAtPrice !== undefined &&
    product.compareAtPrice < product.price
  ) {
    errors.push("Compare-at price cannot be lower than selling price.");
  }

  if (!Number.isInteger(product.stockQuantity) || product.stockQuantity < 0) {
    errors.push("Stock quantity must be a non-negative whole number.");
  }

  if (!product.description.trim()) {
    warnings.push("A detailed product description is recommended.");
  }

  if (product.images.length === 0) {
    warnings.push("At least one product image is recommended.");
  }

  const primaryImages = product.images.filter(
    (image: ProductImage) => image.isPrimary
  );

  if (product.images.length > 0 && primaryImages.length !== 1) {
    errors.push("Exactly one primary product image is required.");
  }

  const duplicateSku = existingProducts.some(
    (item) =>
      item.id !== product.id &&
      item.sku.toLowerCase() === product.sku.toLowerCase()
  );

  if (duplicateSku) {
    errors.push("This SKU already exists.");
  }

  const duplicateSlug = existingProducts.some(
    (item) =>
      item.id !== product.id &&
      item.slug.toLowerCase() === product.slug.toLowerCase()
  );

  if (duplicateSlug) {
    errors.push("This product slug already exists.");
  }

  if (product.status === "active" && product.stockQuantity === 0) {
    warnings.push("Active product has zero stock. Review availability.");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
