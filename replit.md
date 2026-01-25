# Skip the Queue - QR Restaurant Ordering System

## Overview
A full-stack QR-based restaurant ordering system that enables customers to scan QR codes on tables, browse digital menus, and place orders directly from their phones without waiting in line.

## Features
- **Customer Menu Interface**: Browse menu items by category, add to cart, place orders
- **Shopping Cart**: Add, remove, update quantities, view totals
- **Order Placement**: Submit orders with table number
- **Restaurant Dashboard**: View incoming orders, update order status (Pending → Preparing → Served)
- **Theme Toggle**: Light/dark mode support
- **Mobile-First Design**: Responsive layout with bottom navigation

## Tech Stack
- **Frontend**: React + Vite + TypeScript
- **Backend**: Express.js
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: TanStack Query + React Context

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
│   │   │   └── theme-context.tsx
│   │   ├── pages/            # Page components
│   │   │   ├── dashboard.tsx
│   │   │   ├── home.tsx
│   │   │   └── menu.tsx
│   │   ├── App.tsx           # Main app with routing
│   │   └── index.css         # Tailwind + design tokens
├── server/
│   ├── routes.ts             # API endpoints
│   └── storage.ts            # In-memory storage
└── shared/
    └── schema.ts             # TypeScript types and Zod schemas
```

## API Endpoints
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:id` - Get single menu item
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id` - Update order status

## User Flows
1. **Customer Flow**: Enter table number → Browse menu → Add to cart → Place order
2. **Kitchen Flow**: View orders → Mark as preparing → Mark as served

## Design System
- Primary: #FF6B35 (warm orange)
- Secondary: #004E89 (deep blue)
- Accent: #FFC914 (golden yellow)
- Success: #2ECC71 (green)
- Font: Inter, Poppins

## Running the App
The application runs via the "Start application" workflow which executes `npm run dev`.
