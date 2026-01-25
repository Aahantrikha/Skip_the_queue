import { 
  menuItems, 
  orders, 
  restaurantTables,
  type MenuItem, 
  type InsertMenuItem, 
  type Order, 
  type InsertOrder, 
  type OrderStatus,
  type RestaurantTable,
  type InsertTable,
  type OrderItem
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;
  deleteMenuItem(id: number): Promise<boolean>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: number, status: OrderStatus): Promise<Order | undefined>;

  // Tables
  getTables(): Promise<RestaurantTable[]>;
  getTable(id: number): Promise<RestaurantTable | undefined>;
  getTableByQrCode(qrCodeId: string): Promise<RestaurantTable | undefined>;
  getTableByNumber(tableNumber: number): Promise<RestaurantTable | undefined>;
  createTable(table: InsertTable): Promise<RestaurantTable>;
  updateTable(id: number, table: Partial<InsertTable>): Promise<RestaurantTable | undefined>;
  deleteTable(id: number): Promise<boolean>;

  // Seeding
  seedMenuItems(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return await db.select().from(menuItems);
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item || undefined;
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const [menuItem] = await db.insert(menuItems).values(item).returning();
    return menuItem;
  }

  async updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const [updated] = await db.update(menuItems).set(item).where(eq(menuItems.id, id)).returning();
    return updated || undefined;
  }

  async deleteMenuItem(id: number): Promise<boolean> {
    const result = await db.delete(menuItems).where(eq(menuItems.id, id)).returning();
    return result.length > 0;
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    const result = await db.select().from(orders).orderBy(desc(orders.createdAt));
    return result as Order[];
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order as Order | undefined;
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const total = insertOrder.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const [order] = await db.insert(orders).values({
      tableNumber: insertOrder.tableNumber,
      items: insertOrder.items,
      status: "pending",
      total,
    }).returning();
    return order as Order;
  }

  async updateOrderStatus(id: number, status: OrderStatus): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
    return updated as Order | undefined;
  }

  // Tables
  async getTables(): Promise<RestaurantTable[]> {
    return await db.select().from(restaurantTables);
  }

  async getTable(id: number): Promise<RestaurantTable | undefined> {
    const [table] = await db.select().from(restaurantTables).where(eq(restaurantTables.id, id));
    return table || undefined;
  }

  async getTableByQrCode(qrCodeId: string): Promise<RestaurantTable | undefined> {
    const [table] = await db.select().from(restaurantTables).where(eq(restaurantTables.qrCodeId, qrCodeId));
    return table || undefined;
  }

  async getTableByNumber(tableNumber: number): Promise<RestaurantTable | undefined> {
    const [table] = await db.select().from(restaurantTables).where(eq(restaurantTables.tableNumber, tableNumber));
    return table || undefined;
  }

  async createTable(table: InsertTable): Promise<RestaurantTable> {
    const [created] = await db.insert(restaurantTables).values(table).returning();
    return created;
  }

  async updateTable(id: number, table: Partial<InsertTable>): Promise<RestaurantTable | undefined> {
    const [updated] = await db.update(restaurantTables).set(table).where(eq(restaurantTables.id, id)).returning();
    return updated || undefined;
  }

  async deleteTable(id: number): Promise<boolean> {
    const result = await db.delete(restaurantTables).where(eq(restaurantTables.id, id)).returning();
    return result.length > 0;
  }

  // Seed menu items
  async seedMenuItems(): Promise<void> {
    const existingItems = await db.select().from(menuItems);
    if (existingItems.length > 0) return;

    const sampleItems: InsertMenuItem[] = [
      {
        name: "Masala Dosa",
        description: "Crispy rice crepe filled with spiced potato masala, served with sambar and chutney",
        price: 8.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Idli Sambar",
        description: "Steamed rice cakes served with lentil soup and coconut chutney",
        price: 6.99,
        category: "Appetizers",
        available: true,
      },
      {
        name: "Vada",
        description: "Crispy fried lentil donuts served with sambar and chutney",
        price: 5.99,
        category: "Appetizers",
        available: true,
      },
      {
        name: "Butter Chicken",
        description: "Tender chicken in creamy tomato sauce with aromatic spices",
        price: 14.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Paneer Tikka",
        description: "Marinated cottage cheese cubes grilled to perfection",
        price: 12.99,
        category: "Appetizers",
        available: true,
      },
      {
        name: "Biryani",
        description: "Fragrant basmati rice layered with spiced vegetables and aromatic herbs",
        price: 13.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Naan Bread",
        description: "Freshly baked Indian flatbread from the tandoor",
        price: 3.99,
        category: "Appetizers",
        available: true,
      },
      {
        name: "Gulab Jamun",
        description: "Soft milk dumplings soaked in rose-scented sugar syrup",
        price: 5.99,
        category: "Desserts",
        available: true,
      },
      {
        name: "Rasmalai",
        description: "Soft cheese patties in sweetened saffron milk",
        price: 6.99,
        category: "Desserts",
        available: true,
      },
      {
        name: "Mango Lassi",
        description: "Refreshing yogurt smoothie blended with sweet mango",
        price: 4.99,
        category: "Beverages",
        available: true,
      },
      {
        name: "Masala Chai",
        description: "Traditional spiced Indian tea with milk",
        price: 3.49,
        category: "Beverages",
        available: true,
      },
      {
        name: "Fresh Lime Soda",
        description: "Refreshing lime juice with soda water",
        price: 2.99,
        category: "Beverages",
        available: true,
      },
    ];

    await db.insert(menuItems).values(sampleItems);
  }
}

export const storage = new DatabaseStorage();
