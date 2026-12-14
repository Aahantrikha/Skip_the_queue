import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, orderStatusSchema, insertUserSchema, loginSchema, paymentStatusSchema, insertMenuItemSchema, foodTypeSchema } from "@shared/schema";
import { z } from "zod";
import QRCode from "qrcode";
import { randomUUID, createHmac, timingSafeEqual } from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

function requireSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return secret;
}
const JWT_SECRET = requireSessionSecret();

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: { id: number; email: string; name: string; role: string };
    }
  }
}

// Auth middleware
const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string; name: string; role: string };
    const user = await storage.getUser(decoded.id);
    if (!user) return res.status(401).json({ error: "Invalid token" });
    req.user = { id: user.id, email: user.email, name: user.name, role: user.role };
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// Optional auth middleware (doesn't fail if no token)
const optionalAuthMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string; name: string; role: string };
      req.user = decoded;
    } catch (error) {
      // Token invalid, continue without user
    }
  }
  next();
};

// Owner/Admin middleware (requires owner role)
const ownerMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string; name: string; role: string };
    const user = await storage.getUser(decoded.id);
    if (!user || (user.role !== "owner" && user.role !== "admin")) {
      return res.status(403).json({ error: "Access denied. Owner privileges required." });
    }
    req.user = { id: user.id, email: user.email, name: user.name, role: user.role };
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize database with seed data
  await storage.seedMenuItems();

  // ============ AUTH ROUTES ============

  // Signup
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if email already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.status(201).json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid signup data", details: error.issues });
      }
      console.error("Signup error:", error);
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const credentials = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(credentials.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const validPassword = await bcrypt.compare(credentials.password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid login data", details: error.issues });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Get current user
  app.get("/api/auth/me", authMiddleware, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // ============ MENU ROUTES ============

  app.get("/api/menu", async (req, res) => {
    try {
      const items = await storage.getMenuItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch menu items" });
    }
  });

  app.get("/api/menu/:id", async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid menu item ID" });
      }
      const item = await storage.getMenuItem(id);
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch menu item" });
    }
  });

  // Create menu item (owner only)
  app.post("/api/menu", ownerMiddleware, async (req, res) => {
    try {
      const createMenuItemSchema = insertMenuItemSchema.extend({
        price: z.preprocess(
          (val) => typeof val === 'string' ? parseFloat(val) : val,
          z.number().positive("Price must be a positive number")
        ),
      });

      const validationResult = createMenuItemSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: validationResult.error.issues.map(e => e.message).join(", ")
        });
      }
      
      const item = await storage.createMenuItem(validationResult.data);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to create menu item" });
    }
  });

  // Update menu item (owner only)
  app.patch("/api/menu/:id", ownerMiddleware, async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid menu item ID" });
      }

      const updateMenuItemSchema = insertMenuItemSchema.extend({
        price: z.preprocess(
          (val) => typeof val === 'string' ? parseFloat(val) : val,
          z.number().positive("Price must be a positive number")
        ),
      }).partial();

      const validationResult = updateMenuItemSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: validationResult.error.issues.map(e => e.message).join(", ")
        });
      }
      
      const item = await storage.updateMenuItem(id, validationResult.data);
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update menu item" });
    }
  });

  // Delete menu item (owner only)
  app.delete("/api/menu/:id", ownerMiddleware, async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid menu item ID" });
      }
      
      const deleted = await storage.deleteMenuItem(id);
      if (!deleted) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      res.json({ message: "Menu item deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete menu item" });
    }
  });

  // ============ ORDER ROUTES ============

  // Get all orders (owner only - for dashboard)
  app.get("/api/orders", ownerMiddleware, async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", authMiddleware, async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid order ID" });
      }
      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      if (order.userId !== req.user?.id && req.user?.role !== "owner" && req.user?.role !== "admin") {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Create order (requires authentication)
  app.post("/api/orders", authMiddleware, async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      if (validatedData.paymentMode === "online" && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) {
        return res.status(503).json({ error: "Online payment is unavailable" });
      }
      const table = await storage.getTableByNumber(validatedData.tableNumber);
      if (!table?.active) return res.status(400).json({ error: "Invalid table" });
      const items = [];
      for (const item of validatedData.items) {
        const menuItem = await storage.getMenuItem(item.menuItemId);
        if (!menuItem?.available) return res.status(400).json({ error: "Unavailable menu item" });
        items.push({ menuItemId: menuItem.id, name: menuItem.name, price: menuItem.price, quantity: item.quantity, type: menuItem.type as "veg" | "nonveg" });
      }
      
      // Add user info to order
      const order = await storage.createOrder({
        ...validatedData,
        items,
        userId: req.user?.id,
        customerName: req.user?.name,
        customerEmail: req.user?.email,
      });
      
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid order data", details: error.issues });
      }
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  // Update order status (owner only)
  app.patch("/api/orders/:id", ownerMiddleware, async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid order ID" });
      }
      const statusSchema = z.object({ status: orderStatusSchema });
      const { status } = statusSchema.parse(req.body);
      const order = await storage.updateOrderStatus(id, status);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid status", details: error.issues });
      }
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  // Update order payment status (owner only)
  app.patch("/api/orders/:id/payment", ownerMiddleware, async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid order ID" });
      }
      const schema = z.object({ 
        paymentStatus: paymentStatusSchema,
        razorpayPaymentId: z.string().optional(),
      });
      const { paymentStatus, razorpayPaymentId } = schema.parse(req.body);
      const order = await storage.updateOrderPayment(id, paymentStatus, razorpayPaymentId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid payment data", details: error.issues });
      }
      res.status(500).json({ error: "Failed to update payment" });
    }
  });

  // ============ PAYMENT ROUTES (RAZORPAY) ============

  // Create Razorpay order
  app.post("/api/payment/create-order", authMiddleware, async (req, res) => {
    try {
      if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        return res.status(503).json({ error: "Online payment is unavailable" });
      }
      const orderId = Number(req.body.orderId);
      const order = Number.isInteger(orderId) ? await storage.getOrder(orderId) : undefined;
      if (!order || order.userId !== req.user?.id || order.paymentMode !== "online" || order.paymentStatus === "paid") {
        return res.status(403).json({ error: "Invalid order" });
      }

      const Razorpay = require("razorpay");
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const options = {
        amount: Math.round(order.total * 100), // Razorpay expects amount in paise
        currency: "INR",
        receipt: `order_${orderId}_${Date.now()}`,
      };

      const razorpayOrder = await razorpay.orders.create(options);
      
      // Update order with Razorpay order ID
      await storage.updateOrderRazorpayId(orderId, razorpayOrder.id);

      res.json({
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        key: process.env.RAZORPAY_KEY_ID,
      });
    } catch (error) {
      console.error("Razorpay order creation error:", error);
      res.status(500).json({ error: "Failed to create payment order" });
    }
  });

  // Verify Razorpay payment
  app.post("/api/payment/verify", authMiddleware, async (req, res) => {
    try {
      if (!process.env.RAZORPAY_KEY_SECRET) {
        return res.status(503).json({ error: "Online payment is unavailable" });
      }
      const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const id = Number(orderId);
      const existing = Number.isInteger(id) ? await storage.getOrder(id) : undefined;
      if (!existing || existing.userId !== req.user?.id || existing.razorpayOrderId !== razorpay_order_id || existing.paymentMode !== "online") {
        return res.status(403).json({ error: "Invalid order" });
      }
      if (typeof razorpay_payment_id !== "string" || typeof razorpay_signature !== "string") {
        return res.status(400).json({ error: "Invalid payment details" });
      }
      const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest();
      const received = Buffer.from(razorpay_signature, "hex");
      if (received.length !== expected.length || !timingSafeEqual(expected, received)) {
        return res.status(400).json({ error: "Invalid payment signature" });
      }

      // Update order payment status
      const order = await storage.updateOrderPayment(id, "paid", razorpay_payment_id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      res.json({ success: true, order });
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({ error: "Payment verification failed" });
    }
  });

  // ============ TABLE ROUTES ============

  app.get("/api/tables", async (req, res) => {
    try {
      const tables = await storage.getTables();
      res.json(tables);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tables" });
    }
  });

  app.get("/api/tables/:id", async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid table ID" });
      }
      const table = await storage.getTable(id);
      if (!table) {
        return res.status(404).json({ error: "Table not found" });
      }
      res.json(table);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch table" });
    }
  });

  app.get("/api/tables/qr/:qrCodeId", async (req, res) => {
    try {
      const table = await storage.getTableByQrCode(req.params.qrCodeId);
      if (!table) {
        return res.status(404).json({ error: "Table not found" });
      }
      res.json(table);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch table" });
    }
  });

  // Create table (owner only)
  app.post("/api/tables", ownerMiddleware, async (req, res) => {
    try {
      const tableNumberSchema = z.object({ tableNumber: z.number().min(1) });
      const { tableNumber } = tableNumberSchema.parse(req.body);
      
      const existing = await storage.getTableByNumber(tableNumber);
      if (existing) {
        return res.status(400).json({ error: "Table number already exists" });
      }
      
      const qrCodeId = randomUUID().slice(0, 8);
      
      const table = await storage.createTable({
        tableNumber,
        qrCodeId,
        active: true,
      });
      res.status(201).json(table);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid table data", details: error.issues });
      }
      res.status(500).json({ error: "Failed to create table" });
    }
  });

  // Delete table (owner only)
  app.delete("/api/tables/:id", ownerMiddleware, async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid table ID" });
      }
      const deleted = await storage.deleteTable(id);
      if (!deleted) {
        return res.status(404).json({ error: "Table not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete table" });
    }
  });

  app.get("/api/tables/:id/qrcode", async (req, res) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid table ID" });
      }
      const table = await storage.getTable(id);
      if (!table) {
        return res.status(404).json({ error: "Table not found" });
      }
      
      const host = req.get("host") || "localhost:5000";
      const baseUrl = req.protocol + "://" + host;
      const menuUrl = `${baseUrl}/table/${table.qrCodeId}`;
      
      const qrCodeDataUrl = await QRCode.toDataURL(menuUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
      
      res.json({ 
        qrCode: qrCodeDataUrl,
        url: menuUrl,
        tableNumber: table.tableNumber,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate QR code" });
    }
  });

  return httpServer;
}

