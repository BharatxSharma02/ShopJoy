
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
  const id = readUuid(url.searchParams.get("id"), "Product ID");

  if (!id.success) {
    return errorResponse(
      request,
      "INVALID_PRODUCT_ID",
      id.errors.join(" "),
      400,
    );
  }

  try {
    const supabase = createUserSupabaseClient(request);

    const { data: product, error } = await supabase
      .from("products")
      .select(
        "id, category_id, name, slug, description, price, compare_at_price, stock_quantity, status, created_at, updated_at",
      )
      .eq("id", id.data)
      .maybeSingle();

    if (error) {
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

    const { data: images, error: imageError } = await supabase
      .from("product_images")
      .select("id, image_url, alt_text, sort_order, is_primary")
      .eq("product_id", product.id)
      .order("sort_order", { ascending: true });

    if (imageError) {
      return internalServerError(request);
    }

    const { data: variants, error: variantError } = await supabase
      .from("product_variants")
      .select("id, name, price, stock_quantity, options")
      .eq("product_id", product.id)
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (variantError) {
      return internalServerError(request);
    }

    return jsonResponse(
      request,
      {
        product: {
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
          images: (images ?? []).map((image) => ({
            id: image.id,
            imageUrl: image.image_url,
            altText: image.alt_text,
            sortOrder: image.sort_order,
            isPrimary: image.is_primary,
          })),
          variants: (variants ?? []).map((variant) => ({
            id: variant.id,
            name: variant.name,
            price: variant.price,
            stockQuantity: variant.stock_quantity,
            options: variant.options,
          })),
        },
      },
      "Admin product details retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
