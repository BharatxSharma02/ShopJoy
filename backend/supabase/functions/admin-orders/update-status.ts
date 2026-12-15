
import { requireAdminPermission } from "../_shared/adminAuth.ts";
import {
  errorResponse,
  handleOptions,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import { readJsonBody, readUuid } from "../_shared/validation.ts";

const TRANSITIONS: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return handleOptions(request);

  if (request.method !== "PATCH") {
    return methodNotAllowed(["PATCH"]);
  }

  try {
    const access = await requireAdminPermission(
      request,
      "orders:write",
    );

    if (!access.authorized) {
      return errorResponse("Order update permission denied", 403);
    }

    const url = new URL(request.url);
    const orderId = readUuid(url.searchParams.get("id"), "id");

    const body = await readJsonBody(request);

    if (
      typeof body.order_status !== "string" ||
      !Object.hasOwn(TRANSITIONS, body.order_status)
    ) {
      return errorResponse("Invalid order status", 400);
    }

    const supabase = createUserSupabaseClient(request);

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, order_number, order_status, payment_status")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError) {
      console.error("Order lookup failed:", orderError.code);
      return errorResponse("Unable to load order", 500);
    }

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    const currentStatus = order.order_status;
    const nextStatus = body.order_status as string;

    if (currentStatus === nextStatus) {
      return errorResponse("Order already has this status", 409);
    }

    if (!TRANSITIONS[currentStatus]?.includes(nextStatus)) {
      return errorResponse(
        `Transition from ${currentStatus} to ${nextStatus} is not allowed`,
        409,
      );
    }

    if (nextStatus === "cancelled" && order.payment_status === "paid") {
      return errorResponse(
        "Paid orders require the dedicated cancellation and refund workflow",
        409,
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("orders")
      .update({
        order_status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId)
      .eq("order_status", currentStatus)
      .select(`
        id,
        order_number,
        order_status,
        payment_status,
        updated_at
      `)
      .maybeSingle();

    if (updateError) {
      console.error("Order status update failed:", updateError.code);
      return errorResponse("Unable to update order status", 500);
    }

    if (!updated) {
      return errorResponse(
        "Order changed concurrently. Refresh and try again.",
        409,
      );
    }

    return jsonResponse({
      success: true,
      message: "Order status updated",
      previousStatus: currentStatus,
      order: updated,
    });
  } catch (error) {
    console.error("Order status update failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
