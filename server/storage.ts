import { randomUUID } from "crypto";
import type { MenuItem, InsertMenuItem, Order, InsertOrder, OrderStatus } from "@shared/schema";

export interface IStorage {
  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItem(id: string): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: string, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;
  deleteMenuItem(id: string): Promise<boolean>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order | undefined>;
}

export class MemStorage implements IStorage {
  private menuItems: Map<string, MenuItem>;
  private orders: Map<string, Order>;

  constructor() {
    this.menuItems = new Map();
    this.orders = new Map();
    this.seedMenuItems();
  }

  private seedMenuItems() {
    const sampleItems: InsertMenuItem[] = [
      {
        name: "Crispy Spring Rolls",
        description: "Golden fried vegetable spring rolls served with sweet chili sauce",
        price: 8.99,
        category: "Appetizers",
        available: true,
      },
      {
        name: "Garlic Butter Shrimp",
        description: "Succulent shrimp sautéed in garlic butter with fresh herbs",
        price: 12.99,
        category: "Appetizers",
        available: true,
      },
      {
        name: "Chicken Wings",
        description: "Crispy buffalo wings with blue cheese dipping sauce",
        price: 10.99,
        category: "Appetizers",
        available: true,
      },
      {
        name: "Grilled Salmon",
        description: "Fresh Atlantic salmon with lemon butter sauce and seasonal vegetables",
        price: 24.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Beef Tenderloin",
        description: "Premium aged beef tenderloin with red wine reduction and mashed potatoes",
        price: 32.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Chicken Parmesan",
        description: "Breaded chicken breast with marinara sauce and melted mozzarella",
        price: 18.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Vegetable Stir Fry",
        description: "Fresh seasonal vegetables in a savory soy ginger sauce with steamed rice",
        price: 14.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Mushroom Risotto",
        description: "Creamy arborio rice with wild mushrooms and parmesan",
        price: 16.99,
        category: "Main Course",
        available: true,
      },
      {
        name: "Chocolate Lava Cake",
        description: "Warm chocolate cake with molten center and vanilla ice cream",
        price: 9.99,
        category: "Desserts",
        available: true,
      },
      {
        name: "Tiramisu",
        description: "Classic Italian dessert with espresso-soaked ladyfingers and mascarpone",
        price: 8.99,
        category: "Desserts",
        available: true,
      },
      {
        name: "Cheesecake",
        description: "New York style cheesecake with fresh berry compote",
        price: 8.99,
        category: "Desserts",
        available: true,
      },
      {
        name: "Fresh Lemonade",
        description: "House-made lemonade with fresh mint",
        price: 4.99,
        category: "Beverages",
        available: true,
      },
      {
        name: "Iced Coffee",
        description: "Cold brew coffee served over ice with your choice of milk",
        price: 5.49,
        category: "Beverages",
        available: true,
      },
      {
        name: "Tropical Smoothie",
        description: "Blend of mango, pineapple, and coconut milk",
        price: 6.99,
        category: "Beverages",
        available: true,
      },
      {
        name: "Sparkling Water",
        description: "Refreshing sparkling mineral water",
        price: 2.99,
        category: "Beverages",
        available: true,
      },
    ];

    sampleItems.forEach((item) => {
      const id = randomUUID();
      this.menuItems.set(id, { ...item, id });
    });
  }

  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values());
  }

  async getMenuItem(id: string): Promise<MenuItem | undefined> {
    return this.menuItems.get(id);
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const id = randomUUID();
    const menuItem: MenuItem = { ...item, id };
    this.menuItems.set(id, menuItem);
    return menuItem;
  }

  async updateMenuItem(id: string, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const existing = this.menuItems.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...item };
    this.menuItems.set(id, updated);
    return updated;
  }

  async deleteMenuItem(id: string): Promise<boolean> {
    return this.menuItems.delete(id);
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const total = insertOrder.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const order: Order = {
      id,
      tableNumber: insertOrder.tableNumber,
      items: insertOrder.items,
      status: "pending",
      total,
      createdAt: new Date().toISOString(),
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order | undefined> {
    const existing = this.orders.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, status };
    this.orders.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
