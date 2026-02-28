import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";

const db = new Database("sales.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL,
    category TEXT,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    total_amount REAL NOT NULL,
    discount_amount REAL DEFAULT 0,
    coupon_code TEXT,
    payment_method TEXT DEFAULT 'Tiền mặt',
    status TEXT DEFAULT 'Hoàn thành',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  );
`);

// Add status column if it doesn't exist (for existing databases)
try {
  db.prepare("ALTER TABLE orders ADD COLUMN status TEXT DEFAULT 'Hoàn thành'").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE orders ADD COLUMN discount_amount REAL DEFAULT 0").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE orders ADD COLUMN coupon_code TEXT").run();
} catch (e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    discount_type TEXT NOT NULL, -- 'percentage' or 'fixed'
    discount_value REAL NOT NULL,
    min_order_amount REAL DEFAULT 0,
    active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    currency TEXT,
    timezone TEXT
  );
`);

// Seed initial data if empty
const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (productCount.count < 3) {
  const insertProduct = db.prepare("INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)");
  const existingA = db.prepare("SELECT id FROM products WHERE name = ?").get("Tai nghe Bluetooth Sony");
  if (!existingA) insertProduct.run("Tai nghe Bluetooth Sony", 2500000, 15, "Điện tử");
  
  const existingB = db.prepare("SELECT id FROM products WHERE name = ?").get("Bàn phím cơ Logitech");
  if (!existingB) insertProduct.run("Bàn phím cơ Logitech", 1200000, 20, "Điện tử");
  
  const existingC = db.prepare("SELECT id FROM products WHERE name = ?").get("Chuột không dây Razer");
  if (!existingC) insertProduct.run("Chuột không dây Razer", 850000, 25, "Điện tử");
}

// Seed a default user
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (username, password, email) VALUES (?, ?, ?)").run("admin", "admin123", "admin@example.com");
}

// Seed store settings
const storeSettingsCount = db.prepare("SELECT COUNT(*) as count FROM store_settings").get() as { count: number };
if (storeSettingsCount.count === 0) {
  db.prepare("INSERT INTO store_settings (name, phone, address, currency, timezone) VALUES (?, ?, ?, ?, ?)").run(
    "SalesPro Store",
    "0987 654 321",
    "123 Đường ABC, Quận 1, TP. Hồ Chí Minh",
    "VNĐ (Việt Nam Đồng)",
    "(GMT+07:00) Bangkok, Hanoi, Jakarta"
  );
}

// Seed coupons
const couponCount = db.prepare("SELECT COUNT(*) as count FROM coupons").get() as { count: number };
if (couponCount.count === 0) {
  const insertCoupon = db.prepare("INSERT INTO coupons (code, discount_type, discount_value, min_order_amount) VALUES (?, ?, ?, ?)");
  insertCoupon.run("SALES10", "percentage", 10, 0);
  insertCoupon.run("GIAM50K", "fixed", 50000, 200000);
  insertCoupon.run("PROMO20", "percentage", 20, 500000);
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  wss.on("connection", (ws) => {
    console.log("Client connected to WebSocket");
    // Send current low stock products on connection
    const lowStock = db.prepare("SELECT * FROM products WHERE stock < 10").all();
    if (lowStock.length > 0) {
      ws.send(JSON.stringify({ type: "LOW_STOCK_INITIAL", products: lowStock }));
    }
  });

  app.use(express.json());

  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
    if (user) {
      res.json({ success: true, user: { id: user.id, username: user.username, email: user.email } });
    } else {
      res.status(401).json({ success: false, message: "Sai tài khoản hoặc mật khẩu" });
    }
  });

  app.post("/api/auth/register", (req, res) => {
    const { username, password, email } = req.body;
    try {
      const info = db.prepare("INSERT INTO users (username, password, email) VALUES (?, ?, ?)").run(username, password, email || null);
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (error) {
      res.status(400).json({ success: false, message: "Tài khoản đã tồn tại" });
    }
  });

  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (user) {
      // In a real app, send an email. Here we just return success.
      res.json({ success: true, message: "Hướng dẫn khôi phục mật khẩu đã được gửi đến email của bạn." });
    } else {
      res.status(404).json({ success: false, message: "Email không tồn tại trong hệ thống." });
    }
  });

  app.put("/api/account/:id", (req, res) => {
    const { username, email } = req.body;
    try {
      db.prepare("UPDATE users SET username = ?, email = ? WHERE id = ?").run(username, email, req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ success: false, message: "Tên đăng nhập hoặc email đã tồn tại" });
    }
  });

  app.put("/api/account/:id/password", (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE id = ? AND password = ?").get(req.params.id, currentPassword);
    if (user) {
      db.prepare("UPDATE users SET password = ? WHERE id = ?").run(newPassword, req.params.id);
      res.json({ success: true });
    } else {
      res.status(400).json({ success: false, message: "Mật khẩu hiện tại không đúng" });
    }
  });

  // Store Settings Routes
  app.get("/api/store", (req, res) => {
    const store = db.prepare("SELECT * FROM store_settings LIMIT 1").get();
    res.json(store);
  });

  app.put("/api/store", (req, res) => {
    const { name, phone, address, currency, timezone } = req.body;
    db.prepare(`
      UPDATE store_settings 
      SET name = ?, phone = ?, address = ?, currency = ?, timezone = ? 
      WHERE id = (SELECT id FROM store_settings LIMIT 1)
    `).run(name, phone, address, currency, timezone);
    res.json({ success: true });
  });

  // API Routes
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
  });

  app.get("/api/products/best-sellers", (req, res) => {
    const bestSellers = db.prepare(`
      SELECT p.*, COALESCE(SUM(oi.quantity), 0) as total_sold
      FROM products p
      LEFT JOIN order_items oi ON p.id = oi.product_id
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 6
    `).all();
    res.json(bestSellers);
  });

  app.post("/api/products", (req, res) => {
    const { name, price, stock, category } = req.body;
    const info = db.prepare("INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)").run(name, price, stock, category);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/products/:id", (req, res) => {
    const { name, price, stock, category } = req.body;
    db.prepare("UPDATE products SET name = ?, price = ?, stock = ?, category = ? WHERE id = ?").run(name, price, stock, category, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/products/:id", (req, res) => {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Customer Routes
  app.get("/api/customers", (req, res) => {
    const customers = db.prepare("SELECT * FROM customers").all();
    res.json(customers);
  });

  app.post("/api/customers", (req, res) => {
    const { name, email, phone } = req.body;
    const info = db.prepare("INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)").run(name, email, phone);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/customers/:id", (req, res) => {
    const { name, email, phone } = req.body;
    db.prepare("UPDATE customers SET name = ?, email = ?, phone = ? WHERE id = ?").run(name, email, phone, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/customers/:id", (req, res) => {
    db.prepare("DELETE FROM customers WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Coupon Routes
  app.get("/api/coupons/validate/:code", (req, res) => {
    const coupon = db.prepare("SELECT * FROM coupons WHERE code = ? AND active = 1").get(req.params.code.toUpperCase()) as any;
    if (coupon) {
      res.json({ success: true, coupon });
    } else {
      res.status(404).json({ success: false, message: "Mã giảm giá không hợp lệ hoặc đã hết hạn" });
    }
  });

  app.get("/api/orders", (req, res) => {
    const orders = db.prepare(`
      SELECT o.*, c.name as customer_name 
      FROM orders o 
      LEFT JOIN customers c ON o.customer_id = c.id
      ORDER BY o.created_at DESC
    `).all();
    res.json(orders);
  });

  app.get("/api/orders/:id/items", (req, res) => {
    const items = db.prepare(`
      SELECT oi.*, p.name 
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).all(req.params.id);
    res.json(items);
  });

  app.put("/api/orders/:id/status", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  app.post("/api/orders", (req, res) => {
    console.log("Received order request:", req.body);
    const { customer_id, items, total_amount, discount_amount, coupon_code, payment_method, status } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Giỏ hàng trống hoặc không hợp lệ" });
    }

    const transaction = db.transaction(() => {
      const orderInfo = db.prepare("INSERT INTO orders (customer_id, total_amount, discount_amount, coupon_code, payment_method, status) VALUES (?, ?, ?, ?, ?, ?)").run(
        customer_id, 
        total_amount, 
        discount_amount || 0,
        coupon_code || null,
        payment_method || 'Tiền mặt', 
        status || 'Hoàn thành'
      );
      const orderId = orderInfo.lastInsertRowid;

      const insertItem = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
      const updateStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

      for (const item of items) {
        insertItem.run(orderId, item.product_id, item.quantity, item.price);
        updateStock.run(item.quantity, item.product_id);
      }

      return orderId;
    });

    try {
      const orderId = transaction();
      
      // Check for low stock after transaction
      const lowStockAlerts: any[] = [];
      for (const item of items) {
        const product = db.prepare("SELECT * FROM products WHERE id = ?").get(item.product_id) as any;
        if (product && product.stock < 10) {
          lowStockAlerts.push(product);
        }
      }

      if (lowStockAlerts.length > 0) {
        broadcast({ type: "LOW_STOCK_ALERT", products: lowStockAlerts });
      }

      res.json({ id: orderId });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.get("/api/stats", (req, res) => {
    const totalRevenue = db.prepare("SELECT SUM(total_amount) as total FROM orders").get() as { total: number };
    const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get() as { count: number };
    const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
    
    const salesByDay = db.prepare(`
      SELECT strftime('%Y-%m-%d', created_at) as date, SUM(total_amount) as amount
      FROM orders
      GROUP BY date
      ORDER BY date DESC
      LIMIT 7
    `).all();

    res.json({
      totalRevenue: totalRevenue.total || 0,
      totalOrders: totalOrders.count,
      totalProducts: totalProducts.count,
      salesByDay: salesByDay.reverse()
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
