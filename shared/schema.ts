import { z } from "zod";

// Menu Item Schema
export const menuItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number().positive(),
  category: z.string(),
  image: z.string().nullable().optional(),
  available: z.boolean().default(true),
});

export type MenuItem = z.infer<typeof menuItemSchema>;

export const insertMenuItemSchema = menuItemSchema.omit({ id: true });
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;

// Order Status Enum
export const orderStatusSchema = z.enum(["pending", "preparing", "served"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

// Order Item Schema
export const orderItemSchema = z.object({
  menuItemId: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().min(1),
});

export type OrderItem = z.infer<typeof orderItemSchema>;

// Order Schema
export const orderSchema = z.object({
  id: z.string(),
  tableNumber: z.number().min(1),
  items: z.array(orderItemSchema),
  status: orderStatusSchema,
  total: z.number(),
  createdAt: z.string(),
});

export type Order = z.infer<typeof orderSchema>;

export const insertOrderSchema = z.object({
  tableNumber: z.number().min(1),
  items: z.array(orderItemSchema).min(1),
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;

// Cart Item Schema (frontend only)
export const cartItemSchema = z.object({
  menuItem: menuItemSchema,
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
