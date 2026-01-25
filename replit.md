# Skip the Queue - QR Restaurant Ordering System

## Overview
A full-stack QR-based restaurant ordering system that enables customers to scan QR codes on tables, browse digital menus, and place orders directly from their phones without waiting in line.

## Features
- **Customer Menu Interface**: Browse menu items by category, add to cart, place orders
- **Shopping Cart**: Add, remove, update quantities, view totals
- **Checkout Page**: Dedicated checkout flow with order summary
- **Order Success Page**: Real-time order status updates (pending → preparing → served)
- **Restaurant Dashboard**: View incoming orders, update order status, manage tables
- **QR Code Generation**: Generate unique QR codes for each table
- **Theme Toggle**: Light/dark mode support
- **Mobile-First Design**: Responsive layout optimized for phone screens

## Tech Stack
- **Frontend**: React + Vite + TypeScript
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: TanStack Query + React Context
- **QR Codes**: qrcode library for generation

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── bottom-nav.tsx
│   │   │   ├── cart-sheet.tsx
│   │   │   ├── category-tabs.tsx
│   │   │   ├── menu-item-card.tsx
│   │   │   ├── order-card.tsx
│   │   │   ├── table-selector.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── lib/              # Contexts and utilities
│   │   │   ├── cart-context.tsx
│   │   │   ├── theme-context.tsx
│   │   │   └── queryClient.ts
│   │   ├── pages/            # Page components
│   │   │   ├── checkout.tsx      # Order checkout page
│   │   │   ├── dashboard.tsx     # Kitchen dashboard
│   │   │   ├── home.tsx          # Landing page
│   │   │   ├── menu.tsx          # Menu browsing
│   │   │   └── order-success.tsx # Order confirmation
│   │   ├── App.tsx           # Main app with routing
│   │   └── index.css         # Tailwind + design tokens
├── server/
│   ├── db.ts                 # Database connection (Drizzle + pg)
│   ├── routes.ts             # API endpoints
│   ├── storage.ts            # Database storage layer
│   └── index.ts              # Express server setup
└── shared/
    └── schema.ts             # Drizzle schemas + TypeScript types
```

## Database Schema

### menu_items
- `id` (serial, primary key)
- `name` (text)
- `description` (text)
- `price` (real)
- `category` (text)
- `image` (text, nullable)
- `available` (boolean, default: true)

### restaurant_tables
- `id` (serial, primary key)
- `tableNumber` (integer, unique)
- `qrCodeId` (varchar, unique) - 8-char UUID used in QR code URLs
- `active` (boolean, default: true)
- `createdAt` (timestamp)

### orders
- `id` (serial, primary key)
- `tableNumber` (integer)
- `items` (jsonb) - Array of { menuItemId, name, price, quantity }
- `status` (text) - "pending" | "preparing" | "served"
- `total` (real)
- `createdAt` (timestamp)

## API Endpoints

### Menu
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:id` - Get single menu item

### Orders
- `GET /api/orders` - Get all orders (sorted by createdAt desc)
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id` - Update order status

### Tables
- `GET /api/tables` - Get all tables
- `GET /api/tables/:id` - Get single table
- `GET /api/tables/qr/:qrCodeId` - Get table by QR code ID
- `POST /api/tables` - Create new table (auto-generates qrCodeId)
- `DELETE /api/tables/:id` - Delete table
- `GET /api/tables/:id/qrcode` - Generate QR code data URL for table

## User Flows

### Customer Flow
1. Scan QR code on table → redirects to `/table/:qrCodeId`
2. Browse menu by category
3. Add items to cart
4. Proceed to checkout → `/checkout/:tableNumber`
5. Place order → redirected to `/order-success/:orderId`
6. View real-time order status updates

### Kitchen Flow
1. Open dashboard at `/dashboard`
2. View incoming orders in Orders tab
3. Filter by status (pending/preparing/served)
4. Update order status via action buttons
5. Manage tables in Tables tab
6. Generate and download QR codes for tables

## Design System
- Primary: #FF6B35 (warm orange)
- Secondary: #004E89 (deep blue)
- Accent: #FFC914 (golden yellow)
- Success: #2ECC71 (green)
- Font: Inter, Poppins

## Running the App
The application runs via the "Start application" workflow which executes `npm run dev`.

## Database Commands
- `npm run db:push` - Push schema changes to database
- `npm run db:push --force` - Force push schema changes
