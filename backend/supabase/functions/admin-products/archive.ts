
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

    const { data: product, error: findError } = await supabase
      .from("products")
      .select("id, name, status")
      .eq("id", id.data)
      .maybeSingle();

    if (findError) {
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

    if (product.status === "archived") {
      return jsonResponse(
        request,
        { productId: product.id, status: "archived" },
        "Product is already archived.",
      );
    }

    const { data: archived, error: updateError } = await supabase
      .from("products")
      .update({
        status: "archived",
        updated_at: new Date().toISOString(),
      })
      .eq("id", product.id)
      .select("id, name, status, updated_at")
      .maybeSingle();

    if (updateError) {
      return internalServerError(request);
    }

    if (!archived) {
      return errorResponse(
        request,
        "ARCHIVE_FAILED",
        "The product could not be archived.",
        409,
      );
    }

    return jsonResponse(
      request,
      {
        product: {
          id: archived.id,
          name: archived.name,
          status: archived.status,
          updatedAt: archived.updated_at,
        },
      },
      "Product archived successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
