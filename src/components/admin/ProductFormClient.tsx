"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  productFormSchema,
  type ProductFormInput,
} from "@/lib/validations/product";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import type { ProductType } from "@/types/products";

export default function ProductFormClient({
  mode,
  product,
}: {
  mode: "create" | "edit";
  product?: ProductType;
}) {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 19.99,
      stock: product?.stock ?? 10,
      category: product?.category ?? "",
      subCategory: product?.subCategory ?? "",
      brand: product?.brand ?? "",
      imagesText: product?.images?.join("\n") ?? "",
      variantsText: product?.variants?.join(", ") ?? "Standard",
      isFeatured: product?.isFeatured ?? false,
      isActive: product?.isActive ?? true,
    },
  });

  const onSubmit = async (raw: unknown) => {
    const data = raw as ProductFormInput;
    setServerError("");

    const action =
      mode === "edit" && product
        ? updateProductAction.bind(null, product._id)
        : createProductAction;

    const result = await action(data);
    if (result && !result.success) {
      setServerError(result.message);
      if (result.fieldErrors) {
        for (const [key, messages] of Object.entries(result.fieldErrors)) {
          if (messages && messages[0]) {
            setError(key as keyof ProductFormInput, { message: messages[0] });
          }
        }
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="product-name"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Product Name
          </label>
          <input
            id="product-name"
            type="text"
            {...register("name")}
            aria-describedby="product-name-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.name && (
            <p
              id="product-name-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="product-description"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="product-description"
            rows={4}
            {...register("description")}
            aria-describedby="product-description-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.description && (
            <p
              id="product-description-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-price"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Price ($)
          </label>
          <input
            id="product-price"
            type="number"
            step="0.01"
            {...register("price")}
            aria-describedby="product-price-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.price && (
            <p
              id="product-price-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-stock"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Stock Quantity
          </label>
          <input
            id="product-stock"
            type="number"
            step="1"
            {...register("stock")}
            aria-describedby="product-stock-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.stock && (
            <p
              id="product-stock-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-category"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="product-category"
            type="text"
            placeholder="e.g. Electronics"
            {...register("category")}
            aria-describedby="product-category-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.category && (
            <p
              id="product-category-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-subCategory"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Subcategory
          </label>
          <input
            id="product-subCategory"
            type="text"
            placeholder="e.g. mobile"
            {...register("subCategory")}
            aria-describedby="product-subCategory-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.subCategory && (
            <p
              id="product-subCategory-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-brand"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Brand
          </label>
          <input
            id="product-brand"
            type="text"
            placeholder="e.g. Anker"
            {...register("brand")}
            aria-describedby="product-brand-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.brand && (
            <p
              id="product-brand-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.brand.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-variants"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Variants (comma-separated)
          </label>
          <input
            id="product-variants"
            type="text"
            placeholder="Standard, Pro, Black"
            {...register("variantsText")}
            aria-describedby="product-variants-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.variantsText && (
            <p
              id="product-variants-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.variantsText.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="product-images"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Image URLs (one per line or comma-separated)
          </label>
          <textarea
            id="product-images"
            rows={3}
            placeholder="https://images.unsplash.com/..."
            {...register("imagesText")}
            aria-describedby="product-images-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.imagesText && (
            <p
              id="product-images-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.imagesText.message}
            </p>
          )}
        </div>

        <div className="flex items-center gap-6 sm:col-span-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              {...register("isFeatured")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Featured Product
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Active on Storefront
          </label>
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting
            ? mode === "edit"
              ? "Updating..."
              : "Creating..."
            : mode === "edit"
            ? "Save Changes"
            : "Create Product"}
        </button>

        <Link
          href="/admin/products"
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
