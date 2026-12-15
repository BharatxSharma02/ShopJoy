
import {
  errorResponse,
  handleOptions,
  internalServerError,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";

import { requireAdminPermission } from "../_shared/adminAuth.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";
import { validatePagination } from "../_shared/validation.ts";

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

  const search = (url.searchParams.get("search") ?? "").trim();
  const stockFilter = url.searchParams.get("stock");

  if (search.length > 100) {
    return errorResponse(
      request,
      "SEARCH_TOO_LONG",
      "Search text must be 100 characters or fewer.",
      400,
    );
  }

  if (
    stockFilter !== null &&
    !["all", "in-stock", "low-stock", "out-of-stock"].includes(stockFilter)
  ) {
    return errorResponse(
      request,
      "INVALID_STOCK_FILTER",
      "Invalid stock filter.",
      400,
    );
  }

  try {
    const supabase = createUserSupabaseClient(request);

    let query = supabase
      .from("products")
      .select(
        "id, category_id, name, sku, stock_quantity, status, updated_at",
        { count: "exact" },
      )
      .neq("status", "archived");

    if (search) {
      const safeSearch = search.replace(/[,%_()]/g, "");

      if (safeSearch) {
        query = query.ilike("name", `%${safeSearch}%`);
      }
    }

    if (stockFilter === "out-of-stock") {
      query = query.eq("stock_quantity", 0);
    } else if (stockFilter === "in-stock") {
      query = query.gt("stock_quantity", 5);
    } else if (stockFilter === "low-stock") {
      query = query.gt("stock_quantity", 0).lte("stock_quantity", 5);
    }

    const from =
      (pagination.data.page - 1) * pagination.data.limit;

    const to = from + pagination.data.limit - 1;

    const { data, error, count } = await query
      .order("stock_quantity", { ascending: true })
      .range(from, to);

    if (error) {
      return internalServerError(request);
    }

    const products = (data ?? []).map((product) => ({
      id: product.id,
      categoryId: product.category_id,
      name: product.name,
      sku: product.sku,
      stockQuantity: product.stock_quantity,
      status: product.status,
      stockStatus:
        product.stock_quantity === 0
          ? "out-of-stock"
          : product.stock_quantity <= 5
            ? "low-stock"
            : "in-stock",
      updatedAt: product.updated_at,
    }));

    return jsonResponse(
      request,
      {
        products,
        pagination: {
          page: pagination.data.page,
          limit: pagination.data.limit,
          total: count ?? 0,
          totalPages: Math.ceil(
            (count ?? 0) / pagination.data.limit,
          ),
        },
      },
      "Inventory retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
