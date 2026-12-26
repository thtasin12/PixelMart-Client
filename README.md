# PixelMart Client

Frontend web application for **PixelMart**, a full-stack, multi-vendor digital product marketplace built with Next.js (App Router), React, TypeScript, Tailwind CSS, and Better Auth.

This repository contains the client application only. It connects to the PixelMart Express API (`pixelmart-server`) via Next.js `/api/*` rewrites so authentication cookies work cleanly on the same origin.

## Production URLs

| Service | URL |
| --- | --- |
| **Frontend (Vercel)** | https://pixel-mart-client-bay.vercel.app |
| **Backend API (Render)** | https://pixelmart-server-1-cv7c.onrender.com |
| **REST API Base Path** | `/api/v1` |
| **Auth Base Path** | `/api/auth` |
| **Backend Liveness Probe** | https://pixelmart-server-1-cv7c.onrender.com/api/v1/health/live |
| **Backend Readiness Probe** | https://pixelmart-server-1-cv7c.onrender.com/api/v1/health/ready |

## Table of Contents

- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Roles and Capabilities](#roles-and-capabilities)
- [Screenshots](#screenshots)
- [Project Architecture](#project-architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Production Build and Start](#production-build-and-start)
- [Backend API Connection](#backend-api-connection)
- [Authentication and Google OAuth](#authentication-and-google-oauth)
- [Stripe Checkout Integration Overview](#stripe-checkout-integration-overview)
- [Deploying to Vercel](#deploying-to-vercel)
- [Troubleshooting](#troubleshooting)

## Main Features

- **Marketplace Storefront:** Featured and trending products, featured creators, category shortcuts, and a curated homepage.
- **Catalog Discovery:** Keyword search, category filtering, price/rating/file-type filtering, sorting (`newest`, `price_asc`, `price_desc`, `best_selling`), and pagination.
- **AI Product Finder:** Conversational assistant backed by `POST /api/v1/ai/chat` (requires authentication; uses Gemini when configured on the backend, with catalog keyword fallback).
- **Cart & Checkout:** Client-side cart stored in `localStorage` (`pixelmart-cart-v1`, up to 20 unique products), order preview, and Stripe Checkout redirection.
- **Role-Aware Navigation:** Header dynamically adapts links based on authentication state, role, and pending Seller application status, with a single `Dashboard` button for signed-in users.
- **Seller Application & Product Submission:** Guided `/become-a-seller` flow with role-aware status views, optional comma-separated preview image URLs, and a private file upload zone supporting drag-and-drop, immediate type/size validation (max 250 MB), and remove/change controls.
- **Light & Dark Mode:** Theme switcher powered by `next-themes` and semantic CSS tokens in `app/globals.css`.
- **Contact & Legal Pages:** Contact form (`POST /api/v1/contact`), About, Privacy Policy, and Terms & Conditions pages.

## Technology Stack

| Category | Packages / Tools |
| --- | --- |
| Framework | Next.js `16.5.3` (App Router, Turbopack, Cache Components, Partial Prefetching) |
| UI & Language | React `19.3.1`, TypeScript `5.9.3` |
| Styling | Tailwind CSS `4`, `tw-animate-css`, `class-variance-authority`, `tailwind-merge` |
| Auth Client | `better-auth` (`createAuthClient` from `better-auth/react`) |
| UI Primitives & Icons | `@radix-ui/react-label`, `@radix-ui/react-slot`, `@base-ui/react`, `lucide-react`, `@heroicons/react`, `react-icons` |
| Theme & Feedback | `next-themes`, `sonner` |
| Linting | ESLint `10` with `eslint-config-next` |

> **Note:** `package.json` also lists `@tanstack/react-query`, `@tanstack/react-table`, `@tiptap/react`, `axios`, `chart.js`, `date-fns`, `motion`, `react-chartjs-2`, `react-dropzone`, `react-hook-form`, and `react-hot-toast`, though the current active pages primarily use `fetch` (`lib/api.ts`), native React state/forms, `sonner`, and CSS-based dashboard charts.

## Roles and Capabilities

| Role | Dashboard Route | Key Capabilities |
| --- | --- | --- |
| **Buyer** | `/dashboard/buyer` | Browse & purchase products via Stripe Checkout, view order history, download paid files from private storage, create/edit/delete reviews on purchased products, apply to become a Seller (`/become-a-seller`), update profile. |
| **Seller** | `/dashboard/seller` | Submit digital products (start as `pending` until Admin approval), upload private files (ZIP, PDF, PNG, JPG, JPEG, WEBP, SVG up to 250 MB), edit or archive listings, track sales & earnings (90% net / 10% platform commission), view product reviews, update store profile. |
| **Admin** | `/dashboard/admin` | View platform overview metrics, manage users (roles & active/blocked status), approve or reject Seller applications, moderate/delete products, monitor orders and Stripe payment references, moderate reviews with audit reasons, manage Admin profile, password, password bootstrap, and active sessions. |

## Screenshots

No verified application screenshots are currently committed to this repository. Screenshots can be added under `public/` and linked here once captured from a running instance.

## Project Architecture

```text
pixelmart-client/
├── app/
│   ├── layout.tsx                   # Root layout (ThemeProvider, SiteHeader, SiteFooter, Toaster)
│   ├── globals.css                  # Light/dark theme tokens and utility classes
│   ├── page.tsx                     # Homepage storefront
│   ├── about/page.tsx               # Editorial About page
│   ├── become-a-seller/page.tsx     # Role-aware Seller application & status page
│   ├── cart/page.tsx                # LocalStorage shopping cart
│   ├── checkout/                    # Checkout form & payment result pages
│   │   ├── page.tsx
│   │   ├── success/page.tsx
│   │   ├── cancelled/page.tsx
│   │   └── failed/page.tsx
│   ├── contact/page.tsx             # Contact form
│   ├── creators/[id]/page.tsx       # Public creator storefront
│   ├── explore/page.tsx             # Searchable, filterable catalog
│   ├── login/page.tsx               # Email/password & Google OAuth login
│   ├── register/page.tsx            # Buyer account registration
│   ├── profile/page.tsx             # Redirects to /dashboard/buyer/profile
│   ├── products/[slug]/page.tsx     # Public product detail & reviews
│   ├── privacy/page.tsx             # Privacy policy
│   ├── terms/page.tsx               # Terms & conditions
│   ├── unauthorized/page.tsx        # 403 access denied page
│   └── dashboard/
│       ├── layout.tsx               # Shared role-based sidebar layout
│       ├── page.tsx                 # Redirects to /dashboard/{role}
│       ├── buyer/                   # overview, purchases, reviews, profile
│       ├── seller/                  # overview, products, products/add, sales, earnings, reviews, profile
│       └── admin/                   # overview, users, sellers, products, orders, payments, reviews, profile, security
├── components/                      # Feature components and shadcn/Radix UI primitives (ui/)
├── hooks/
│   ├── use-auth.ts                  # Better Auth session hook wrapper
│   └── use-cart.ts                  # LocalStorage cart hook
├── lib/
│   ├── api.ts                       # Credentials-aware fetch wrapper (apiFetch)
│   ├── auth-client.ts               # Better Auth client instance
│   ├── auth-redirect.ts             # Safe next-path & role-based redirect helpers
│   ├── product-upload.ts            # Preview URL & digital file validation helpers
│   └── utils.ts                     # Tailwind class merge helper (cn)
└── next.config.ts                   # /api/* rewrite proxy to API_INTERNAL_URL
```

## Prerequisites

- **Node.js** 20+ (compatible with Next.js 16)
- **npm** (included with Node.js)
- A running instance of **`pixelmart-server`** (local or deployed)

## Installation

Open PowerShell in the `pixelmart-client` directory:

```powershell
git clone <your-pixelmart-client-repo-url>
Set-Location pixelmart-client
npm install
```

## Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and configure the variables below:

```powershell
Copy-Item .env.example .env.local
```

| Variable | Visibility | Required | Description | Example |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Public (browser) | No (default: `/api/v1`) | Base path used by `apiFetch()` in `lib/api.ts`. Keep `/api/v1` so requests stay same-origin via the Next.js rewrite proxy. | `/api/v1` |
| `NEXT_PUBLIC_AUTH_URL` | Public (browser) | No (default: `http://localhost:3000`) | Frontend origin passed to Better Auth's `createAuthClient()` in `lib/auth-client.ts`. Must match your deployed frontend origin in production. | `http://localhost:3000` (dev)<br>`https://pixel-mart-client-bay.vercel.app` (prod) |
| `API_INTERNAL_URL` | Server-only (build/runtime) | No (default: `http://localhost:4000`) | Backend origin used by `next.config.ts` to rewrite `/api/:path*` to `${API_INTERNAL_URL}/api/:path*`. Omit any trailing slash. | `http://localhost:4000` (dev)<br>`https://pixelmart-server-1-cv7c.onrender.com` (prod) |

> **Security note:** Never place database URIs, Stripe secrets, Gemini keys, or OAuth client secrets in `pixelmart-client`. Those belong strictly in `pixelmart-server`.

## Local Development

1. Start `pixelmart-server` first on `http://localhost:4000` (see the backend README).
2. Ensure `.env.local` points `API_INTERNAL_URL` to `http://localhost:4000` and `NEXT_PUBLIC_AUTH_URL` to `http://localhost:3000`.
3. Start the Next.js dev server:

```powershell
npm run dev
```

Open http://localhost:3000.

### Available npm Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `next dev` | Start local development server with hot reload. |
| `npm run build` | `next build` | Create an optimized production build. |
| `npm run start` | `next start` | Serve the production build locally. |
| `npm run lint` | `eslint` | Run ESLint checks. |

## Production Build and Start

```powershell
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

## Backend API Connection

`next.config.ts` proxies all frontend `/api/*` requests to the backend:

```ts
async rewrites() {
  return [
    {
      source: "/api/:path*",
      destination: `${apiOrigin}/api/:path*`,
    },
  ];
}
```

Because `apiFetch()` uses `credentials: "include"` and defaults to `/api/v1`, both REST calls (`/api/v1/*`) and Better Auth calls (`/api/auth/*`) stay same-origin from the browser's perspective. This avoids cross-site cookie issues with `httpOnly`, `sameSite: "lax"` session cookies in both development and production.

## Authentication and Google OAuth

- **Email & Password:** New registrations on `/register` create `buyer` accounts (password must be 6–128 characters with at least one uppercase and one lowercase letter). After login on `/login`, the client verifies a fresh session via `authClient.getSession({ query: { disableCookieCache: true }, fetchOptions: { cache: "no-store" } })`, validates any `next` parameter against auth loops and incompatible role routes, and navigates with a full page load (`window.location.replace`).
- **Google OAuth:** Triggered with `authClient.signIn.social({ provider: "google", callbackURL })`, defaulting to `/dashboard`, which routes the authenticated user to `/dashboard/admin`, `/dashboard/seller`, or `/dashboard/buyer`.
  - OAuth credentials (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) are configured only on `pixelmart-server`.
  - Ensure `CLIENT_ORIGIN` on the backend includes your frontend URL (`http://localhost:3000` locally, `https://pixel-mart-client-bay.vercel.app` in production).
- **Route Protection:** `ProtectedPage` checks `useAuth()` (including `isRefetching`) and performs a fresh server-backed `getSession()` verification before redirecting to `/login` or `/unauthorized`.

## Stripe Checkout Integration Overview

1. A signed-in Buyer selects approved products from `/cart` and reviews the order on `/checkout`.
2. Submitting the form sends `POST /api/v1/payments/checkout`. The backend validates products, checks duplicate ownership, calculates totals and commission server-side, creates a `pending` order, and returns a Stripe Checkout URL (`https://checkout.stripe.com/...`).
3. The client verifies the protocol and hostname before redirecting the browser to Stripe Checkout.
4. After Stripe redirects back to `/checkout/success`, `/checkout/cancelled`, or `/checkout/failed`, `PaymentResult` never trusts the return URL alone. It calls `GET /api/v1/payments/orders/:orderId/status` (or `POST .../cancel` on cancellation) and polls up to 5 times while status is `pending`.
5. Paid downloads are served exclusively from `/api/v1/storage/download/:productId` after server-side payment verification.

## Deploying to Vercel

1. Push `pixelmart-client` to a GitHub repository and import it into **Vercel**.
2. Keep the default **Next.js** framework preset.
3. Configure **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_API_BASE_URL` = `/api/v1`
   - `NEXT_PUBLIC_AUTH_URL` = `https://pixel-mart-client-bay.vercel.app`
   - `API_INTERNAL_URL` = `https://pixelmart-server-1-cv7c.onrender.com`
4. Deploy.
5. On `pixelmart-server` (Render), make sure `CLIENT_ORIGIN` and `PUBLIC_APP_URL` include `https://pixel-mart-client-bay.vercel.app`.

## Troubleshooting

- **Login succeeds but bounces back to `/login`:** Verify `API_INTERNAL_URL` points to the running backend (no trailing slash), `NEXT_PUBLIC_AUTH_URL` matches the exact browser origin, and the backend `CLIENT_ORIGIN` includes that origin.
- **API calls return 404 or network errors:** Confirm the backend is running and reachable at `${API_INTERNAL_URL}/api/v1/health/live`. Restart `npm run dev` after editing `.env.local` or `next.config.ts`.
- **Google sign-in fails:** Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set on the backend and that the authorized redirect URI in Google Cloud Console matches `${BETTER_AUTH_URL}/api/auth/callback/google`.
- **Seller promoted by Admin still sees Buyer access:** Admin approval invalidates existing Buyer sessions; log out and log in again so a fresh Seller session cookie is issued.
- **Checkout returns 503:** Configure `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` on the backend.
- **Downloads fail on production:** Verify the backend's local storage setup (see the backend README troubleshooting section regarding ephemeral filesystems on Render).
