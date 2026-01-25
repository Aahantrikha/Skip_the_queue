import { pgTable, text, varchar, integer, boolean, real, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users Table (for authentication)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("customer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, role: true });
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Food Type Enum
export const foodTypeSchema = z.enum(["veg", "nonveg"]);
export type FoodType = z.infer<typeof foodTypeSchema>;

// Menu Items Table
export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: real("price").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull().default("veg"),
  image: text("image"),
  available: boolean("available").notNull().default(true),
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({ id: true });
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type MenuItem = typeof menuItems.$inferSelect;

// Restaurant Tables (for QR codes)
export const restaurantTables = pgTable("restaurant_tables", {
  id: serial("id").primaryKey(),
  tableNumber: integer("table_number").notNull().unique(),
  qrCodeId: varchar("qr_code_id", { length: 100 }).notNull().unique(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTableSchema = createInsertSchema(restaurantTables).omit({ id: true, createdAt: true });
export type InsertTable = z.infer<typeof insertTableSchema>;
export type RestaurantTable = typeof restaurantTables.$inferSelect;

// Order Status Enum
export const orderStatusSchema = z.enum(["pending", "preparing", "served"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

// Payment Mode Enum
export const paymentModeSchema = z.enum(["online", "cash"]);
export type PaymentMode = z.infer<typeof paymentModeSchema>;

// Payment Status Enum
export const paymentStatusSchema = z.enum(["paid", "pending"]);
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

// Order Item Schema (for JSON storage)
export const orderItemSchema = z.object({
  menuItemId: z.number(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().min(1),
  type: z.enum(["veg", "nonveg"]).optional(),
});

export type OrderItem = z.infer<typeof orderItemSchema>;

// Orders Table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  tableNumber: integer("table_number").notNull(),
  items: jsonb("items").notNull().$type<OrderItem[]>(),
  status: text("status").notNull().default("pending"),
  total: real("total").notNull(),
  paymentMode: text("payment_mode").notNull().default("cash"),
  paymentStatus: text("payment_status").notNull().default("pending"),
  razorpayOrderId: text("razorpay_order_id"),
  razorpayPaymentId: text("razorpay_payment_id"),
  customerName: text("customer_name"),
  customerEmail: text("customer_email"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrderSchema = z.object({
  tableNumber: z.number().min(1),
  items: z.array(orderItemSchema).min(1),
  paymentMode: paymentModeSchema,
  userId: z.number().optional(),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect & { 
  status: OrderStatus; 
  paymentMode: PaymentMode; 
  paymentStatus: PaymentStatus;
};

// Cart Item Schema (frontend only)
export const cartItemSchema = z.object({
  menuItem: z.object({
    id: z.number(),
    name: z.string(),
    description: z.string(),
    price: z.number(),
    category: z.string(),
    type: z.string(),
    image: z.string().nullable(),
    available: z.boolean(),
  }),
  quantity: z.number().min(1),
});

export type CartItem = z.infer<typeof cartItemSchema>;

// Category type for menu
export const categories = [
  "Popular",
  "Appetizers",
  "Main Course",
  "Desserts",
  "Beverages",
] as const;

export type Category = (typeof categories)[number];

// Food type filter for menu
export const foodFilters = ["all", "veg", "nonveg"] as const;
export type FoodFilter = (typeof foodFilters)[number];
