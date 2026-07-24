import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.sqlite");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'طالب',
    status TEXT DEFAULT 'قيد المراجعة',
    isVerified INTEGER DEFAULT 0,
    joinDate TEXT DEFAULT CURRENT_DATE,
    avatarUrl TEXT,
    twoFactorEnabled INTEGER DEFAULT 0,
    lastLoginIp TEXT,
    lastLoginDevice TEXT,
    language TEXT DEFAULT 'ar',
    timezone TEXT DEFAULT 'tr',
    currency TEXT DEFAULT 'try',
    gender TEXT,
    birthDate TEXT
  );

  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    icon TEXT,
    color TEXT
  );

  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT,
    category TEXT,
    time TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price TEXT NOT NULL,
    image TEXT,
    location TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT DEFAULT 'قيد المراجعة',
    isFeatured INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    senderId INTEGER NOT NULL,
    receiverId INTEGER NOT NULL,
    content TEXT NOT NULL,
    isRead INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (senderId) REFERENCES users(id),
    FOREIGN KEY (receiverId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS service_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    serviceType TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'قيد الانتظار',
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS verifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    documentType TEXT NOT NULL,
    documentUrl TEXT NOT NULL,
    status TEXT DEFAULT 'معلق',
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  );
`);

// Migration: Add gender and birthDate columns if they don't exist
try {
  db.prepare("SELECT gender FROM users LIMIT 1").get();
} catch (e: any) {
  if (e.message.includes("no such column: gender")) {
    console.log("Adding gender and birthDate columns to users table...");
    db.exec("ALTER TABLE users ADD COLUMN gender TEXT");
    db.exec("ALTER TABLE users ADD COLUMN birthDate TEXT");
  }
}

// Migration: Add roles table if it doesn't exist
try {
  const rolesCount = db.prepare("SELECT COUNT(*) as count FROM roles").get() as { count: number };
  if (rolesCount.count === 0) {
    console.log("Seeding initial roles...");
    const insertRole = db.prepare("INSERT INTO roles (name, icon, color) VALUES (?, ?, ?)");
    insertRole.run("طالب", "GraduationCap", "text-blue-500");
    insertRole.run("مستثمر", "Briefcase", "text-emerald-500");
    insertRole.run("سائح", "Compass", "text-amber-500");
    insertRole.run("مكتب عقار", "Building2", "text-purple-500");
    insertRole.run("مترجم", "Languages", "text-indigo-500");
    insertRole.run("مقيم", "Users", "text-orange-500");
    insertRole.run("مدير النظام", "ShieldCheck", "text-rose-500");
  }
} catch (e) {
  // Table might not exist yet if db.exec failed or something
}

// Migration: Add avatarUrl column if it doesn't exist
try {
  db.prepare("SELECT avatarUrl FROM users LIMIT 1").get();
} catch (e: any) {
  if (e.message.includes("no such column: avatarUrl")) {
    console.log("Adding avatarUrl column to users table...");
    db.exec("ALTER TABLE users ADD COLUMN avatarUrl TEXT");
  }
}

// Migration: Add security columns if they don't exist
try {
  db.prepare("SELECT twoFactorEnabled FROM users LIMIT 1").get();
} catch (e: any) {
  if (e.message.includes("no such column: twoFactorEnabled")) {
    console.log("Adding security columns to users table...");
    db.exec("ALTER TABLE users ADD COLUMN twoFactorEnabled INTEGER DEFAULT 0");
    db.exec("ALTER TABLE users ADD COLUMN lastLoginIp TEXT");
    db.exec("ALTER TABLE users ADD COLUMN lastLoginDevice TEXT");
  }
}

// Migration: Add regional columns if they don't exist
try {
  db.prepare("SELECT language FROM users LIMIT 1").get();
} catch (e: any) {
  if (e.message.includes("no such column: language")) {
    console.log("Adding regional columns to users table...");
    db.exec("ALTER TABLE users ADD COLUMN language TEXT DEFAULT 'ar'");
    db.exec("ALTER TABLE users ADD COLUMN timezone TEXT DEFAULT 'tr'");
    db.exec("ALTER TABLE users ADD COLUMN currency TEXT DEFAULT 'try'");
  }
}

// Migration: Add news table if empty
try {
  const newsCount = db.prepare("SELECT COUNT(*) as count FROM news").get() as { count: number };
  if (newsCount.count === 0) {
    console.log("Seeding initial news...");
    const insertNews = db.prepare("INSERT INTO news (title, description, image, category, time) VALUES (?, ?, ?, ?, ?)");
    insertNews.run("تحديثات قوانين الإقامة السياحية 2026", "أصدرت إدارة الهجرة التركية بياناً جديداً يوضح الشروط المطلوبة لتجديد الإقامة السياحية للمصريين والعرب...", "https://picsum.photos/seed/news1/600/400", "قانوني", "منذ ساعتين");
    insertNews.run("انطلاق معرض الكتاب العربي في إسطنبول", "بمشاركة أكثر من 200 دار نشر من مختلف الدول العربية، ينطلق المعرض السنوي في منطقة يني كابي...", "https://picsum.photos/seed/news2/600/400", "فعاليات", "منذ 5 ساعات");
    insertNews.run("دليل شامل للدراسة في الجامعات التركية", "كل ما تريد معرفته عن التخصصات المتاحة، الرسوم الدراسية، وكيفية الحصول على خصومات حصرية للمصريين...", "https://picsum.photos/seed/news3/600/400", "تعليم", "منذ يوم");
    insertNews.run("فرص استثمارية جديدة في مدينة بورصة", "تقرير مفصل حول القطاعات الواعدة للاستثمار العقاري والصناعي في مدينة بورصة التركية...", "https://picsum.photos/seed/news4/600/400", "استثمار", "منذ يومين");
  }
} catch (e) {}

// Seed initial data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  // No longer seeding mock users to ensure only real data is shown
}

// Cleanup existing mock data if present
const mockEmails = ["ahmed@example.com", "info@nile-estate.com", "sara@invest.tr"];
mockEmails.forEach(email => {
  const user = db.prepare("SELECT id FROM users WHERE email = ?").get(email) as { id: number } | undefined;
  if (user) {
    db.prepare("DELETE FROM verifications WHERE userId = ?").run(user.id);
    db.prepare("DELETE FROM users WHERE id = ?").run(user.id);
  }
});

// Ensure the specific admin user exists
const adminEmail = "ahmedakl.classic@gmail.com";
const existingAdmin = db.prepare("SELECT * FROM users WHERE email = ?").get(adminEmail);
if (!existingAdmin) {
  const adminPassword = bcrypt.hashSync("Mariam2003@@##", 10);
  const insertAdmin = db.prepare("INSERT INTO users (username, name, email, phone, password, role, status, isVerified, avatarUrl) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
  insertAdmin.run("Ahmed Akl", "Ahmed Akl", adminEmail, "01023600286", adminPassword, "مدير النظام", "نشط", 1, "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed");
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    }
  });
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ limit: '5mb', extended: true }));

  // Socket.io logic
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join_room", (room) => {
      socket.join(room);
      console.log(`User ${socket.id} joined room ${room}`);
    });

    socket.on("send_message", (data) => {
      io.to(data.room).emit("receive_message", data);
    });

    socket.on("message_read", (data) => {
      socket.to(data.room).emit("message_read", data);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  // API Routes
  app.get("/api/news", (req, res) => {
    try {
      const news = db.prepare("SELECT * FROM news ORDER BY id DESC").all();
      res.json(news);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  app.get("/api/stats", (req, res) => {
    try {
      const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
      const pendingVerifications = db.prepare("SELECT COUNT(*) as count FROM verifications WHERE status = 'معلق'").get() as { count: number };
      const activeUsers = db.prepare("SELECT COUNT(*) as count FROM users WHERE status = 'نشط'").get() as { count: number };
      
      res.json({
        totalUsers: totalUsers.count,
        pendingVerifications: pendingVerifications.count,
        activeUsers: activeUsers.count,
        // Mocking some trends for now but based on real counts
        userTrend: "+12%", 
        verificationTrend: "+5%"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Roles API
  app.get('/api/roles', (req, res) => {
    try {
      const roles = db.prepare("SELECT * FROM roles").all();
      res.json(roles);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch roles' });
    }
  });

  app.post('/api/roles', (req, res) => {
    const { name, icon, color } = req.body;
    try {
      const result = db.prepare("INSERT INTO roles (name, icon, color) VALUES (?, ?, ?)").run(name, icon, color);
      res.json({ id: result.lastInsertRowid, name, icon, color });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create role' });
    }
  });

  app.put('/api/roles/:id', (req, res) => {
    const { id } = req.params;
    const { name, icon, color } = req.body;
    try {
      db.prepare("UPDATE roles SET name = ?, icon = ?, color = ? WHERE id = ?").run(name, icon, color, id);
      res.json({ id, name, icon, color });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update role' });
    }
  });

  app.delete('/api/roles/:id', (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM roles WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete role' });
    }
  });

  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT id, username, name, email, phone, role, status, isVerified, joinDate, avatarUrl, twoFactorEnabled, lastLoginIp, lastLoginDevice, language, timezone, currency, gender, birthDate FROM users ORDER BY id DESC").all();
    res.json(users.map((u: any) => ({ ...u, isVerified: !!u.isVerified, twoFactorEnabled: !!u.twoFactorEnabled })));
  });

  app.post("/api/users", (req, res) => {
    const { username, name, email, phone, password, role, avatarUrl, language, timezone, currency, gender, birthDate } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password || "password123", 10);
      const info = db.prepare("INSERT INTO users (username, name, email, phone, password, role, status, isVerified, avatarUrl, twoFactorEnabled, language, timezone, currency, gender, birthDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)")
        .run(username || email.split('@')[0], name, email, phone, hashedPassword, role || "طالب", "قيد المراجعة", 0, avatarUrl, language || 'ar', timezone || 'tr', currency || 'try', gender || 'ذكر', birthDate || '');
      
      const newUser = db.prepare("SELECT id, name, email, phone, role, status, isVerified, joinDate, avatarUrl, twoFactorEnabled, language, timezone, currency, gender, birthDate FROM users WHERE id = ?").get(info.lastInsertRowid) as any;
      res.status(201).json({ ...newUser, isVerified: !!newUser.isVerified, twoFactorEnabled: !!newUser.twoFactorEnabled });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/users/:id", (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    
    try {
      const currentUser = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as any;
      if (!currentUser) {
        return res.status(404).json({ error: "User not found" });
      }

      const name = updates.name !== undefined ? updates.name : currentUser.name;
      const email = updates.email !== undefined ? updates.email : currentUser.email;
      const phone = updates.phone !== undefined ? updates.phone : currentUser.phone;
      const role = updates.role !== undefined ? updates.role : currentUser.role;
      const status = updates.status !== undefined ? updates.status : currentUser.status;
      const isVerified = updates.isVerified !== undefined ? (updates.isVerified ? 1 : 0) : currentUser.isVerified;
      const avatarUrl = updates.avatarUrl !== undefined ? updates.avatarUrl : currentUser.avatarUrl;
      const twoFactorEnabled = updates.twoFactorEnabled !== undefined ? (updates.twoFactorEnabled ? 1 : 0) : currentUser.twoFactorEnabled;
      const language = updates.language !== undefined ? updates.language : currentUser.language;
      const timezone = updates.timezone !== undefined ? updates.timezone : currentUser.timezone;
      const currency = updates.currency !== undefined ? updates.currency : currentUser.currency;
      const gender = updates.gender !== undefined ? updates.gender : currentUser.gender;
      const birthDate = updates.birthDate !== undefined ? updates.birthDate : currentUser.birthDate;

      db.prepare("UPDATE users SET name = ?, email = ?, phone = ?, role = ?, status = ?, isVerified = ?, avatarUrl = ?, twoFactorEnabled = ?, language = ?, timezone = ?, currency = ?, gender = ?, birthDate = ? WHERE id = ?")
        .run(name, email, phone, role, status, isVerified, avatarUrl, twoFactorEnabled, language, timezone, currency, gender, birthDate, id);
      
      const updatedUser = db.prepare("SELECT id, username, name, email, phone, role, status, isVerified, joinDate, avatarUrl, twoFactorEnabled, lastLoginIp, lastLoginDevice, language, timezone, currency, gender, birthDate FROM users WHERE id = ?").get(id) as any;
      res.json({ ...updatedUser, isVerified: !!updatedUser.isVerified, twoFactorEnabled: !!updatedUser.twoFactorEnabled });
    } catch (error: any) {
      console.error("Failed to update user:", error);
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/users/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM users WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/verifications", (req, res) => {
    const verifications = db.prepare(`
      SELECT v.*, u.name as userName, u.role as userRole 
      FROM verifications v 
      JOIN users u ON v.userId = u.id 
      ORDER BY v.id DESC
    `).all();
    res.json(verifications);
  });

  app.post("/api/verifications", (req, res) => {
    const { userId, documentType, documentUrl } = req.body;
    try {
      const info = db.prepare("INSERT INTO verifications (userId, documentType, documentUrl) VALUES (?, ?, ?)")
        .run(userId, documentType, documentUrl || "#");
      
      const newVerification = db.prepare(`
        SELECT v.*, u.name as userName, u.role as userRole 
        FROM verifications v 
        JOIN users u ON v.userId = u.id 
        WHERE v.id = ?
      `).get(info.lastInsertRowid);
      res.status(201).json(newVerification);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/verifications/:id", (req, res) => {
    const { status } = req.body;
    const { id } = req.params;
    try {
      db.transaction(() => {
        db.prepare("UPDATE verifications SET status = ? WHERE id = ?").run(status, id);
        if (status === "مقبول") {
          const v = db.prepare("SELECT userId FROM verifications WHERE id = ?").get(id) as { userId: number };
          db.prepare("UPDATE users SET isVerified = 1, status = 'نشط' WHERE id = ?").run(v.userId);
        }
      })();
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Listings API
  app.get("/api/listings", (req, res) => {
    try {
      const listings = db.prepare(`
        SELECT l.*, u.name as userName, u.isVerified as userVerified, u.avatarUrl as userAvatar
        FROM listings l
        JOIN users u ON l.userId = u.id
        ORDER BY l.id DESC
      `).all();
      res.json(listings.map((l: any) => ({ ...l, isFeatured: !!l.isFeatured, userVerified: !!l.userVerified })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch listings" });
    }
  });

  app.post("/api/listings", (req, res) => {
    const { userId, title, description, price, image, location, category } = req.body;
    try {
      const info = db.prepare("INSERT INTO listings (userId, title, description, price, image, location, category, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'قيد المراجعة')")
        .run(userId, title, description, price, image, location, category);
      res.status(201).json({ id: info.lastInsertRowid, success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/listings/:id", (req, res) => {
    const { id } = req.params;
    const { status, isFeatured } = req.body;
    try {
      if (status !== undefined) {
        db.prepare("UPDATE listings SET status = ? WHERE id = ?").run(status, id);
      }
      if (isFeatured !== undefined) {
        db.prepare("UPDATE listings SET isFeatured = ? WHERE id = ?").run(isFeatured ? 1 : 0, id);
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/listings/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM listings WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Messages API
  app.get("/api/messages/:userId", (req, res) => {
    const { userId } = req.params;
    try {
      const messages = db.prepare(`
        SELECT m.*, s.name as senderName, r.name as receiverName
        FROM messages m
        JOIN users s ON m.senderId = s.id
        JOIN users r ON m.receiverId = r.id
        WHERE m.senderId = ? OR m.receiverId = ?
        ORDER BY m.createdAt ASC
      `).all(userId, userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", (req, res) => {
    const { senderId, receiverId, content } = req.body;
    try {
      const info = db.prepare("INSERT INTO messages (senderId, receiverId, content) VALUES (?, ?, ?)")
        .run(senderId, receiverId, content);
      res.status(201).json({ id: info.lastInsertRowid, success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Service Requests API
  app.get("/api/service-requests", (req, res) => {
    try {
      const requests = db.prepare(`
        SELECT sr.*, u.name as userName
        FROM service_requests sr
        JOIN users u ON sr.userId = u.id
        ORDER BY sr.id DESC
      `).all();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch service requests" });
    }
  });

  app.post("/api/service-requests", (req, res) => {
    const { userId, serviceType, description } = req.body;
    try {
      const info = db.prepare("INSERT INTO service_requests (userId, serviceType, description) VALUES (?, ?, ?)")
        .run(userId, serviceType, description);
      res.status(201).json({ id: info.lastInsertRowid, success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "يرجى إدخال اسم المستخدم وكلمة المرور" });
      }

      // Allow login with email or username
      const user = db.prepare("SELECT * FROM users WHERE email = ? OR username = ?").get(username, username) as any;
      
      if (!user) {
        return res.status(401).json({ error: "اسم المستخدم أو البريد الإلكتروني غير موجود" });
      }

      if (!bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ error: "كلمة المرور غير صحيحة" });
      }

      if (user.status === 'محظور') {
        return res.status(403).json({ error: "هذا الحساب محظور. يرجى التواصل مع الإدارة" });
      }

      const { password: _, ...userWithoutPassword } = user;
      
      // Update last login info
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const device = req.headers['user-agent'] || 'Unknown Device';
      db.prepare("UPDATE users SET lastLoginIp = ?, lastLoginDevice = ? WHERE id = ?").run(ip, device, user.id);
      
      res.json({ 
        ...userWithoutPassword, 
        isVerified: !!userWithoutPassword.isVerified,
        twoFactorEnabled: !!userWithoutPassword.twoFactorEnabled,
        lastLoginIp: ip,
        lastLoginDevice: device
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ error: "حدث خطأ داخلي في الخادم" });
    }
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

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
