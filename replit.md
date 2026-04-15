# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## ShopLux eCommerce Design System (PayeeShop Theme)

**Brand**: ShopLux Market — full-stack eCommerce store matching the PayeeShop BigCommerce theme.

**Colors**:
- Primary amber: `#f5a623`
- Header/footer navy: `#1a2035`
- Hero red: `#d9534f`
- Page background: `#f4f4f4`
- Cards: white `#ffffff`

**Typography**: Open Sans (Google Fonts), imported in `index.html`

**Key UI Components**:
- `Navbar.tsx` — 2-row navbar: logo + search + WhatsApp CTA, then amber "SHOP BY CATEGORIES" pill + nav links + icon row
- `Footer.tsx` — Dark navy 4-column footer: About, Customer Service, Categories, Contact + Newsletter
- `ProductCard.tsx` — Clean white card with hover action buttons (wishlist/cart/eye), discount badges, star ratings
- `Home.tsx` — Full-width red hero banner, 5-col category cards with amber underlines, feature bars, product sections
- `Products.tsx` — PayeeShop-style sidebar (amber REFINE BY header, checkbox/radio filters, price range), breadcrumb bar, sort dropdown, grid/list toggle

**Database seeded data**:
- 5 categories: Electronics, Fashion, Home, Beauty, Sports
- 20 products across all categories with real Unsplash images
- Admin user: `admin@shoplux.com` / `admin123`

**Auth**: Base64 token (`userId:shoplux:timestamp`), SHA-256 password with salt `shoplux_salt`

**Workflows**:
- API Server: port defined by `PORT` env (default 8080)
- Frontend: Vite dev server on port from `PORT` env
