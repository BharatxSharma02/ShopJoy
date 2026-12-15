
import {
  errorResponse,
  handleOptions,
  internalServerError,
  jsonResponse,
  methodNotAllowed,
} from "../_shared/http.ts";

import { createPublicSupabaseClient } from "../_shared/supabase.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return handleOptions(request);
  }

  if (request.method !== "GET") {
    return methodNotAllowed(request, ["GET", "OPTIONS"]);
  }

  try {
    const supabase = createPublicSupabaseClient();

    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, description")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      return internalServerError(request);
    }

    const categories = (data ?? []).map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
    }));

    return jsonResponse(
      request,
      {
        categories,
        total: categories.length,
      },
      "Categories retrieved successfully.",
    );
  } catch {
    return internalServerError(request);
  }
});
