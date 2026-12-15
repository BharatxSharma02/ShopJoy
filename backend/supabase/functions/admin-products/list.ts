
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
    "products:read",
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
  const status = url.searchParams.get("status");
  const categoryId = url.searchParams.get("category_id");

  if (search.length > 100) {
    return errorResponse(
      request,
      "SEARCH_TOO_LONG",
      "Search text must be 100 characters or fewer.",
      400,
    );
  }

  if (
    status !== null &&
    !["draft", "active", "archived"].includes(status)
  ) {
    return errorResponse(
      request,
      "INVALID_STATUS",
      "Status must be draft, active or archived.",
      400,
    );
  }

  try {
    const supabase = createUserSupabaseClient(request);

    let query = supabase
      .from("products")
      .select(
        "id, category_id, name, slug, description, price, compare_at_price, stock_quantity, status, created_at, updated_at",
        { count: "exact" },
      );

    if (search) {
      const escapedSearch = search.replace(/[,%_()]/g, "");
      if (escapedSearch) {
        query = query.ilike("name", `%${escapedSearch}%`);
      }
    }

    if (status) {
      query = query.eq("status", status);
    }

    if (categoryId) {
      query = query.eq("category_id", categoryId);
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

    const products = (data ?? []).map((product) => ({
      id: product.id,
      categoryId: product.category_id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compare_at_price,
      stockQuantity: product.stock_quantity,
      status: product.status,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
    }));

    const total = count ?? 0;

    return jsonResponse(
      request,
      {
        products,
        pagination: {
          page: pagination.data.page,
          limit: pagination.data.limit,
          total,
          totalPages: Math.ceil(total / pagination.data.limit),
        },
      },
      "Admin products retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
