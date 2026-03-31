import { Router, type IRouter } from "express";
import { db, categoriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { extractTokenFromRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
  res.json(categories);
});

router.post("/categories", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const { name } = req.body;
  if (!name) {
    res.status(400).json({ error: "Category name is required" });
    return;
  }

  const [category] = await db.insert(categoriesTable).values({ name }).returning();
  res.status(201).json(category);
});

router.delete("/categories/:id", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.json({ message: "Category deleted" });
});

export default router;
