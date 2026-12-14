# Skip the Queue

A QR-based dine-in ordering prototype. Customers can open a table-specific menu, browse and filter dishes, build a cart, and place an order. Restaurant owners have a dashboard for menu items, tables/QR codes, and order status.

The app has a React/Vite client and an Express API backed by PostgreSQL through Drizzle ORM. It is configured for a Replit autoscale deployment, but this repository does not identify a verified live URL.

> **Prototype security notice:** The current code includes a seeded owner account with a development credential and a fallback JWT signing secret. Payment creation can return a mock order when Razorpay keys are absent, and payment verification skips signature checking when the Razorpay secret is absent. The order-by-ID route is unauthenticated and can expose order/customer fields; the payment-verification route also lacks auth middleware. Do not deploy with these defaults or use real customer/payment data before reviewing and fixing these controls. The default credential is intentionally not reproduced here.

## Customer and owner flows

- Open a menu directly or through a table QR route (`/table/:qrCodeId`).
- Browse database-backed menu items by category, search text, or vegetarian type.
- Add items to a client-side cart, then check out for the selected table.
- Sign up or log in; the API hashes passwords with bcrypt and returns a JWT, which the client stores in local storage.
- Select cash or online checkout. Online checkout calls the Razorpay-related API routes; configure valid keys and review the verification behavior before treating any payment as real.
- Owners can view orders, change order status, manage menu items and tables, and generate table QR codes.

## Architecture

```mermaid
flowchart LR
  customer[Customer browser] --> react[React client\nWouter and TanStack Query]
  owner[Owner browser] --> react
  react --> api[Express API]
  react --> cart[Cart and auth contexts\nlocal storage]
  api --> routes[Auth, menu, order, payment, table routes]
  routes --> storage[DatabaseStorage]
  storage --> drizzle[Drizzle ORM]
  drizzle --> postgres[(PostgreSQL)]
  routes --> qr[QR code generator]
  routes --> razorpay[Razorpay API\nwhen configured]
  schema[shared/schema.ts] --> routes
  schema --> drizzle
```

`server/index.ts` creates the Express HTTP server, records the raw JSON body, registers API routes, then serves Vite middleware in development or the built client in production. `server/routes.ts` seeds menu items and an owner account on startup, defines the API and JWT/owner middleware, and calls the storage adapter. `server/storage.ts` implements the database operations. The client routes menu, table QR, checkout, order success, customer auth, and owner dashboard views.

## Technology

- Node.js 20 (Replit configuration), TypeScript, React 18, Vite 7
- Express 5 and Wouter
- PostgreSQL, `pg`, Drizzle ORM, Drizzle Kit
- JWT (`jsonwebtoken`) and bcrypt
- Razorpay SDK and checkout script, QR generation with `qrcode`
- TanStack Query, React Context, Tailwind CSS, Radix UI components

## Run locally

Requirements: Node.js and PostgreSQL. Set `DATABASE_URL` to a database connection string and set a strong, random `SESSION_SECRET` before starting; the source currently falls back to an unsafe built-in signing key if it is missing. Do not expose database or Razorpay secrets in client-side code.

```sh
npm install
export DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE"
export SESSION_SECRET="replace-with-a-long-random-secret"
npm run db:push
npm run dev
```

On Windows PowerShell, set the environment variables in the current shell and launch the dev entry point directly because the `dev` package script uses POSIX inline environment syntax:

```powershell
$env:DATABASE_URL = "postgresql://USER:PASSWORD@HOST/DATABASE"
$env:SESSION_SECRET = "replace-with-a-long-random-secret"
$env:NODE_ENV = "development"
npx tsx server/index.ts
```

The server defaults to port `5000`; set `PORT` to override it. `npm run db:push` applies `shared/schema.ts` to the configured PostgreSQL database. Startup seeds sample menu entries and a default owner user if one is not already present. Replace or remove the seeded development owner account and fallback secret before any deployment.

To build and run the production bundle:

```sh
npm run build
NODE_ENV=production node dist/index.cjs
```

On PowerShell, set `$env:NODE_ENV = "production"` before running `node dist/index.cjs`. The Replit configuration builds with `npm run build` and starts the same bundle.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server with Vite middleware (POSIX environment syntax) |
| `npm run build` | Build client assets and bundle the Node server |
| `npm start` | Start the production bundle (POSIX environment syntax) |
| `npm run check` | TypeScript check |
| `npm run db:push` | Push Drizzle schema to PostgreSQL |

There is no test script or checked-in automated test suite in the current repository.

## API areas

- `/api/auth` — signup, login, current user.
- `/api/menu` — list and manage menu items.
- `/api/orders` — create orders and manage order status/payment fields.
- `/api/payment` — create and verify Razorpay orders.
- `/api/tables` — list/manage restaurant tables, find a table by QR ID, and generate QR images.

See `server/routes.ts` and `shared/schema.ts` for the exact route behavior and data shapes. Route protections vary; do not infer that every order or payment endpoint is private from the route group name.

## Repository layout

```text
client/src/          React pages, contexts, and UI components
server/              Express bootstrap, route handlers, storage, and static serving
shared/schema.ts     Drizzle tables and Zod request schemas
script/build.ts      Vite client build and esbuild server bundle
drizzle.config.ts     Drizzle Kit configuration
.replit              Node/PostgreSQL and Replit deployment configuration
```

## License

`package.json` declares MIT. A separate LICENSE file is not present in the repository; verify the license terms with the owner before reuse.



## Deployment

No verified live deployment URL is available yet. The isolated Singapore Render preview still requires its database configuration and live application checks. Do not enter real user or payment data until those checks pass.

## Support

For support, contact [aahantrikha19@gmail.com](mailto:aahantrikha19@gmail.com).
