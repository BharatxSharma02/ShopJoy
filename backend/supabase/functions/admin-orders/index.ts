
import { requireAdminPermission } from "../_shared/adminAuth.ts";
import {
  errorResponse,
  handleOptions,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import { validatePagination } from "../_shared/validation.ts";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

const PAYMENT_STATUSES = [
  "pending",
  "authorized",
  "paid",
  "failed",
  "partially_refunded",
  "refunded",
];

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

    const pagination = validatePagination(
      url.searchParams.get("page"),
      url.searchParams.get("limit"),
      25,
      100,
    );

    const orderStatus = url.searchParams.get("order_status");
    const paymentStatus = url.searchParams.get("payment_status");
    const search = (url.searchParams.get("search") ?? "").trim();

    if (orderStatus && !ORDER_STATUSES.includes(orderStatus)) {
      return errorResponse("Invalid order status filter", 400);
    }

    if (paymentStatus && !PAYMENT_STATUSES.includes(paymentStatus)) {
      return errorResponse("Invalid payment status filter", 400);
    }

    if (search.length > 100) {
      return errorResponse("Search query is too long", 400);
    }

    const supabase = createUserSupabaseClient(request);

    let query = supabase
      .from("orders")
      .select(`
        id,
        order_number,
        user_id,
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
        updated_at,
        order_items(
          id,
          product_id,
          variant_id,
          product_name_snapshot,
          sku_snapshot,
          unit_price,
          quantity,
          line_total
        )
      `, { count: "exact" });

    if (orderStatus) {
      query = query.eq("order_status", orderStatus);
    }

    if (paymentStatus) {
      query = query.eq("payment_status", paymentStatus);
    }

    if (search) {
      query = query.ilike("order_number", `%${search}%`);
    }

    const from = (pagination.page - 1) * pagination.limit;
    const to = from + pagination.limit - 1;

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Admin orders query failed:", error.code);
      return errorResponse("Unable to load orders", 500);
    }

    return jsonResponse({
      success: true,
      orders: data ?? [],
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: count ?? 0,
        totalPages: Math.ceil(
          (count ?? 0) / pagination.limit,
        ),
      },
      filters: {
        orderStatus,
        paymentStatus,
        search,
      },
    });
  } catch (error) {
    console.error("Admin orders request failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
