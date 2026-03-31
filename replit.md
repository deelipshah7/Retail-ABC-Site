# ABC Retailer Workspace

## Overview

Full-stack Australian grocery retail website (like Coles/Woolworths) with customer-facing storefront and admin panel.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + TypeScript (.tsx), Tailwind CSS, shadcn/ui
- **API framework**: Express 5 (Node.js)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: JWT tokens via bcryptjs + jsonwebtoken
- **Routing (frontend)**: wouter
- **Build**: esbuild (API), Vite (frontend)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── abc-store/          # React+Vite frontend (customer + admin)
│   └── api-server/         # Express API server
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema (PostgreSQL via Drizzle)

- `users` — customers and admins (role: customer|admin)
- `categories` — product categories
- `products` — products with price, quantity, imageUrl, categoryId
- `orders` — customer orders with delivery address
- `order_items` — individual items within an order
- `feedback` — customer feedback with optional rating
- `reports` — customer reports/complaints
- `faq` — FAQ items for the FAQ page
- `promotions` — homepage promotional banners

## Customer Features

- Homepage with promotional banners and product grid
- Product search (5 per row)
- Product detail page with recommendations
- Sliding cart panel (right-side, blurred background)
- User authentication (register/login)
- Profile: My Details, Change Credentials, FAQ, Feedback, Report
- Checkout: delivery address (pre-fills from last order), card validation, order confirmation

## Admin Features (route: /admin)

- Admin login (email: admin@abc.com.au, password: admin123)
- Product management (add/edit/delete with photo, category, description, price, quantity)
- Category management (add/remove)
- Stock overview (with real-time quantities)
- User reports viewer
- User feedback viewer
- Promotional banners management

## Default Admin Credentials

- Email: `admin@abc.com.au`
- Password: `admin123`

## API Routes

All routes are under `/api`:
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/update-profile`
- `GET /categories`, `POST /categories`, `DELETE /categories/:id`
- `GET /products`, `POST /products`, `GET /products/:id`, `PUT /products/:id`, `DELETE /products/:id`
- `GET /products/:id/recommendations`
- `GET /orders`, `POST /orders`, `GET /orders/last-address`
- `POST /users/feedback`, `POST /users/report`, `GET /users/faq`
- `POST /admin/login`, `GET /admin/users`, `GET /admin/reports`, `GET /admin/feedback`, `GET /admin/stock`
- `GET /promotions`, `POST /promotions`, `DELETE /promotions/:id`

## TypeScript & Composite Projects

- Root `tsconfig.json` is a solution file for libs only, used by `tsc --build`
- Run `pnpm run typecheck` for full project typecheck

## Key Commands

- `pnpm --filter @workspace/api-server run dev` — run API server
- `pnpm --filter @workspace/abc-store run dev` — run frontend
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks
- `pnpm --filter @workspace/db run push` — sync DB schema
