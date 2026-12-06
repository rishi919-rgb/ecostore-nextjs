"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, X } from "lucide-react";
import type { CategorySummary } from "@/lib/services/product.service";

export default function ProductsFilterSidebar({
  categories,
  brands,
}: {
  categories: CategorySummary[];
  brands: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "";
  const currentSubCategory = searchParams.get("subCategory") || "";
  const currentBrand = searchParams.get("brand") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";

  const [search, setSearch] = useState(currentSearch);
  const [minPrice, setMinPrice] = useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice);

  const selectedCatObj = categories.find(
    (c) => c.name.toLowerCase() === currentCategory.toLowerCase()
  );

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (val && val.trim()) {
        params.set(key, val.trim());
      } else {
        params.delete(key);
      }
    }
    params.delete("page"); // reset pagination on filter change
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleApplySearchAndPrice = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      search: search || null,
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
    });
  };

  const handleClearAll = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  return (
    <aside className="space-y-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <Filter className="h-4 w-4 text-emerald-600" />
          <span>Filters</span>
        </div>
        <button
          type="button"
          onClick={handleClearAll}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {/* Search & Price Form */}
      <form onSubmit={handleApplySearchAndPrice} className="space-y-4">
        <div>
          <label
            htmlFor="sidebar-search"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Search
          </label>
          <input
            id="sidebar-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Keyword, brand..."
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Price Range ($)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              step="1"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min"
              aria-label="Minimum price"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="number"
              min="0"
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max"
              aria-label="Maximum price"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-slate-900 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          Apply Search &amp; Price
        </button>
      </form>

      {/* Categories */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
          Categories
        </h3>
        <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() =>
              updateParams({ category: null, subCategory: null })
            }
            className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-sm ${
              !currentCategory
                ? "bg-emerald-50 font-semibold text-emerald-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span>All Categories</span>
          </button>

          {categories.map((cat) => {
            const active =
              currentCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() =>
                  updateParams({
                    category: active ? null : cat.name,
                    subCategory: null,
                  })
                }
                className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-sm ${
                  active
                    ? "bg-emerald-50 font-semibold text-emerald-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span className="text-xs text-slate-400">{cat.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subcategories when category is selected */}
      {selectedCatObj && selectedCatObj.subCategories.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
            Subcategories ({selectedCatObj.name})
          </h3>
          <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
            {selectedCatObj.subCategories.map((sub) => {
              const active =
                currentSubCategory.toLowerCase() === sub.toLowerCase();
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() =>
                    updateParams({ subCategory: active ? null : sub })
                  }
                  className={`block w-full truncate rounded-md px-2 py-1 text-left text-xs capitalize ${
                    active
                      ? "bg-emerald-50 font-semibold text-emerald-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {sub.replace(/-/g, " ")}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Brands */}
      <div>
        <label
          htmlFor="brand-filter"
          className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Brand
        </label>
        <select
          id="brand-filter"
          value={currentBrand}
          onChange={(e) => updateParams({ brand: e.target.value || null })}
          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
}
