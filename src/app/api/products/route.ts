import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getApiAdmin } from "@/lib/auth-helpers";
import { createProduct, getProducts } from "@/lib/services/product.service";
import { productApiSchema } from "@/lib/validations/product";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const includeInactive = sp.get("includeInactive") === "true";

    // Only admins may inspect inactive products
    if (includeInactive) {
      const adminCheck = await getApiAdmin();
      if (adminCheck.status !== 200) {
        return NextResponse.json(
          { success: false, message: "Forbidden" },
          { status: adminCheck.status }
        );
      }
    }

    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const idsParam = sp.get("ids");
    const ids = idsParam
      ? idsParam.split(",").map((s) => s.trim()).filter(Boolean)
      : undefined;

    const result = await getProducts({
      ids,
      search: sp.get("search") || undefined,
      category: sp.get("category") || undefined,
      subCategory: sp.get("subCategory") || undefined,
      brand: sp.get("brand") || undefined,
      minPrice,
      maxPrice,
      sort: sp.get("sort") || undefined,
      page: Number(sp.get("page")) || 1,
      limit: Number(sp.get("limit")) || 12,
      includeInactive,
      featuredOnly: sp.get("featured") === "true",
    });

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status === 401) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }
    if (adminCheck.status === 403) {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const parsed = productApiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    const product = await createProduct(parsed.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/admin/products");

    return NextResponse.json(
      { success: true, data: product },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create product" },
      { status: 500 }
    );
  }
}
