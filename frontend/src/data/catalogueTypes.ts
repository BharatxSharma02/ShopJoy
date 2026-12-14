
/**
 * SHOPJOY — Scalable Product Catalogue Types
 * These types define the structure of products and categories.
 * They do not represent verified inventory or supplier stock.
 */

export type ProductStatus =
  | "draft"
  | "active"
  | "archived";

export type StockStatus =
  | "in-stock"
  | "low-stock"
  | "out-of-stock"
  | "preorder";

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  sku?: string;
  additionalPrice?: number;
  stockQuantity?: number;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface CatalogueProduct {
  id: number;
  slug: string;
  sku: string;

  name: string;
  shortDescription: string;
  description: string;

  category: string;
  subcategory?: string;
  brand?: string;
  tags: string[];

  price: number;
  compareAtPrice?: number;
  costPrice?: number;

  currency: "INR";

  images: ProductImage[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];

  stockQuantity: number;
  stockStatus: StockStatus;
  status: ProductStatus;

  isFeatured: boolean;
  isNewArrival: boolean;

  seoTitle?: string;
  seoDescription?: string;

  createdAt: string;
  updatedAt: string;
}

export interface CatalogueCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive: boolean;
  sortOrder: number;
}
