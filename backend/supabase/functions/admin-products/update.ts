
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
  readJsonBody,
  readMoney,
  readNonNegativeInteger,
  readRequiredString,
  readUuid,
} from "../_shared/validation.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return handleOptions(request);
  }

  if (request.method !== "PATCH") {
    return methodNotAllowed(request, ["PATCH", "OPTIONS"]);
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

  const id = readUuid(input.id, "Product ID");

  if (!id.success) {
    return errorResponse(
      request,
      "INVALID_PRODUCT_ID",
      id.errors.join(" "),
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
    "stock_quantity",
    "status",
  ];

  const suppliedFields = allowedFields.filter((field) =>
    Object.prototype.hasOwnProperty.call(input, field)
  );

  if (suppliedFields.length === 0) {
    return errorResponse(
      request,
      "NO_UPDATE_FIELDS",
      "Provide at least one product field to update.",
      400,
    );
  }

  const updates: Record<string, unknown> = {};

  if (input.name !== undefined) {
    const value = readRequiredString(input.name, "Product name", 180);

    if (!value.success) {
      return errorResponse(
        request,
        "INVALID_PRODUCT_NAME",
        value.errors.join(" "),
        400,
      );
    }

    updates.name = value.data;
  }

  if (input.slug !== undefined) {
    const value = readRequiredString(input.slug, "Product slug", 180);

    if (
      !value.success ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.success ? value.data : "")
    ) {
      return errorResponse(
        request,
        "INVALID_PRODUCT_SLUG",
        "Product slug must contain lowercase letters, numbers and hyphens only.",
        400,
      );
    }

    updates.slug = value.data;
  }

  if (input.description !== undefined) {
    const value = readRequiredString(
      input.description,
      "Product description",
      10000,
    );

    if (!value.success) {
      return errorResponse(
        request,
        "INVALID_DESCRIPTION",
        value.errors.join(" "),
        400,
      );
    }

    updates.description = value.data;
  }

  if (input.category_id !== undefined) {
    const value = readUuid(input.category_id, "Category ID");

    if (!value.success) {
      return errorResponse(
        request,
        "INVALID_CATEGORY_ID",
        value.errors.join(" "),
        400,
      );
    }

    updates.category_id = value.data;
  }

  if (input.price !== undefined) {
    const value = readMoney(input.price, "Selling price");

    if (!value.success) {
      return errorResponse(
        request,
        "INVALID_PRICE",
        value.errors.join(" "),
        400,
      );
    }

    updates.price = value.data;
  }

  if (input.compare_at_price !== undefined) {
    if (input.compare_at_price === null) {
      updates.compare_at_price = null;
    } else {
      const value = readMoney(
        input.compare_at_price,
        "Compare-at price",
      );

      if (!value.success) {
        return errorResponse(
          request,
          "INVALID_COMPARE_PRICE",
          value.errors.join(" "),
          400,
        );
      }

      updates.compare_at_price = value.data;
    }
  }

  if (input.stock_quantity !== undefined) {
    const value = readNonNegativeInteger(
      input.stock_quantity,
      "Stock quantity",
    );

    if (!value.success) {
      return errorResponse(
        request,
        "INVALID_STOCK",
        value.errors.join(" "),
        400,
      );
    }

    updates.stock_quantity = value.data;
  }

  if (input.status !== undefined) {
    if (
      input.status !== "draft" &&
      input.status !== "active" &&
      input.status !== "archived"
    ) {
      return errorResponse(
        request,
        "INVALID_PRODUCT_STATUS",
        "Product status must be draft, active or archived.",
        400,
      );
    }

    updates.status = input.status;
  }

  try {
    const supabase = createUserSupabaseClient(request);

    if (updates.category_id) {
      const { data: category, error: categoryError } = await supabase
        .from("categories")
        .select("id")
        .eq("id", updates.category_id)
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
    }

    const { data: existing, error: existingError } = await supabase
      .from("products")
      .select("id, price, compare_at_price")
      .eq("id", id.data)
      .maybeSingle();

    if (existingError) {
      return internalServerError(request);
    }

    if (!existing) {
      return errorResponse(
        request,
        "PRODUCT_NOT_FOUND",
        "The requested product does not exist.",
        404,
      );
    }

    const finalPrice = updates.price ?? Number(existing.price);

    const finalComparePrice =
      updates.compare_at_price !== undefined
        ? updates.compare_at_price
        : existing.compare_at_price === null
          ? null
          : Number(existing.compare_at_price);

    if (
      finalComparePrice !== null &&
      Number(finalComparePrice) <= Number(finalPrice)
    ) {
      return errorResponse(
        request,
        "INVALID_COMPARE_PRICE",
        "Compare-at price must be greater than selling price.",
        400,
      );
    }

    updates.updated_at = new Date().toISOString();

    const { data: product, error } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id.data)
      .select(
        "id, category_id, name, slug, description, price, compare_at_price, stock_quantity, status, updated_at",
      )
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return errorResponse(
          request,
          "DUPLICATE_PRODUCT",
          "Another product already uses this slug.",
          409,
        );
      }

      return internalServerError(request);
    }

    if (!product) {
      return errorResponse(
        request,
        "PRODUCT_UPDATE_FAILED",
        "The product could not be updated.",
        409,
      );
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
          updatedAt: product.updated_at,
        },
      },
      "Product updated successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
