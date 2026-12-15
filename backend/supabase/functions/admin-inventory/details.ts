
import { requireAdminPermission } from "../_shared/adminAuth.ts";
import {
  errorResponse,
  handleOptions,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import { readUuid } from "../_shared/validation.ts";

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
    const productId = readUuid(
      url.searchParams.get("product_id"),
      "product_id",
    );

    const supabase = createUserSupabaseClient(request);

    const { data: product, error: productError } = await supabase
      .from("products")
      .select(`
        id,
        name,
        sku,
        category_id,
        stock_quantity,
        low_stock_threshold,
        product_status,
        updated_at
      `)
      .eq("id", productId)
      .maybeSingle();

    if (productError) {
      console.error("Inventory product query failed:", productError.code);
      return errorResponse("Unable to load inventory details", 500);
    }

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    const { data: variants, error: variantsError } = await supabase
      .from("product_variants")
      .select(`
        id,
        variant_name,
        variant_value,
        sku,
        stock_quantity,
        is_active,
        updated_at
      `)
      .eq("product_id", productId)
      .order("created_at", { ascending: true });

    if (variantsError) {
      console.error("Inventory variants query failed:", variantsError.code);
      return errorResponse("Unable to load variant inventory", 500);
    }

    const hasVariants = (variants ?? []).length > 0;

    const variantStock = (variants ?? [])
      .filter((variant) => variant.is_active)
      .reduce((total, variant) => total + variant.stock_quantity, 0);

    const managedStock = hasVariants
      ? variantStock
      : product.stock_quantity;

    const threshold = product.low_stock_threshold ?? 5;

    const stockStatus =
      managedStock === 0
        ? "out-of-stock"
        : managedStock <= threshold
        ? "low-stock"
        : "in-stock";

    const { data: movements, error: movementsError } = await supabase
      .from("inventory_movements")
      .select(`
        id,
        variant_id,
        quantity_change,
        previous_quantity,
        new_quantity,
        reason,
        created_by,
        created_at
      `)
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .limit(10);

    if (movementsError) {
      console.error("Inventory movements query failed:", movementsError.code);
      return errorResponse("Unable to load movement history", 500);
    }

    return jsonResponse({
      success: true,
      product: {
        ...product,
        hasVariants,
        managedStock,
        stockStatus,
        variants: variants ?? [],
      },
      recentMovements: movements ?? [],
    });
  } catch (error) {
    console.error("Inventory details request failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
