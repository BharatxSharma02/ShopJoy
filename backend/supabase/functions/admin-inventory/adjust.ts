
import { requireAdminPermission } from "../_shared/adminAuth.ts";
import {
  errorResponse,
  handleOptions,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import {
  readJsonBody,
  readNonNegativeInteger,
  readRequiredString,
  readUuid,
} from "../_shared/validation.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return handleOptions(request);

  if (request.method !== "POST") {
    return methodNotAllowed(["POST"]);
  }

  try {
    const access = await requireAdminPermission(
      request,
      "inventory:write",
    );

    if (!access.authorized) {
      return errorResponse("Inventory permission denied", 403);
    }

    const body = await readJsonBody(request);

    const productId = readUuid(body.productId, "productId");

    const variantId =
      body.variantId === undefined || body.variantId === null ||
      body.variantId === ""
        ? null
        : readUuid(body.variantId, "variantId");

    const change = Number(body.change);

    if (!Number.isSafeInteger(change) || change === 0) {
      return errorResponse(
        "change must be a non-zero whole number",
        400,
      );
    }

    if (Math.abs(change) > 1000000) {
      return errorResponse("Stock adjustment is too large", 400);
    }

    const reason = readRequiredString(body.reason, "reason");

    if (reason.length < 3 || reason.length > 500) {
      return errorResponse(
        "Reason must contain 3 to 500 characters",
        400,
      );
    }

    const supabase = createUserSupabaseClient(request);

    const { data, error } = await supabase.rpc(
      "adjust_product_inventory",
      {
        p_product_id: productId,
        p_variant_id: variantId,
        p_change: change,
        p_reason: reason,
      },
    );

    if (error) {
      console.error("Inventory adjustment RPC failed:", error.code);

      return errorResponse(
        "Inventory adjustment could not be completed",
        400,
      );
    }

    const result = Array.isArray(data) ? data[0] : data;

    if (!result) {
      return errorResponse("Inventory adjustment returned no result", 500);
    }

    return jsonResponse({
      success: true,
      message: "Inventory adjusted successfully",
      movement: {
        productId: result.product_id,
        variantId: result.variant_id,
        change: result.quantity_change,
        previousQuantity: result.previous_quantity,
        newQuantity: result.new_quantity,
        movementId: result.movement_id,
      },
    });
  } catch (error) {
    console.error("Inventory adjustment failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
