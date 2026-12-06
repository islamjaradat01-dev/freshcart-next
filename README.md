# FreshCart (Next.js + TypeScript)

E-commerce app for the Route Academy front-end final project, built on the [Route E-commerce API](https://ecommerce.routemisr.com).

## Tech stack

| Concept | Where |
| --- | --- |
| **Next.js 15 App Router** (Server Components, layouts, route groups, `loading` / `error` / `not-found`) | `src/app` |
| **TypeScript** (strict) | everywhere, API types in `src/types` |
| **NextAuth** (Credentials provider, JWT session) | `src/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts` |
| **Route protection** with middleware | `src/middleware.ts` |
| **React Hook Form + Zod** on every form | schemas in `src/lib/schemas.ts`, forms in `src/components/**` |
| **Server Actions** (`"use server"`, Zod re-validation, `revalidatePath`) | `src/actions/*.actions.ts` |
| Server-side data fetching with caching | `src/services/catalog.ts` (cached 5 min), `src/services/user.ts` (no-store) |
| Context API (cart badge, wishlist) | `src/context` |
| Tailwind CSS, Swiper, react-hot-toast, react-icons | UI |

## Features

- Auth: login, register, forgot password (email → 6-digit code → new password), change password, update profile
- Home, products (pagination + sort), product details (gallery, reviews CRUD, related products)
- Search with filters (keyword, categories, brand, price)
- Categories + category details (subcategories + products), brands + brand details
- Cart: add, update quantity, remove, clear, apply coupon
- Wishlist: add, remove, move to cart
- Addresses: add, remove, choose at checkout
- Checkout: cash on delivery or online payment with Stripe (test card `4242 4242 4242 4242`)
- Orders page (`/allorders`)

## How the login works

1. `LoginForm` validates with Zod (React Hook Form) and calls `signIn("credentials")`.
2. NextAuth runs `authorize()` on the server: Zod again → `POST /auth/signin`.
3. The API token is saved **inside the encrypted NextAuth JWT cookie**. It is never sent to the browser (`session` only exposes id, name, email, role).
4. Server Actions and services read the token with `getUserToken()` (`src/lib/get-token.ts`) and send it as the `token` header.
5. `middleware.ts` redirects guests away from `/cart`, `/checkout`, `/wishlist`, `/allorders`, `/profile`, and logged-in users away from the auth pages.

## Run locally

```bash
npm install
cp .env.example .env.local   # then put a long random value in NEXTAUTH_SECRET
npm run dev                  # http://localhost:3000
```

On Windows PowerShell use `npm.cmd` instead of `npm` if scripts are blocked.

## Deploy on Vercel

Add these environment variables in the Vercel project settings:

- `NEXTAUTH_SECRET`: a long random string
- `NEXTAUTH_URL`: your Vercel URL, for example `https://your-app.vercel.app`
