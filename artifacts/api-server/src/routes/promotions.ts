import { Router, type IRouter } from "express";
import { db, promotionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { extractTokenFromRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/promotions", async (_req, res): Promise<void> => {
  const promotions = await db.select().from(promotionsTable).where(eq(promotionsTable.active, true)).orderBy(promotionsTable.createdAt);
  res.json(promotions);
});

router.post("/promotions", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const { title, description, imageUrl, linkProductId, active } = req.body;
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }

  const [promotion] = await db.insert(promotionsTable).values({
    title,
    description: description || null,
    imageUrl: imageUrl || null,
    linkProductId: linkProductId ? parseInt(String(linkProductId), 10) : null,
    active: active !== undefined ? active : true,
  }).returning();

  res.status(201).json(promotion);
});

router.delete("/promotions/:id", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth || auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  await db.delete(promotionsTable).where(eq(promotionsTable.id, id));
  res.json({ message: "Promotion deleted" });
});

export default router;
