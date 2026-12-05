import Link from "next/link";
import { Routes } from "@/types/routes";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <img
              src="/images/logo.svg"
              alt="EcoStore"
              className="mb-3 h-8 w-auto"
            />
            <p className="text-sm text-slate-600">
              Full-stack Next.js e-commerce platform with Cash on Delivery,
              verified reviews, and real-time order tracking.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-900">
              Shop
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href={Routes.Products} className="hover:text-emerald-600">
                  All Products
                </Link>
              </li>
              <li>
                <Link href={Routes.Categories} className="hover:text-emerald-600">
                  Categories
                </Link>
              </li>
              <li>
                <Link href={Routes.Cart} className="hover:text-emerald-600">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href={Routes.Wishlist} className="hover:text-emerald-600">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-900">
              Account
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href={Routes.Orders} className="hover:text-emerald-600">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href={Routes.Account} className="hover:text-emerald-600">
                  Profile
                </Link>
              </li>
              <li>
                <Link href={Routes.Login} className="hover:text-emerald-600">
                  Login
                </Link>
              </li>
              <li>
                <Link href={Routes.Register} className="hover:text-emerald-600">
                  Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-900">
              Company
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href={Routes.About} className="hover:text-emerald-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href={Routes.Contact} className="hover:text-emerald-600">
                  Contact
                </Link>
              </li>
              <li>
                <Link href={Routes.Terms} className="hover:text-emerald-600">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} EcoStore. Built with Next.js App
          Router, MongoDB &amp; Mongoose.
        </div>
      </div>
    </footer>
  );
}
