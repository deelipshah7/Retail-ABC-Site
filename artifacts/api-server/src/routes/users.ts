import { Router, type IRouter } from "express";
import { db, feedbackTable, reportsTable, faqTable } from "@workspace/db";
import { extractTokenFromRequest } from "../lib/auth";

const router: IRouter = Router();

router.post("/users/feedback", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  const { message, rating } = req.body;

  if (!message) {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  await db.insert(feedbackTable).values({
    userId: auth?.userId || null,
    message,
    rating: rating ? parseInt(String(rating), 10) : null,
  });

  res.status(201).json({ message: "Feedback submitted successfully" });
});

router.post("/users/report", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  const { subject, message } = req.body;

  if (!subject || !message) {
    res.status(400).json({ error: "Subject and message are required" });
    return;
  }

  await db.insert(reportsTable).values({
    userId: auth?.userId || null,
    subject,
    message,
  });

  res.status(201).json({ message: "Report submitted successfully" });
});

router.get("/users/faq", async (_req, res): Promise<void> => {
  const faqs = await db.select().from(faqTable).orderBy(faqTable.id);
  res.json(faqs);
});

export default router;
