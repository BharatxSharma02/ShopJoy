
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
  isRecord,
  readJsonBody,
  readMoney,
  readNonNegativeInteger,
  readRequiredString,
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
    "products:write",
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

  const name = readRequiredString(input.name, "Product name", 180);
  const slug = readRequiredString(input.slug, "Product slug", 180);
  const description = readRequiredString(
    input.description,
    "Product description",
    10000,
  );
  const categoryId = readRequiredString(
    input.category_id,
    "Category ID",
    36,
  );
  const price = readMoney(input.price, "Selling price");
  const stock = readNonNegativeInteger(
    input.stock_quantity,
    "Stock quantity",
  );

  const errors = [
    ...(name.success ? [] : name.errors),
    ...(slug.success ? [] : slug.errors),
    ...(description.success ? [] : description.errors),
    ...(categoryId.success ? [] : categoryId.errors),
    ...(price.success ? [] : price.errors),
    ...(stock.success ? [] : stock.errors),
  ];

  if (errors.length > 0) {
    return errorResponse(
      request,
      "PRODUCT_VALIDATION_FAILED",
      errors.join(" "),
      400,
    );
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.data)) {
    return errorResponse(
      request,
      "INVALID_PRODUCT_SLUG",
      "Product slug must contain lowercase letters, numbers and hyphens only.",
      400,
    );
  }

  let compareAtPrice: number | null = null;

  if (
    input.compare_at_price !== undefined &&
    input.compare_at_price !== null
  ) {
    const comparison = readMoney(
      input.compare_at_price,
      "Compare-at price",
    );

    if (!comparison.success) {
      return errorResponse(
        request,
        "INVALID_COMPARE_PRICE",
        comparison.errors.join(" "),
        400,
      );
    }

    if (comparison.data <= price.data) {
      return errorResponse(
        request,
        "INVALID_COMPARE_PRICE",
        "Compare-at price must be greater than selling price.",
        400,
      );
    }

    compareAtPrice = comparison.data;
  }

  const status = input.status ?? "draft";

  if (status !== "draft" && status !== "active") {
    return errorResponse(
      request,
      "INVALID_PRODUCT_STATUS",
      "New products can only be created as draft or active.",
      400,
    );
  }

  if (input.sku !== undefined && input.sku !== null) {
    const sku = readRequiredString(input.sku, "SKU", 80);

    if (!sku.success) {
      return errorResponse(
        request,
        "INVALID_SKU",
        sku.errors.join(" "),
        400,
      );
    }
  }

  if (input.images !== undefined) {
    if (
      !Array.isArray(input.images) ||
      input.images.length > 10 ||
      !input.images.every((image) => isRecord(image))
    ) {
      return errorResponse(
        request,
        "INVALID_PRODUCT_IMAGES",
        "Images must be an array of no more than 10 image objects.",
        400,
      );
    }

    return errorResponse(
      request,
      "IMAGE_UPLOAD_NOT_AVAILABLE",
      "Create the product first. Image upload will be handled by a separate secure endpoint.",
      400,
    );
  }

  try {
    const supabase = createUserSupabaseClient(request);

    const { data: category, error: categoryError } = await supabase
      .from("categories")
      .select("id")
      .eq("id", categoryId.data)
      .eq("is_active", true)
      .maybeSingle();

    if (categoryError) {
      return internalServerError(request);
    }

    if (!category) {
      return errorResponse(
        request,
        "CATEGORY_NOT_AVAILABLE",
        "Select an active category.",
        400,
      );
    }

    const productData: Record<string, unknown> = {
      name: name.data,
      slug: slug.data,
      description: description.data,
      category_id: category.id,
      price: price.data,
      compare_at_price: compareAtPrice,
      stock_quantity: stock.data,
      status,
    };

    if (input.sku !== undefined && input.sku !== null) {
      productData.sku = String(input.sku).trim();
    }

    const { data: product, error } = await supabase
      .from("products")
      .insert(productData)
      .select(
        "id, category_id, name, slug, description, price, compare_at_price, stock_quantity, status, created_at",
      )
      .single();

    if (error) {
      if (error.code === "23505") {
        return errorResponse(
          request,
          "DUPLICATE_PRODUCT",
          "A product with this slug or SKU already exists.",
          409,
        );
      }

      if (error.code === "23503") {
        return errorResponse(
          request,
          "INVALID_CATEGORY",
          "The selected category is invalid.",
          400,
        );
      }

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
        },
      },
      "Product created successfully.",
      201,
    );
  } catch {
    return internalServerError(request);
  }
});
