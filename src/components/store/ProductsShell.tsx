"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

/**
 * Client wrapper around server-rendered product listing/detail content (`children`),
 * providing a responsive mobile drawer toggle for the filter sidebar.
 */
export default function ProductsShell({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileFilters((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm"
        >
          {showMobileFilters ? (
            <>
              <X className="h-4 w-4" />
              Hide Filters
            </>
          ) : (
            <>
              <SlidersHorizontal className="h-4 w-4" />
              Show Filters
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div
          className={`${
            showMobileFilters ? "block" : "hidden"
          } lg:col-span-1 lg:block`}
        >
          {sidebar}
        </div>
        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}
