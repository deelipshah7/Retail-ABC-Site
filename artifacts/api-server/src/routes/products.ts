import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import { extractTokenFromRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const { search, categoryId, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const offset = (pageNum - 1) * limitNum;

  const conditions = [];
  if (search) {
    conditions.push(ilike(productsTable.name, `%${search}%`));
  }
  if (categoryId) {
    conditions.push(eq(productsTable.categoryId, parseInt(categoryId, 10)));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      imageUrl: productsTable.imageUrl,
      quantity: productsTable.quantity,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(whereClause)
    .limit(limitNum)
    .offset(offset)
    .orderBy(productsTable.name);

  const [{ count }] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(productsTable)
    .where(whereClause);

  res.json({
    products: rows.map(r => ({ ...r, price: parseFloat(r.price) })),
    total: count,
    page: pageNum,
    limit: limitNum,
  });
});

router.post("/products", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const { name, description, price, imageUrl, quantity, categoryId } = req.body;
  if (!name || price === undefined || quantity === undefined) {
    res.status(400).json({ error: "Name, price, and quantity are required" });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    name,
    description: description || null,
    price: String(price),
    imageUrl: imageUrl || null,
    quantity: parseInt(String(quantity), 10),
    categoryId: categoryId ? parseInt(String(categoryId), 10) : null,
  }).returning();

  const [row] = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      imageUrl: productsTable.imageUrl,
      quantity: productsTable.quantity,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, product.id));

  res.status(201).json({ ...row, price: parseFloat(row.price) });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [row] = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      imageUrl: productsTable.imageUrl,
      quantity: productsTable.quantity,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, id));

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({ ...row, price: parseFloat(row.price) });
});

router.put("/products/:id", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { name, description, price, imageUrl, quantity, categoryId } = req.body;

  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (price !== undefined) updates.price = String(price);
  if (imageUrl !== undefined) updates.imageUrl = imageUrl;
  if (quantity !== undefined) updates.quantity = parseInt(String(quantity), 10);
  if (categoryId !== undefined) updates.categoryId = categoryId ? parseInt(String(categoryId), 10) : null;

  await db.update(productsTable).set(updates).where(eq(productsTable.id, id));

  const [row] = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      imageUrl: productsTable.imageUrl,
      quantity: productsTable.quantity,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, id));

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({ ...row, price: parseFloat(row.price) });
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.json({ message: "Product deleted" });
});

router.get("/products/:id/recommendations", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product || !product.categoryId) {
    res.json([]);
    return;
  }

  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      imageUrl: productsTable.imageUrl,
      quantity: productsTable.quantity,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(eq(productsTable.categoryId, product.categoryId), sql`${productsTable.id} != ${id}`))
    .limit(10);

  res.json(rows.map(r => ({ ...r, price: parseFloat(r.price) })));
});

export default router;
