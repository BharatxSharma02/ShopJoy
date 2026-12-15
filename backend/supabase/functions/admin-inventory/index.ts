
import { requireAdminPermission } from "../_shared/adminAuth.ts";
import {
  errorResponse,
  handleOptions,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import {
  validatePagination,
} from "../_shared/validation.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return handleOptions(request);

  if (request.method !== "GET") {
    return methodNotAllowed(["GET"]);
  }

  try {
    const access = await requireAdminPermission(
      request,
      "inventory:read",
    );

    if (!access.authorized) {
      return errorResponse("Inventory permission denied", 403);
    }

    const url = new URL(request.url);

    const pagination = validatePagination(
      url.searchParams.get("page"),
      url.searchParams.get("limit"),
      50,
      100,
    );

    const search = (url.searchParams.get("search") ?? "").trim();
    const status = url.searchParams.get("status");

    const allowedStatuses = [
      "in-stock",
      "low-stock",
      "out-of-stock",
    ];

    if (status && !allowedStatuses.includes(status)) {
      return errorResponse("Invalid inventory status filter", 400);
    }

    if (search.length > 100) {
      return errorResponse("Search query is too long", 400);
    }

    const supabase = createUserSupabaseClient(request);

    let query = supabase
      .from("products")
      .select(`
        id,
        name,
        sku,
        category_id,
        stock_quantity,
        low_stock_threshold,
        product_status,
        updated_at,
        product_variants(
          id,
          stock_quantity,
          is_active
        )
      `, { count: "exact" })
      .neq("product_status", "archived");

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    const { data, error, count } = await query
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Inventory list query failed:", error.code);
      return errorResponse("Unable to load inventory", 500);
    }

    const products = (data ?? []).map((product) => {
      const variants = product.product_variants ?? [];
      const hasVariants = variants.length > 0;

      const activeVariants = variants.filter(
        (variant) => variant.is_active,
      );

      const managedStock = hasVariants
        ? activeVariants.reduce(
          (total, variant) => total + variant.stock_quantity,
          0,
        )
        : product.stock_quantity;

      const threshold = product.low_stock_threshold ?? 5;

      const stockStatus =
        managedStock === 0
          ? "out-of-stock"
          : managedStock <= threshold
          ? "low-stock"
          : "in-stock";

      return {
        id: product.id,
        name: product.name,
        sku: product.sku,
        categoryId: product.category_id,
        productStatus: product.product_status,
        hasVariants,
        managedStock,
        stockStatus,
        lowStockThreshold: threshold,
        variantCount: variants.length,
        activeVariantCount: activeVariants.length,
        updatedAt: product.updated_at,
      };
    });

    const filteredProducts = status
      ? products.filter((product) => product.stockStatus === status)
      : products;

    const from = (pagination.page - 1) * pagination.limit;
    const paginatedProducts = filteredProducts.slice(
      from,
      from + pagination.limit,
    );

    return jsonResponse({
      success: true,
      products: paginatedProducts,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: filteredProducts.length,
        totalPages: Math.ceil(
          filteredProducts.length / pagination.limit,
        ),
      },
      databaseCount: count ?? 0,
    });
  } catch (error) {
    console.error("Inventory list request failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
