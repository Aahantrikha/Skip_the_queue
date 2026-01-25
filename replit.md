# Skip the Queue - QR Restaurant Ordering System

## Overview
A full-stack QR-based dine-in restaurant ordering system that enables customers to scan QR codes on tables, browse digital menus, and place orders directly from their phones without waiting in line.

## Features
- **Customer Menu Interface**: Browse menu items by category, add to cart, place orders
- **Search & Filter**: Search for dishes, filter by Veg/Non-Veg using toggle switch
- **Shopping Cart**: Add, remove, update quantities, view totals in INR (₹)
- **User Authentication**: JWT-based signup/login with bcrypt password hashing
- **Payment Options**: Razorpay integration (UPI, Cards) + Pay at Counter option
- **Order Success Page**: Real-time order status updates (pending → preparing → served)
- **Restaurant Dashboard**: Protected owner-only access, view orders, manage tables
- **QR Code Generation**: Generate unique QR codes for each table
- **Theme Toggle**: Light/dark mode support
- **Mobile-First Design**: Responsive layout optimized for phone screens

## Owner Login Credentials
- **Email**: owner@skipthequeue.com
- **Password**: owner123
- **Access URL**: /owner-login

## Tech Stack
- **Frontend**: React + Vite + TypeScript
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT + bcrypt
- **Payment**: Razorpay (optional)
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: TanStack Query + React Context
- **QR Codes**: qrcode library for generation

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── cart-sheet.tsx
│   │   │   ├── category-tabs.tsx
│   │   │   ├── food-type-filter.tsx
│   │   │   ├── menu-item-card.tsx
│   │   │   ├── order-card.tsx
│   │   │   ├── promo-banner.tsx
│   │   │   ├── search-bar.tsx
│   │   │   ├── veg-toggle.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── lib/
│   │   │   ├── auth-context.tsx
│   │   │   ├── cart-context.tsx
│   │   │   ├── theme-context.tsx
│   │   │   ├── utils.ts (includes formatINR)
│   │   │   └── queryClient.ts
│   │   ├── pages/
│   │   │   ├── checkout.tsx
│   │   │   ├── dashboard.tsx (owner-protected)
│   │   │   ├── home.tsx
│   │   │   ├── login.tsx
│   │   │   ├── signup.tsx
│   │   │   ├── owner-login.tsx
│   │   │   ├── menu.tsx
│   │   │   └── order-success.tsx
│   │   └── App.tsx
├── server/
│   ├── routes.ts (auth + owner middleware)
│   ├── storage.ts
│   └── db.ts
└── shared/
    └── schema.ts
```

## Database Schema

### users
- `id` (serial, primary key)
- `name` (text)
- `email` (text, unique)
- `password` (text, bcrypt hashed)
- `role` (text) - "customer" | "owner"
- `createdAt` (timestamp)

### menu_items
- `id` (serial, primary key)
- `name` (text)
- `description` (text)
- `price` (real) - in INR
- `category` (text)
- `type` (text) - "veg" | "nonveg"
- `image` (text, nullable)
- `available` (boolean)

### orders
- `id` (serial, primary key)
- `userId` (integer, nullable)
- `tableNumber` (integer)
- `items` (jsonb) - Array of { menuItemId, name, price, quantity, type }
- `status` (text) - "pending" | "preparing" | "served"
- `total` (real)
- `paymentMode` (text) - "online" | "cash"
- `paymentStatus` (text) - "paid" | "pending"
- `razorpayOrderId` (text, nullable)
- `razorpayPaymentId` (text, nullable)
- `customerName` (text, nullable)
- `customerEmail` (text, nullable)
- `createdAt` (timestamp)

### restaurant_tables
- `id` (serial, primary key)
- `tableNumber` (integer, unique)
- `qrCodeId` (varchar, unique)
- `active` (boolean)
- `createdAt` (timestamp)

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Menu
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:id` - Get single menu item

### Orders (Protected - Owner only for list/update)
- `GET /api/orders` - Get all orders (owner only)
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create new order (requires auth)
- `PATCH /api/orders/:id` - Update order status (owner only)

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment

### Tables (Protected - Owner only for create/delete)
- `GET /api/tables` - Get all tables
- `GET /api/tables/:id` - Get single table
- `GET /api/tables/qr/:qrCodeId` - Get table by QR code
- `POST /api/tables` - Create table (owner only)
- `DELETE /api/tables/:id` - Delete table (owner only)
- `GET /api/tables/:id/qrcode` - Generate QR code

## User Flows

### Customer Flow
1. Scan QR code on table → redirects to `/table/:qrCodeId`
2. Browse menu, search dishes, filter by Veg/Non-Veg
3. Add items to cart
4. Proceed to checkout → login/signup if needed
5. Choose payment method (Online or Pay at Counter)
6. Place order → view order status

### Owner Flow
1. Login at `/owner-login` with owner credentials
2. Access dashboard at `/dashboard`
3. View and manage orders
4. Update order status (Pending → Preparing → Served)
5. Manage tables and generate QR codes

## Environment Variables (Optional)
- `RAZORPAY_KEY_ID` - Razorpay API Key ID
- `RAZORPAY_KEY_SECRET` - Razorpay API Key Secret

## Running the App
The application runs via the "Start application" workflow which executes `npm run dev`.

## Database Commands
- `npm run db:push` - Push schema changes to database
- `npm run db:push --force` - Force push schema changes
