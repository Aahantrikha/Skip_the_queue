import { pgTable, text, varchar, integer, boolean, numeric, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

// Menu Items Table
export const menuItems = pgTable("menu_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(),
  image: text("image"),
  available: boolean("available").notNull().default(true),
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({ id: true }).extend({
  price: z.number().positive(),
});

export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type MenuItem = typeof menuItems.$inferSelect & { price: number };

// Order Status Enum
export const orderStatusSchema = z.enum(["pending", "preparing", "served"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

// Order Item Schema (for JSON storage)
export const orderItemSchema = z.object({
  menuItemId: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().min(1),
});

export type OrderItem = z.infer<typeof orderItemSchema>;

// Orders Table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tableNumber: integer("table_number").notNull(),
  items: jsonb("items").notNull().$type<OrderItem[]>(),
  status: text("status").notNull().default("pending"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(orders).pick({
  tableNumber: true,
}).extend({
  tableNumber: z.number().min(1),
  items: z.array(orderItemSchema).min(1),
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = Omit<typeof orders.$inferSelect, 'total' | 'createdAt'> & {
  total: number;
  createdAt: string;
  status: OrderStatus;
};

// Cart Item Schema (frontend only)
export const cartItemSchema = z.object({
  menuItem: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    price: z.number(),
    category: z.string(),
    image: z.string().optional(),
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
