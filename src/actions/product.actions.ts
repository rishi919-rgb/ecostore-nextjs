"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  parseCsvOrLines,
  productFormSchema,
  type ProductFormInput,
} from "@/lib/validations/product";
import type { ActionResult } from "@/types";

export async function createProductAction(
  input: ProductFormInput
): Promise<ActionResult<{ id: string }>> {
  let createdId = "";

  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }
    if (user.role !== "ADMIN") {
      return { success: false, message: "Admin access required." };
    }

    const parsed = productFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Validation failed.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    const images = parseCsvOrLines(parsed.data.imagesText);
    if (images.length === 0) {
      return {
        success: false,
        message: "Please provide at least one image URL.",
        fieldErrors: { imagesText: ["At least one image URL is required"] },
      };
    }

    const variants = parseCsvOrLines(parsed.data.variantsText || "Standard");

    const product = await createProduct({
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
    });

    createdId = product._id;

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
  } catch (error) {
    console.error("createProductAction error:", error);
    return {
      success: false,
      message: "Failed to create product. Please try again.",
    };
  }

  if (createdId) {
    redirect("/admin/products");
  }

  return { success: true, message: "Product created." };
}

export async function updateProductAction(
  productId: string,
  input: ProductFormInput
): Promise<ActionResult<{ id: string }>> {
  let updatedOk = false;

  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }
    if (user.role !== "ADMIN") {
      return { success: false, message: "Admin access required." };
    }

    const parsed = productFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Validation failed.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    const images = parseCsvOrLines(parsed.data.imagesText);
    if (images.length === 0) {
      return {
        success: false,
        message: "Please provide at least one image URL.",
        fieldErrors: { imagesText: ["At least one image URL is required"] },
      };
    }

    const variants = parseCsvOrLines(parsed.data.variantsText || "Standard");

    const updated = await updateProduct(productId, {
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
    });

    if (!updated) {
      return { success: false, message: "Product not found." };
    }

    updatedOk = true;
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
  } catch (error) {
    console.error("updateProductAction error:", error);
    return {
      success: false,
      message: "Failed to update product. Please try again.",
    };
  }

  if (updatedOk) {
    redirect("/admin/products");
  }

  return { success: true, message: "Product updated." };
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }
    if (user.role !== "ADMIN") {
      return { success: false, message: "Admin access required." };
    }

    const result = await deleteProduct(productId);
    if (!result) {
      return { success: false, message: "Product not found." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: result.softDeleted
        ? "Product has existing orders so it was archived (hidden from storefront)."
        : "Product deleted permanently.",
    };
  } catch (error) {
    console.error("deleteProductAction error:", error);
    return {
      success: false,
      message: "Failed to delete product.",
    };
  }
}
