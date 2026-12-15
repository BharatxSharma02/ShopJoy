
export type AdminCategory = {
  id: string;
  name: string;
  description: string;
  slug: string;
  active: boolean;
};

export type AdminProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: "Active" | "Draft";
};

export const CATEGORY_STORAGE_KEY = "shopjoy-admin-categories";
export const PRODUCT_STORAGE_KEY = "shopjoy-admin-products";
export const INVENTORY_HISTORY_KEY = "shopjoy-inventory-history";

export type InventoryMovement = {
  id: string;
  productId: string;
  productName: string;
  change: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: string;
};

export const DEFAULT_CATEGORIES: AdminCategory[] = [
  { id: "fashion", name: "Fashion", description: "Clothing and everyday style", slug: "fashion", active: true },
  { id: "electronics", name: "Electronics", description: "Technology and gadgets", slug: "electronics", active: true },
  { id: "home-living", name: "Home & Living", description: "Products for better living", slug: "home-living", active: true },
  { id: "accessories", name: "Accessories", description: "Finishing touches and essentials", slug: "accessories", active: true },
  { id: "beauty", name: "Beauty & Personal Care", description: "Beauty and personal care essentials", slug: "beauty-personal-care", active: true },
  { id: "sports", name: "Sports & Fitness", description: "Active lifestyle products", slug: "sports-fitness", active: true },
  { id: "toys", name: "Toys & Games", description: "Play, learning and entertainment", slug: "toys-games", active: true },
  { id: "books", name: "Books & Stationery", description: "Reading and stationery essentials", slug: "books-stationery", active: true },
];

export const DEFAULT_PRODUCTS: AdminProduct[] = [
  { id: "demo-1", name: "Aura Minimal Watch", category: "Accessories", price: 2499, stock: 12, status: "Active" },
  { id: "demo-2", name: "Everyday Carry Backpack", category: "Fashion", price: 1899, stock: 8, status: "Active" },
  { id: "demo-3", name: "Studio Wireless Headphones", category: "Electronics", price: 3299, stock: 0, status: "Draft" },
  { id: "demo-4", name: "Modern Ceramic Vase", category: "Home & Living", price: 999, stock: 5, status: "Active" },
];

export function createAdminSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function readArray(key: string): unknown[] | null {
  if (typeof window === "undefined") return null;

  try {
    const saved = window.localStorage.getItem(key);
    if (!saved) return null;

    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeArray(key: string, value: unknown[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error(`Unable to save ShopJoy data: ${key}`);
  }
}

export function getAdminCategories(): AdminCategory[] {
  const saved = readArray(CATEGORY_STORAGE_KEY);
  if (!saved) return DEFAULT_CATEGORIES;

  return saved
    .filter((item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null
    )
    .map((item, index) => {
      const name =
        typeof item.name === "string" ? item.name : "Unnamed category";

      return {
        id: typeof item.id === "string" ? item.id : `category-${index}`,
        name,
        description:
          typeof item.description === "string" ? item.description : "",
        slug:
          typeof item.slug === "string" ? item.slug : createAdminSlug(name),
        active: typeof item.active === "boolean" ? item.active : true,
      };
    });
}

export function saveAdminCategories(categories: AdminCategory[]): void {
  writeArray(CATEGORY_STORAGE_KEY, categories);
}

export function getAdminProducts(): AdminProduct[] {
  const saved = readArray(PRODUCT_STORAGE_KEY);
  if (!saved) return DEFAULT_PRODUCTS;

  return saved
    .filter((item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null
    )
    .filter(
      (item) =>
        typeof item.name === "string" &&
        typeof item.category === "string"
    )
    .map((item, index) => ({
      id: String(item.id ?? `product-${index}`),
      name: String(item.name),
      category: String(item.category),
      price: Number(item.price) || 0,
      stock: Math.max(0, Math.floor(Number(item.stock) || 0)),
      status: item.status === "Active" ? "Active" : "Draft",
    }));
}

export function saveAdminProducts(products: AdminProduct[]): void {
  writeArray(PRODUCT_STORAGE_KEY, products);
}

export function getInventoryHistory(): InventoryMovement[] {
  const saved = readArray(INVENTORY_HISTORY_KEY);
  if (!saved) return [];

  return saved.filter((item): item is InventoryMovement => {
    if (typeof item !== "object" || item === null) return false;

    const record = item as Record<string, unknown>;

    return (
      typeof record.id === "string" &&
      typeof record.productId === "string" &&
      typeof record.productName === "string" &&
      typeof record.change === "number" &&
      typeof record.previousStock === "number" &&
      typeof record.newStock === "number" &&
      typeof record.reason === "string" &&
      typeof record.createdAt === "string"
    );
  });
}

export function saveInventoryHistory(
  history: InventoryMovement[]
): void {
  writeArray(INVENTORY_HISTORY_KEY, history);
}
