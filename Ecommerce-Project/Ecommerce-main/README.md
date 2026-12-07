<div align="center">
  <img src="docs/kora-header.svg" alt="Kora & Loom" width="100%" />
</div>

<p align="center">
  <img src="docs/section-divider.svg" alt="" width="100%" />
</p>

# Kora & Loom — Full-Stack Next.js E-Commerce Storefront & Admin Console

**Kora & Loom** is a full-stack contemporary apparel storefront and operations console built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth)**, and **Zustand**.

---

## Implemented Features

### Storefront (`/`, `/products`, `/categories`, `/inspect`, `/cart`)
- **Editorial Home & Curated Catalog**: Featured pieces, new arrivals, department bento grid, and a 130+ item catalog across curated Indian labels (`Veirdo`, `Powerlook`, `The Bear House`, `Snitch`, `Blue Island`, `Bonkers Corner`, `SASSAFRAS`) and categories (`shirting`, `outerwear`, `knitwear`, `tailoring`, `womenswear`, `accessories`).
- **Product Discovery & Filtering (`/products`)**: Server-side pagination with windowed controls, search, sorting (`newest`, `price_asc`, `price_desc`, `rating`), and sidebar filters for category, subcategory, brand, and price range.
- **Department & Subcategory Browsing (`/categories`, `/categories/[...slug]`)**: Dynamic ISR pages for browsing any department or nested subcategory (e.g., `/categories/shirting/shirts`, `/categories/accessories/caps`).
- **Studio Loupe (`/inspect`)**: Interactive garment loupe with zoom magnification, fabric notes, and live stock availability.
- **Product Details (`/products/[id]`)**: SSG (`generateStaticParams`) + ISR (`60s`), multi-image zoom gallery, variant selector, quantity stepper, out-of-stock guards, wishlist toggle, and `<Suspense>` boundaries for verified-buyer reviews and related products.
- **Shopping Bag (`/cart`)**: Guest cart persisted in `localStorage` via Zustand (`persist`), free-shipping progress meter (`₹999` threshold), live navbar count badge, quantity controls, and automatic MongoDB cart merge upon login (`PUT /api/cart`).
- **Informational Pages**: `/about`, `/contact`, and `/terms` (Static).

### Customer Account (`/account`, `/orders`, `/wishlist`, `/checkout`)
- **Authentication (`/login`, `/register`)**: Auth.js with Credentials (`bcryptjs`-hashed passwords) and Google OAuth, JWT session callbacks carrying `id` and `role`, and layout-level route protection.
- **Profile (`/account`)**: Account dossier displaying member details, role badge, order count, wishlist link, and verified review count.
- **Wishlist (`/wishlist`)**: Persistent saved-pieces gallery with quick view and remove actions.
- **Cash on Delivery Checkout (`/checkout`)**: React Hook Form + Zod address validation; server-side `placeOrderAction` reads the database cart, verifies active status and stock, computes totals on the server, creates a `PENDING` order, decrements product stock, clears the database cart, and redirects to `/orders/[id]/success` (where the local Zustand cart clears).
- **Order Tracking & Self-Service (`/orders`, `/orders/[id]`)**: Status filtering (`All`, `Active`, `Delivered`, `Cancelled`, `Returns`), detailed order view with `statusHistory` timeline, pre-shipping order cancellation (`PENDING` / `CONFIRMED`), and 7-day post-delivery return requests (`DELIVERED`).
- **Verified Buyer Reviews**: Only customers with a `DELIVERED` order containing the product can create, edit, or delete their review (one review per user per product), automatically recalculating product `rating` and `numReviews`.

### Admin Operations Console (`/admin`)
- **Distinct Operations UI**: Dark obsidian-navy sidebar + cool slate workspace visually separated from the alabaster/emerald storefront.
- **Dashboard (`/admin`)**: Server-side MongoDB aggregation (`countDocuments`, `$match`, `$group`) for order pipeline metrics, **Revenue Ledger** cards (**Today**, **Yesterday**, **This Week**, **Last Week**, **All-Time Net**) inside `<Suspense>`, **7-Day Revenue Pulse** chart, recent orders, and low-stock alerts (`stock <= 5`).
- **Orders Management (`/admin/orders`, `/admin/orders/[id]`)**: Opens on `PENDING` orders by default, status tabs, search by order number, customer name, or customer email, pagination, and controlled action buttons showing only valid next transitions.
- **Products Management (`/admin/products`, `/new`, `/[id]/edit`)**: Search, category filters, pagination, React Hook Form + Zod create/edit forms, soft-delete archival (`isActive: false`) when linked to existing orders, and on-demand `revalidatePath()` updates.
- **Users & Reviews (`/admin/users`, `/admin/reviews`)**: Customer directory with order counts and moderation controls for removing reviews with automatic rating recalculation.

### Backend Architecture & APIs
- **Route Handlers**: `/api/auth/[...nextauth]`, `/api/products`, `/api/products/[id]` (`GET`, `PUT`, `PATCH`, `DELETE`), `/api/products/[id]/reviews` (`GET`), `/api/cart` (`GET`, `PUT`), `/api/orders` (`GET`), `/api/orders/[id]` (`GET`), and `/api/admin/stats` (`GET`).
- **Shared Service & Action Layer**: Business logic in `backend/services/` (`product.service.ts`, `order.service.ts`, `cart.service.ts`, `review.service.ts`, `stats.service.ts`) and Server Actions in `backend/actions/` enforcing authentication, role checks, ownership, and Zod validation on every mutation.
- **Mongoose Models**: `User`, `Product`, `Cart`, `Order`, `Review`, and `RevenueEntry` in `backend/models/` with cached database connections (`backend/lib/mongodb.ts`).

---

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database**: MongoDB with Mongoose (`backend/models/*`)
- **Authentication**: NextAuth (Credentials + Google OAuth) with JWT & role-based session callbacks
- **State Management**: Zustand (`persist` middleware)
- **Forms & Validation**: React Hook Form, `@hookform/resolvers`, Zod, Server Actions

---

## Setup & Running Locally

1. **Install dependencies** inside `frontend/`:
   ```bash
   cd frontend
   npm install
   ```
2. **Configure environment variables**: copy `frontend/.env.example` to `frontend/.env.local` and fill in your values:
   - `MONGODB_URI` — MongoDB Atlas or local MongoDB connection string
   - `AUTH_SECRET` — random secret for Auth.js JWT signing
   - `AUTH_GOOGLE_ID` — Google OAuth Client ID (optional for Google login)
   - `AUTH_GOOGLE_SECRET` — Google OAuth Client Secret (optional for Google login)
3. **Seed the database** (creates products from `backend/data/product.json` + test admin & customer users):
   ```bash
   cd frontend
   npm run seed
   ```
4. **Run the development server**:
   ```bash
   cd frontend
   npm run dev
   ```

### Test Accounts (Seeded)
- **Admin**: `admin@koraandloom.test` / `Admin@123`
- **Customer**: `user@koraandloom.test` / `User@123`

---

## Order Status Transition Table

<p align="center">
  <img src="docs/order-flow.svg" alt="Order Status &amp; Revenue Ledger Flow" width="100%" />
</p>

Enforced on both the server (`backend/lib/order-status.ts`) and UI:

| From               | To                 | Allowed Role      | Notes / Rules                                   |
| ------------------ | ------------------ | ----------------- | ----------------------------------------------- |
| `PENDING`          | `CONFIRMED`        | `ADMIN`           | Accepts the order                               |
| `PENDING`          | `REJECTED`         | `ADMIN`           | Requires reason; restores stock                 |
| `PENDING`          | `CANCELLED`        | `USER` or `ADMIN` | Requires reason; restores stock                 |
| `CONFIRMED`        | `SHIPPED`          | `ADMIN`           | Handed to courier                               |
| `CONFIRMED`        | `REJECTED`         | `ADMIN`           | Requires reason; restores stock                 |
| `CONFIRMED`        | `CANCELLED`        | `USER` or `ADMIN` | Requires reason; restores stock                 |
| `SHIPPED`          | `DELIVERED`        | `ADMIN`           | Sets `deliveredAt`, records `SALE`              |
| `DELIVERED`        | `RETURN_REQUESTED` | `USER`            | Within 7 days of `deliveredAt`; requires reason |
| `RETURN_REQUESTED` | `RETURNED`         | `ADMIN`           | Restores stock; records `REFUND`                |
| `RETURN_REQUESTED` | `RETURN_REJECTED`  | `ADMIN`           | Requires reason                                 |

Terminal statuses: `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Rules

Revenue is tracked in the `RevenueEntry` ledger collection:
- **`DELIVERED`** → creates a `SALE` entry with `+order.total`.
- **`RETURNED`** → creates a `REFUND` entry with `-order.total`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do not count as revenue (Cash on Delivery).
- Dashboard cards aggregate `RevenueEntry` documents by `createdAt` for **Today**, **Yesterday**, **This Week** (Monday 00:00 → now), and **Last Week** (previous Monday–Sunday) via `backend/lib/date-ranges.ts`.

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist state need to persist in `localStorage` for guest shoppers across refreshes and be readable anywhere in the client UI (e.g., Navbar badge, `ProductCard`, `ProductDetailClient`, `/cart`, `/wishlist`) without prop-drilling or wrapping the tree in React Context state.
- **Why No Custom Context Provider Is Needed**: Zustand stores are module-level hooks (`useCartStore`, `useWishlistStore`), so components subscribe directly to only the slices they need. (`CartSyncProvider` only listens to NextAuth session transitions to sync the cart with MongoDB and clear local state on logout.)
- **Why Local UI State Stays Local**: Ephemeral UI state such as search bar toggles, mobile drawer open/close, selected variant before adding to cart, and form input errors stay in local component `useState` / React Hook Form.
- **Why Backend Data Is the Source of Truth**: Product catalog, prices, stock, and orders live in MongoDB. For logged-in users, `Cart` in MongoDB is the source of truth: on login, `localStorage` guest items are merged into MongoDB via `PUT /api/cart` (`action: "merge"`), and checkout always reads items, prices, and stock directly from MongoDB on the server. On logout, the local Zustand cart is cleared while the user's database cart remains preserved.
