"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ArrowLeft,
  Box,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, exact: false },
  { href: "/admin/products", label: "Products", icon: Box, exact: false },
  { href: "/admin/users", label: "Users", icon: Users, exact: false },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, exact: false },
];

export default function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const clearCart = useCartStore((s) => s.clearCart);
  const setOwnerUserId = useCartStore((s) => s.setOwnerUserId);

  const handleLogout = async () => {
    clearCart();
    setOwnerUserId(null);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <aside className="flex w-full flex-col justify-between bg-slate-900 text-slate-100 md:w-64 md:min-h-screen md:shrink-0">
      <div>
        <div className="border-b border-slate-800 px-6 py-5">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Admin
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              EcoStore HQ
            </span>
          </Link>
          <p className="mt-2 truncate text-xs text-slate-400">
            {adminName} ({adminEmail})
          </p>
        </div>

        <nav className="space-y-1 p-4">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-800 p-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-rose-400 transition hover:bg-slate-800 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
