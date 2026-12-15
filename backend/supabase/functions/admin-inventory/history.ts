
import {
  errorResponse,
  handleOptions,
  internalServerError,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";

import { requireAdminPermission } from "../_shared/adminAuth.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import {
  readUuid,
  validatePagination,
} from "../_shared/validation.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return handleOptions(request);
  }

  if (request.method !== "GET") {
    return methodNotAllowed(request, ["GET", "OPTIONS"]);
  }

  const authorization = await requireAdminPermission(
    request,
    "inventory:read",
  );

  if (!authorization.success) {
    return errorResponse(
      request,
      authorization.code,
      authorization.message,
      authorization.status,
    );
  }

  const url = new URL(request.url);

  const pagination = validatePagination(
    url.searchParams.get("page"),
    url.searchParams.get("limit"),
    50,
    100,
  );

  if (!pagination.success) {
    return errorResponse(
      request,
      "INVALID_PAGINATION",
      pagination.errors.join(" "),
      400,
    );
  }

  const productIdParam = url.searchParams.get("product_id");
  let productId: string | null = null;

  if (productIdParam) {
    const result = readUuid(productIdParam, "Product ID");

    if (!result.success) {
      return errorResponse(
        request,
        "INVALID_PRODUCT_ID",
        result.errors.join(" "),
        400,
      );
    }

    productId = result.data;
  }

  try {
    const supabase = createUserSupabaseClient(request);

    let query = supabase
      .from("inventory_movements")
      .select(
        "id, product_id, change, previous_stock, new_stock, reason, created_by, created_at",
        { count: "exact" },
      );

    if (productId) {
      query = query.eq("product_id", productId);
    }

    const from =
      (pagination.data.page - 1) * pagination.data.limit;

    const to = from + pagination.data.limit - 1;

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      return internalServerError(request);
    }

    const movements = (data ?? []).map((movement) => ({
      id: movement.id,
      productId: movement.product_id,
      change: movement.change,
      previousStock: movement.previous_stock,
      newStock: movement.new_stock,
      reason: movement.reason,
      createdBy: movement.created_by,
      createdAt: movement.created_at,
    }));

    return jsonResponse(
      request,
      {
        movements,
        pagination: {
          page: pagination.data.page,
          limit: pagination.data.limit,
          total: count ?? 0,
          totalPages: Math.ceil(
            (count ?? 0) / pagination.data.limit,
          ),
        },
      },
      "Inventory movement history retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
