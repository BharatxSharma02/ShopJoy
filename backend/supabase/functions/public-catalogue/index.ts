
import {
  errorResponse,
  handleOptions,
  internalServerError,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";

import { createPublicSupabaseClient } from "../_shared/supabase.ts";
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

  try {
    const url = new URL(request.url);

    const pageValue = url.searchParams.has("page")
      ? Number(url.searchParams.get("page"))
      : 1;

    const limitValue = url.searchParams.has("limit")
      ? Number(url.searchParams.get("limit"))
      : 20;

    const pagination = validatePagination(
      pageValue,
      limitValue,
    );

    if (!pagination.success) {
      return errorResponse(
        request,
        "INVALID_PAGINATION",
        pagination.errors.join(" "),
        400,
      );
    }

    const { page, limit } = pagination.data;

    const search = (url.searchParams.get("search") ?? "").trim();

    if (search.length > 80) {
      return errorResponse(
        request,
        "SEARCH_TOO_LONG",
        "Search text cannot exceed 80 characters.",
        400,
      );
    }

    const categoryId = url.searchParams.get("category_id");

    if (categoryId) {
      const categoryValidation = readUuid(
        categoryId,
        "Category ID",
      );

      if (!categoryValidation.success) {
        return errorResponse(
          request,
          "INVALID_CATEGORY_ID",
          "The category identifier is invalid.",
          400,
        );
      }
    }

    const supabase = createPublicSupabaseClient();

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("products")
      .select(
        "id, category_id, name, slug, description, price, compare_at_price, stock_quantity, status, created_at",
        { count: "exact" },
      )
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .range(from, to);

    if (categoryId) {
      query = query.eq("category_id", categoryId);
    }

    if (search) {
      const safeSearch = search.replace(/[%_,()]/g, " ").trim();

      if (safeSearch) {
        query = query.ilike("name", `%${safeSearch}%`);
      }
    }

    const { data, error, count } = await query;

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
      inStock: Number(product.stock_quantity) > 0,
      createdAt: product.created_at,
    }));

    const total = count ?? 0;

    return jsonResponse(
      request,
      {
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
        },
      },
      "Product catalogue retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
