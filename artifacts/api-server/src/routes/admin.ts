import { Router, type IRouter } from "express";
import { db, usersTable, feedbackTable, reportsTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { extractTokenFromRequest, comparePassword, generateToken } from "../lib/auth";

const router: IRouter = Router();

router.post("/admin/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user || user.role !== "admin") {
    res.status(401).json({ error: "Invalid credentials or not an admin" });
    return;
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = generateToken(user.id, user.role);
  res.json({
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt },
    token,
  });
});

router.get("/admin/users", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const users = await db.select({
    id: usersTable.id,
    name: usersTable.name,
    email: usersTable.email,
    phone: usersTable.phone,
    role: usersTable.role,
    createdAt: usersTable.createdAt,
  }).from(usersTable).orderBy(desc(usersTable.createdAt));

  res.json(users);
});

router.get("/admin/reports", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const reports = await db
    .select({
      id: reportsTable.id,
      userId: reportsTable.userId,
      userName: usersTable.name,
      subject: reportsTable.subject,
      message: reportsTable.message,
      createdAt: reportsTable.createdAt,
    })
    .from(reportsTable)
    .leftJoin(usersTable, eq(reportsTable.userId, usersTable.id))
    .orderBy(desc(reportsTable.createdAt));

  res.json(reports);
});

router.get("/admin/feedback", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const feedback = await db
    .select({
      id: feedbackTable.id,
      userId: feedbackTable.userId,
      userName: usersTable.name,
      message: feedbackTable.message,
      rating: feedbackTable.rating,
      createdAt: feedbackTable.createdAt,
    })
    .from(feedbackTable)
    .leftJoin(usersTable, eq(feedbackTable.userId, usersTable.id))
    .orderBy(desc(feedbackTable.createdAt));

  res.json(feedback);
});

router.get("/admin/stock", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const stock = await db
    .select({
      productId: productsTable.id,
      productName: productsTable.name,
      quantity: productsTable.quantity,
      price: productsTable.price,
      categoryName: categoriesTable.name,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(productsTable.name);

  res.json(stock.map(s => ({ ...s, price: parseFloat(s.price) })));
});

export default router;
