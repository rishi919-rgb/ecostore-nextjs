# EcoStore — Full-Stack Next.js E-Commerce Platform

EcoStore is a full-stack e-commerce web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth)**, and **Zustand**. It provides both a public customer **Storefront** and a protected **Admin Panel**.

---

## Features

### Storefront (User Side)
- **Home Page (ISR):** Hero banner, top categories, featured products, and new arrivals.
- **Product Catalog (ISR + Server Filtering):** Sidebar filters for category, subcategory, brand, price range, search query, sorting (`newest`, `price_asc`, `price_desc`, `rating`), and pagination.
- **Category Browsing:** `/categories` and nested `/categories/[...slug]` routes (e.g. `/categories/electronics`, `/categories/electronics/mobile`).
- **Product Details (SSG + ISR):** Multi-image view, variant selector, quantity selector, stock availability, Add to Cart, Wishlist toggle, Suspense-streamed customer reviews, and related products.
- **Shopping Cart (CSR + DB Sync):** Persisted in `localStorage` via Zustand for guests, automatically merged and synced with MongoDB upon login.
- **Wishlist:** Persisted via Zustand with add/remove toggles on product cards, product detail pages, and `/wishlist`.
- **Checkout (Cash on Delivery):** Protected checkout with React Hook Form + Zod validation, server-side price/stock verification, atomic stock decrement, and order confirmation page.
- **My Orders & Tracking:** Order list with status filters, detailed status timeline (`statusHistory`), customer order cancellation (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED`).
- **Verified Buyer Reviews:** Only customers with a `DELIVERED` order containing the product can post a review (one per user per product, editable/deletable by the author), automatically recalculating product ratings.

### Admin Panel (`/admin`)
- **Role-Protected Workspace:** Server layout + server-side checks inside every Server Action and Route Handler (`ADMIN` role required).
- **Dashboard (`/admin`):** MongoDB aggregation-powered order status counts, recent orders, low-stock inventory alerts (`stock <= 5`), total products/customers, and Suspense-streamed revenue ledger cards (**Today**, **Yesterday**, **This Week**, **Last Week**, **This Month**, **Total Net Revenue**, and 7-day daily chart).
- **Order Management (`/admin/orders`):** Defaults to **Pending** orders with status tabs, search by order number or customer email, pagination, and controlled status transitions showing only valid next actions.
- **Product CRUD (`/admin/products`):** Searchable/filterable product table, React Hook Form + Zod Add/Edit forms, image URLs, variants, stock, and safe delete (soft-deletes products referenced in orders).
- **Users & Reviews (`/admin/users`, `/admin/reviews`):** View customer accounts with order counts and moderate reviews with automatic rating recalculation.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, Lucide React icons
- **Database:** MongoDB with Mongoose
- **Authentication:** Auth.js (NextAuth v4) — Credentials (`bcryptjs`) + Google OAuth
- **Client State:** Zustand (`persist` middleware)
- **Forms & Validation:** React Hook Form, `@hookform/resolvers`, Zod
- **Backend:** Next.js Server Actions & App Router Route Handlers with a shared service layer

---

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   Required variables (see `.env.example`):
   - `MONGODB_URI` — MongoDB connection string (local MongoDB or MongoDB Atlas)
   - `AUTH_SECRET` / `NEXTAUTH_SECRET` — Random secret string for JWT signing
   - `NEXTAUTH_URL` — App base URL (`http://localhost:3000` in development)
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` — Google OAuth credentials (optional for Credentials login)
   - `STORE_NAME` — Store display name

3. **Seed the database:**
   Imports products from `backend/products.json` and creates test accounts:
   ```bash
   npm run seed
   ```
   To reset and re-seed products:
   ```bash
   npx tsx scripts/seed.ts --reset
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

---

## Test Login Credentials

Created automatically by `scripts/seed.ts`:

| Role     | Email                 | Password    |
| -------- | --------------------- | ----------- |
| Admin    | `admin@ecostore.com`  | `Admin@123` |
| Customer | `user@ecostore.com`   | `User@123`  |

---

## Order Status Transition Table

All transitions are defined once in `src/lib/order-status.ts` and enforced on the server using atomic conditional updates (`findOneAndUpdate({ _id, status: currentStatus }, ...)`):

| From               | To                 | Allowed Role(s) | Reason Required | Side Effects                              |
| ------------------ | ------------------ | --------------- | --------------- | ----------------------------------------- |
| `PENDING`          | `CONFIRMED`        | Admin           | No              | Appends `statusHistory`                   |
| `PENDING`          | `REJECTED`         | Admin           | Yes             | Restores product stock                    |
| `PENDING`          | `CANCELLED`        | User, Admin     | Yes             | Restores product stock                    |
| `CONFIRMED`        | `SHIPPED`          | Admin           | No              | Appends `statusHistory`                   |
| `CONFIRMED`        | `REJECTED`         | Admin           | Yes             | Restores product stock                    |
| `CONFIRMED`        | `CANCELLED`        | User, Admin     | Yes             | Restores product stock                    |
| `SHIPPED`          | `DELIVERED`        | Admin           | No              | Sets `deliveredAt`, records `SALE` entry  |
| `DELIVERED`        | `RETURN_REQUESTED` | User (<= 7d)    | Yes             | Checks 7-day window from `deliveredAt`    |
| `RETURN_REQUESTED` | `RETURNED`         | Admin           | Yes             | Restores stock, records `REFUND` entry    |
| `RETURN_REQUESTED` | `RETURN_REJECTED`  | Admin           | Yes             | Terminal status                           |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) allow no further transitions.

---

## Revenue Ledger Rules

Revenue is tracked in the `RevenueEntry` collection as an immutable ledger:
- **`DELIVERED`:** Creates a `SALE` entry with `+order.total` (COD payment collected upon delivery).
- **`RETURNED`:** Creates a `REFUND` entry with `-order.total`.
- **`PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`:** Do not affect revenue.
- Dashboard cards aggregate `RevenueEntry.amount` over local date-range boundaries (`src/lib/date-ranges.ts`):
  - **Today:** `00:00` today until now
  - **Yesterday:** `00:00` yesterday to `00:00` today
  - **This Week:** Monday `00:00` of the current week until now
  - **Last Week:** Full previous Monday–Sunday

---

## State Management Architecture (Zustand + DB Cart Sync)

- **Why Zustand for Cart & Wishlist:** Cart and wishlist state span unrelated routes (`/products`, `/products/[id]`, `/cart`, `/wishlist`, Navbar badge). Zustand provides lightweight, selector-based global state with `persist` middleware so guest carts survive browser refreshes in `localStorage`.
- **Why Local UI State Stays Local:** Form inputs, dropdown toggles, filter drawer visibility, and edit modals belong only to a single component subtree and stay in `useState` / React Hook Form.
- **Why No Context Provider Is Needed for Stores:** Zustand stores live outside the React component tree and subscribe components directly via hooks, avoiding unnecessary provider re-renders across the app.
- **Why Backend Product Data Is Not Stored as Source of Truth in Zustand:** Product catalog listings, stock, and prices are authoritative in MongoDB and served fresh via Server Components/ISR. At checkout, the server always reads the user's database `Cart` and recalculates prices and stock from MongoDB `Product` documents.
- **How Cart Sync Works Across Login/Logout:**
  1. Guest items live in `localStorage` with `ownerUserId: null`.
  2. Immediately after login, `CartSyncManager` detects `ownerUserId !== session.user.id` and pushes local items to `PUT /api/cart` (`mode: "merge"`).
  3. The server merges guest items with the user's saved MongoDB `Cart` (summing matching `product + variant` quantities capped at available stock, dropping inactive/deleted products) and returns the hydrated cart to replace the Zustand store.
  4. Subsequent cart changes while logged in update Zustand and persist directly to MongoDB (`mode: "replace"`).
  5. On logout, the local Zustand cart is cleared while the user's MongoDB cart remains saved for their next login.
