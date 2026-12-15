
import { requireAdminPermission } from "../_shared/adminAuth.ts";
import {
  errorResponse,
  handleOptions,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";
import { createUserSupabaseClient } from "../_shared/supabase.ts";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validMoney(value: unknown): value is number {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 9999999999.99;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return handleOptions(request);

  if (request.method !== "PATCH") {
    return methodNotAllowed(["PATCH"]);
  }

  try {
    const access = await requireAdminPermission(
      request,
      "products:write",
    );

    if (!access.authorized) {
      return errorResponse("Product permission denied", 403);
    }

    const url = new URL(request.url);
    const productId = url.searchParams.get("id");

    if (!productId || !UUID_PATTERN.test(productId)) {
      return errorResponse("A valid product ID is required", 400);
    }

    const contentLength = Number(
      request.headers.get("content-length") ?? "0",
    );

    if (contentLength > 65536) {
      return errorResponse("Request body is too large", 413);
    }

    const body: unknown = await request.json();

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return errorResponse("Invalid request body", 400);
    }

    const input = body as Record<string, unknown>;

    if ("stock_quantity" in input || "stock" in input) {
      return errorResponse(
        "Stock must only be changed through the Inventory API",
        400,
      );
    }

    const allowedFields = [
      "name",
      "slug",
      "description",
      "category_id",
      "price",
      "compare_at_price",
      "cost_price",
      "sku",
      "product_status",
      "is_featured",
      "low_stock_threshold",
    ];

    const unknownFields = Object.keys(input).filter(
      (key) => !allowedFields.includes(key),
    );

    if (unknownFields.length > 0) {
      return errorResponse(
        `Unsupported fields: ${unknownFields.join(", ")}`,
        400,
      );
    }

    const supabase = createUserSupabaseClient(request);

    const { data: existing, error: existingError } = await supabase
      .from("products")
      .select("id, price, compare_at_price, cost_price")
      .eq("id", productId)
      .maybeSingle();

    if (existingError) {
      console.error("Product lookup failed:", existingError.code);
      return errorResponse("Unable to load product", 500);
    }

    if (!existing) {
      return errorResponse("Product not found", 404);
    }

    const update: Record<string, unknown> = {};

    if ("name" in input) {
      if (
        typeof input.name !== "string" ||
        input.name.trim().length < 2 ||
        input.name.trim().length > 200
      ) {
        return errorResponse("Invalid product name", 400);
      }

      update.name = input.name.trim();
    }

    if ("slug" in input) {
      if (
        typeof input.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug) ||
        input.slug.length > 200
      ) {
        return errorResponse("Invalid product slug", 400);
      }

      update.slug = input.slug;
    }

    if ("description" in input) {
      if (
        input.description !== null &&
        (typeof input.description !== "string" ||
          input.description.length > 10000)
      ) {
        return errorResponse("Invalid product description", 400);
      }

      update.description = input.description;
    }

    if ("category_id" in input) {
      if (input.category_id === null) {
        update.category_id = null;
      } else if (
        typeof input.category_id === "string" &&
        UUID_PATTERN.test(input.category_id)
      ) {
        const { data: category, error: categoryError } = await supabase
          .from("categories")
          .select("id")
          .eq("id", input.category_id)
          .eq("is_active", true)
          .maybeSingle();

        if (categoryError) {
          console.error("Category lookup failed:", categoryError.code);
          return errorResponse("Unable to verify category", 500);
        }

        if (!category) {
          return errorResponse("Active category not found", 400);
        }

        update.category_id = input.category_id;
      } else {
        return errorResponse("Invalid category ID", 400);
      }
    }

    if ("price" in input) {
      if (!validMoney(input.price)) {
        return errorResponse("Invalid selling price", 400);
      }

      update.price = input.price;
    }

    if ("compare_at_price" in input) {
      if (
        input.compare_at_price !== null &&
        !validMoney(input.compare_at_price)
      ) {
        return errorResponse("Invalid comparison price", 400);
      }

      update.compare_at_price = input.compare_at_price;
    }

    if ("cost_price" in input) {
      if (
        input.cost_price !== null &&
        !validMoney(input.cost_price)
      ) {
        return errorResponse("Invalid cost price", 400);
      }

      update.cost_price = input.cost_price;
    }

    if ("sku" in input) {
      if (
        input.sku !== null &&
        (typeof input.sku !== "string" ||
          input.sku.trim().length === 0 ||
          input.sku.trim().length > 100)
      ) {
        return errorResponse("Invalid SKU", 400);
      }

      update.sku = typeof input.sku === "string"
        ? input.sku.trim()
        : null;
    }

    if ("product_status" in input) {
      if (
        !["draft", "active", "archived"].includes(
          String(input.product_status),
        )
      ) {
        return errorResponse("Invalid product status", 400);
      }

      update.product_status = input.product_status;
    }

    if ("is_featured" in input) {
      if (typeof input.is_featured !== "boolean") {
        return errorResponse("is_featured must be boolean", 400);
      }

      update.is_featured = input.is_featured;
    }

    if ("low_stock_threshold" in input) {
      if (
        typeof input.low_stock_threshold !== "number" ||
        !Number.isSafeInteger(input.low_stock_threshold) ||
        input.low_stock_threshold < 0 ||
        input.low_stock_threshold > 1000000
      ) {
        return errorResponse("Invalid low-stock threshold", 400);
      }

      update.low_stock_threshold = input.low_stock_threshold;
    }

    if (Object.keys(update).length === 0) {
      return errorResponse("No supported fields supplied", 400);
    }

    const finalPrice = "price" in update
      ? update.price as number
      : Number(existing.price);

    const finalComparePrice = "compare_at_price" in update
      ? update.compare_at_price as number | null
      : existing.compare_at_price === null
      ? null
      : Number(existing.compare_at_price);

    if (
      finalComparePrice !== null &&
      finalComparePrice < finalPrice
    ) {
      return errorResponse(
        "Comparison price cannot be lower than selling price",
        400,
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("products")
      .update(update)
      .eq("id", productId)
      .select(`
        id,
        category_id,
        name,
        slug,
        description,
        price,
        compare_at_price,
        sku,
        product_status,
        is_featured,
        low_stock_threshold,
        updated_at
      `)
      .single();

    if (updateError) {
      console.error("Product update failed:", updateError.code);
      return errorResponse("Unable to update product", 400);
    }

    return jsonResponse({
      success: true,
      message: "Product updated successfully",
      product: updated,
    });
  } catch (error) {
    console.error("Product update request failed:", error);

    return errorResponse(
      error instanceof Error ? error.message : "Internal server error",
      400,
    );
  }
});
