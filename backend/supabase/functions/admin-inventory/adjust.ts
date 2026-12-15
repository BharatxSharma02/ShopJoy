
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
  readJsonBody,
  readRequiredString,
  readUuid,
} from "../_shared/validation.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return handleOptions(request);
  }

  if (request.method !== "POST") {
    return methodNotAllowed(request, ["POST", "OPTIONS"]);
  }

  const authorization = await requireAdminPermission(
    request,
    "inventory:write",
  );

  if (!authorization.success) {
    return errorResponse(
      request,
      authorization.code,
      authorization.message,
      authorization.status,
    );
  }

  const body = await readJsonBody(request);

  if (!body.success) {
    return errorResponse(
      request,
      "INVALID_REQUEST_BODY",
      body.errors.join(" "),
      400,
    );
  }

  const input = body.data;

  const productId = readUuid(input.product_id, "Product ID");
  const reason = readRequiredString(input.reason, "Adjustment reason", 500);

  if (!productId.success || !reason.success) {
    return errorResponse(
      request,
      "INVALID_ADJUSTMENT",
      [
        ...(!productId.success ? productId.errors : []),
        ...(!reason.success ? reason.errors : []),
      ].join(" "),
      400,
    );
  }

  if (
    typeof input.change !== "number" ||
    !Number.isSafeInteger(input.change) ||
    input.change === 0
  ) {
    return errorResponse(
      request,
      "INVALID_STOCK_CHANGE",
      "Stock change must be a non-zero whole number.",
      400,
    );
  }

  try {
    const supabase = createUserSupabaseClient(request);

    const { data, error } = await supabase.rpc(
      "adjust_product_inventory",
      {
        p_product_id: productId.data,
        p_change: input.change,
        p_reason: reason.data,
      },
    );

    if (error) {
      if (error.message.includes("Insufficient stock")) {
        return errorResponse(
          request,
          "INSUFFICIENT_STOCK",
          "This adjustment would make stock negative.",
          409,
        );
      }

      if (
        error.message.includes("permission denied") ||
        error.message.includes("Inventory permission denied")
      ) {
        return errorResponse(
          request,
          "INVENTORY_PERMISSION_DENIED",
          "You are not authorized to adjust this inventory.",
          403,
        );
      }

      if (
        error.message.includes("Product not found") ||
        error.message.includes("archived")
      ) {
        return errorResponse(
          request,
          "PRODUCT_NOT_AVAILABLE",
          "The product does not exist or is archived.",
          404,
        );
      }

      return internalServerError(request);
    }

    const movement = Array.isArray(data) ? data[0] : data;

    if (!movement) {
      return internalServerError(request);
    }

    return jsonResponse(
      request,
      {
        movement: {
          productId: movement.product_id,
          previousStock: movement.previous_stock,
          quantityChanged: movement.quantity_changed,
          newStock: movement.new_stock,
          movementId: movement.movement_id,
        },
      },
      "Inventory adjusted successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
