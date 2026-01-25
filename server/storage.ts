import { 
  menuItems, 
  orders, 
  restaurantTables,
  users,
  type MenuItem, 
  type InsertMenuItem, 
  type Order, 
  type InsertOrder, 
  type OrderStatus,
  type PaymentStatus,
  type RestaurantTable,
  type InsertTable,
  type User,
  type InsertUser
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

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
  updateOrderPayment(id: number, paymentStatus: PaymentStatus, razorpayPaymentId?: string): Promise<Order | undefined>;
  updateOrderRazorpayId(id: number, razorpayOrderId: string): Promise<Order | undefined>;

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
  seedOwnerAccount(): Promise<void>;
  createOwnerUser(user: InsertUser & { role: string }): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async createOwnerUser(user: InsertUser & { role: string }): Promise<User> {
    const [created] = await db.insert(users).values({
      name: user.name,
      email: user.email,
      password: user.password,
      role: user.role,
    }).returning();
    return created;
  }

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
    const paymentStatus = insertOrder.paymentMode === "cash" ? "pending" : "pending";
    const [order] = await db.insert(orders).values({
      tableNumber: insertOrder.tableNumber,
      items: insertOrder.items,
      status: "pending",
      total,
      paymentMode: insertOrder.paymentMode,
      paymentStatus,
      userId: insertOrder.userId,
      customerName: insertOrder.customerName,
      customerEmail: insertOrder.customerEmail,
    }).returning();
    return order as Order;
  }

  async updateOrderStatus(id: number, status: OrderStatus): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
    return updated as Order | undefined;
  }

  async updateOrderPayment(id: number, paymentStatus: PaymentStatus, razorpayPaymentId?: string): Promise<Order | undefined> {
    const updateData: any = { paymentStatus };
    if (razorpayPaymentId) {
      updateData.razorpayPaymentId = razorpayPaymentId;
    }
    const [updated] = await db.update(orders).set(updateData).where(eq(orders.id, id)).returning();
    return updated as Order | undefined;
  }

  async updateOrderRazorpayId(id: number, razorpayOrderId: string): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set({ razorpayOrderId }).where(eq(orders.id, id)).returning();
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

  // Seed menu items with veg/nonveg types
  async seedMenuItems(): Promise<void> {
    const existingItems = await db.select().from(menuItems);
    if (existingItems.length > 0) return;

    const sampleItems: InsertMenuItem[] = [
      // Appetizers
      {
        name: "Masala Dosa",
        description: "Crispy rice crepe filled with spiced potato masala, served with sambar and chutney",
        price: 120,
        category: "Main Course",
        type: "veg",
        available: true,
      },
      {
        name: "Idli Sambar",
        description: "Steamed rice cakes served with lentil soup and coconut chutney",
        price: 80,
        category: "Appetizers",
        type: "veg",
        available: true,
      },
      {
        name: "Medu Vada",
        description: "Crispy fried lentil donuts served with sambar and chutney",
        price: 70,
        category: "Appetizers",
        type: "veg",
        available: true,
      },
      {
        name: "Paneer Tikka",
        description: "Marinated cottage cheese cubes grilled to perfection with bell peppers",
        price: 220,
        category: "Appetizers",
        type: "veg",
        available: true,
      },
      {
        name: "Chicken Tikka",
        description: "Tender chicken marinated in yogurt and spices, grilled in tandoor",
        price: 280,
        category: "Appetizers",
        type: "nonveg",
        available: true,
      },
      // Main Course
      {
        name: "Butter Chicken",
        description: "Tender chicken in creamy tomato sauce with aromatic spices",
        price: 320,
        category: "Main Course",
        type: "nonveg",
        available: true,
      },
      {
        name: "Dal Makhani",
        description: "Creamy black lentils slow-cooked with butter and cream",
        price: 180,
        category: "Main Course",
        type: "veg",
        available: true,
      },
      {
        name: "Palak Paneer",
        description: "Cottage cheese cubes in rich spinach gravy",
        price: 200,
        category: "Main Course",
        type: "veg",
        available: true,
      },
      {
        name: "Chicken Biryani",
        description: "Fragrant basmati rice layered with spiced chicken and aromatic herbs",
        price: 280,
        category: "Main Course",
        type: "nonveg",
        available: true,
      },
      {
        name: "Veg Biryani",
        description: "Fragrant basmati rice with mixed vegetables and aromatic spices",
        price: 200,
        category: "Main Course",
        type: "veg",
        available: true,
      },
      {
        name: "Mutton Rogan Josh",
        description: "Slow-cooked lamb in rich Kashmiri spices",
        price: 380,
        category: "Main Course",
        type: "nonveg",
        available: true,
      },
      {
        name: "Naan",
        description: "Freshly baked Indian flatbread from the tandoor",
        price: 40,
        category: "Appetizers",
        type: "veg",
        available: true,
      },
      // Desserts
      {
        name: "Gulab Jamun",
        description: "Soft milk dumplings soaked in rose-scented sugar syrup",
        price: 80,
        category: "Desserts",
        type: "veg",
        available: true,
      },
      {
        name: "Rasmalai",
        description: "Soft cheese patties in sweetened saffron milk",
        price: 100,
        category: "Desserts",
        type: "veg",
        available: true,
      },
      {
        name: "Kheer",
        description: "Creamy rice pudding with cardamom and nuts",
        price: 90,
        category: "Desserts",
        type: "veg",
        available: true,
      },
      // Beverages
      {
        name: "Mango Lassi",
        description: "Refreshing yogurt smoothie blended with sweet mango",
        price: 80,
        category: "Beverages",
        type: "veg",
        available: true,
      },
      {
        name: "Masala Chai",
        description: "Traditional spiced Indian tea with milk",
        price: 40,
        category: "Beverages",
        type: "veg",
        available: true,
      },
      {
        name: "Fresh Lime Soda",
        description: "Refreshing lime juice with soda water",
        price: 50,
        category: "Beverages",
        type: "veg",
        available: true,
      },
    ];

    await db.insert(menuItems).values(sampleItems);
  }

  async seedOwnerAccount(): Promise<void> {
    // Check if owner account already exists
    const existingOwner = await this.getUserByEmail("owner@skipthequeue.com");
    if (existingOwner) {
      return; // Owner already exists
    }

    // Create default owner account with bcrypt hashed password
    const hashedPassword = await bcrypt.hash("owner123", 10);
    
    await this.createOwnerUser({
      name: "Restaurant Owner",
      email: "owner@skipthequeue.com",
      password: hashedPassword,
      role: "owner",
    });
    
    console.log("Default owner account created: owner@skipthequeue.com / owner123");
  }
}

export const storage = new DatabaseStorage();
