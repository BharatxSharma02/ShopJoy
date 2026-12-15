
import {
  errorResponse,
  handleOptions,
  internalServerError,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";

import { createPublicSupabaseClient } from "../_shared/supabase.ts";
import { readRequiredString } from "../_shared/validation.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return handleOptions(request);
  }

  if (request.method !== "GET") {
    return methodNotAllowed(request, ["GET", "OPTIONS"]);
  }

  try {
    const url = new URL(request.url);
    const slugValidation = readRequiredString(
      url.searchParams.get("slug"),
      "Product slug",
      180,
    );

    if (!slugValidation.success) {
      return errorResponse(
        request,
        "INVALID_PRODUCT_SLUG",
        "A valid product slug is required.",
        400,
      );
    }

    const slug = slugValidation.data;

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return errorResponse(
        request,
        "INVALID_PRODUCT_SLUG",
        "Product slug format is invalid.",
        400,
      );
    }

    const supabase = createPublicSupabaseClient();

    const { data: product, error } = await supabase
      .from("products")
      .select(`
        id,
        category_id,
        name,
        slug,
        description,
        price,
        compare_at_price,
        stock_quantity,
        status,
        created_at
      `)
      .eq("slug", slug)
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      return internalServerError(request);
    }

    if (!product) {
      return errorResponse(
        request,
        "PRODUCT_NOT_FOUND",
        "This product is unavailable.",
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
      .select("id, name, sku, price, stock_quantity, options")
      .eq("product_id", product.id)
      .eq("is_active", true);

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
          inStock: Number(product.stock_quantity) > 0,
          images: (images ?? []).map((image) => ({
            id: image.id,
            url: image.image_url,
            alt: image.alt_text,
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
      "Product details retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
