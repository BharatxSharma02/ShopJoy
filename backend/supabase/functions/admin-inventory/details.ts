
import {
  errorResponse,
  handleOptions,
  internalServerError,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";

import { requireAdminPermission } from "../_shared/adminAuth.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import { readUuid } from "../_shared/validation.ts";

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
  const productId = readUuid(
    url.searchParams.get("product_id"),
    "Product ID",
  );

  if (!productId.success) {
    return errorResponse(
      request,
      "INVALID_PRODUCT_ID",
      productId.errors.join(" "),
      400,
    );
  }

  try {
    const supabase = createUserSupabaseClient(request);

    const { data: product, error: productError } = await supabase
      .from("products")
      .select(
        "id, name, sku, category_id, stock_quantity, status, updated_at",
      )
      .eq("id", productId.data)
      .maybeSingle();

    if (productError) {
      return internalServerError(request);
    }

    if (!product) {
      return errorResponse(
        request,
        "PRODUCT_NOT_FOUND",
        "The requested product was not found.",
        404,
      );
    }

    const { data: movements, error: movementError } = await supabase
      .from("inventory_movements")
      .select(
        "id, change, previous_stock, new_stock, reason, created_by, created_at",
      )
      .eq("product_id", product.id)
      .order("created_at", { ascending: false })
      .limit(10);

    if (movementError) {
      return internalServerError(request);
    }

    const stock = product.stock_quantity;

    return jsonResponse(
      request,
      {
        inventory: {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          categoryId: product.category_id,
          stockQuantity: stock,
          stockStatus:
            stock === 0
              ? "out-of-stock"
              : stock <= 5
                ? "low-stock"
                : "in-stock",
          productStatus: product.status,
          updatedAt: product.updated_at,
        },
        recentMovements: (movements ?? []).map((movement) => ({
          id: movement.id,
          change: movement.change,
          previousStock: movement.previous_stock,
          newStock: movement.new_stock,
          reason: movement.reason,
          createdBy: movement.created_by,
          createdAt: movement.created_at,
        })),
      },
      "Inventory details retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
