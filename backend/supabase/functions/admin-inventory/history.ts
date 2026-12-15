
import { requireAdminPermission } from "../_shared/adminAuth.ts";
import {
  errorResponse,
  handleOptions,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import {
  readUuid,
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

    const productIdParam = url.searchParams.get("product_id");
    const variantIdParam = url.searchParams.get("variant_id");

    const productId = productIdParam
      ? readUuid(productIdParam, "product_id")
      : null;

    const variantId = variantIdParam
      ? readUuid(variantIdParam, "variant_id")
      : null;

    const supabase = createUserSupabaseClient(request);

    let query = supabase
      .from("inventory_movements")
      .select(
        `
          id,
          product_id,
          variant_id,
          quantity_change,
          previous_quantity,
          new_quantity,
          reason,
          reference_id,
          created_by,
          created_at,
          products!inner(name, sku),
          product_variants(variant_name, variant_value, sku)
        `,
        { count: "exact" },
      );

    if (productId) {
      query = query.eq("product_id", productId);
    }

    if (variantId) {
      query = query.eq("variant_id", variantId);
    }

    const from = (pagination.page - 1) * pagination.limit;
    const to = from + pagination.limit - 1;

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Inventory history query failed:", error.code);
      return errorResponse("Unable to load inventory history", 500);
    }

    return jsonResponse({
      success: true,
      movements: data ?? [],
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / pagination.limit),
      },
    });
  } catch (error) {
    console.error("Inventory history request failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
