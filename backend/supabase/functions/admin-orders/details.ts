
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
      "orders:read",
    );

    if (!access.authorized) {
      return errorResponse("Order access denied", 403);
    }

    const url = new URL(request.url);
    const orderId = readUuid(
      url.searchParams.get("id"),
      "id",
    );

    const supabase = createUserSupabaseClient(request);

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select(`
        id,
        order_number,
        user_id,
        address_id,
        subtotal,
        shipping_charge,
        discount,
        total_amount,
        currency,
        payment_status,
        order_status,
        customer_email_snapshot,
        customer_phone_snapshot,
        shipping_address_snapshot,
        created_at,
        updated_at
      `)
      .eq("id", orderId)
      .maybeSingle();

    if (orderError) {
      console.error("Order details query failed:", orderError.code);
      return errorResponse("Unable to load order details", 500);
    }

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select(`
        id,
        product_id,
        variant_id,
        product_name_snapshot,
        sku_snapshot,
        unit_price,
        quantity,
        line_total,
        created_at
      `)
      .eq("order_id", orderId)
      .order("created_at", { ascending: true });

    if (itemsError) {
      console.error("Order items query failed:", itemsError.code);
      return errorResponse("Unable to load order items", 500);
    }

    const { data: payments, error: paymentsError } = await supabase
      .from("payments")
      .select(`
        id,
        provider,
        provider_reference,
        amount,
        currency,
        payment_status,
        payment_method,
        created_at,
        updated_at
      `)
      .eq("order_id", orderId)
      .order("created_at", { ascending: false });

    if (paymentsError) {
      console.error("Order payments query failed:", paymentsError.code);
      return errorResponse("Unable to load payment records", 500);
    }

    const { data: refunds, error: refundsError } = await supabase
      .from("refunds")
      .select(`
        id,
        payment_id,
        provider_reference,
        amount,
        reason,
        refund_status,
        created_at,
        updated_at
      `)
      .eq("order_id", orderId)
      .order("created_at", { ascending: false });

    if (refundsError) {
      console.error("Order refunds query failed:", refundsError.code);
      return errorResponse("Unable to load refund records", 500);
    }

    return jsonResponse({
      success: true,
      order,
      items: items ?? [],
      payments: payments ?? [],
      refunds: refunds ?? [],
    });
  } catch (error) {
    console.error("Order details request failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
