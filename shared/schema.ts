import { pgTable, text, varchar, integer, boolean, real, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

// Menu Items Table
export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: real("price").notNull(),
  category: text("category").notNull(),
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

// Order Item Schema (for JSON storage)
export const orderItemSchema = z.object({
  menuItemId: z.number(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().min(1),
});

export type OrderItem = z.infer<typeof orderItemSchema>;

// Orders Table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  tableNumber: integer("table_number").notNull(),
  items: jsonb("items").notNull().$type<OrderItem[]>(),
  status: text("status").notNull().default("pending"),
  total: real("total").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrderSchema = z.object({
  tableNumber: z.number().min(1),
  items: z.array(orderItemSchema).min(1),
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect & { status: OrderStatus };

// Cart Item Schema (frontend only)
export const cartItemSchema = z.object({
  menuItem: z.object({
    id: z.number(),
    name: z.string(),
    description: z.string(),
    price: z.number(),
    category: z.string(),
    image: z.string().nullable(),
    available: z.boolean(),
  }),
  quantity: z.number().min(1),
});

export type CartItem = z.infer<typeof cartItemSchema>;

// Category type for menu
export const categories = [
  "All",
  "Appetizers",
  "Main Course",
  "Desserts",
  "Beverages",
] as const;

export type Category = (typeof categories)[number];
