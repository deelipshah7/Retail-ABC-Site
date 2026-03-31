import { Router, type IRouter } from "express";
import { db, ordersTable, orderItemsTable, productsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { extractTokenFromRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/orders", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, auth.userId)).orderBy(desc(ordersTable.createdAt));

  const result = await Promise.all(
    orders.map(async (order) => {
      const items = await db
        .select({
          id: orderItemsTable.id,
          productId: orderItemsTable.productId,
          productName: productsTable.name,
          productImageUrl: productsTable.imageUrl,
          quantity: orderItemsTable.quantity,
          unitPrice: orderItemsTable.unitPrice,
          totalPrice: orderItemsTable.totalPrice,
        })
        .from(orderItemsTable)
        .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
        .where(eq(orderItemsTable.orderId, order.id));

      return {
        ...order,
        totalAmount: parseFloat(order.totalAmount),
        items: items.map(i => ({
          ...i,
          unitPrice: parseFloat(i.unitPrice),
          totalPrice: parseFloat(i.totalPrice),
        })),
      };
    })
  );

  res.json(result);
});

router.get("/orders/last-address", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);
  if (!auth) {
    res.json({ address: null, city: null, state: null, postcode: null });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, auth.userId))
    .orderBy(desc(ordersTable.createdAt))
    .limit(1);

  if (!order) {
    res.json({ address: null, city: null, state: null, postcode: null });
    return;
  }

  res.json({
    address: order.deliveryAddress,
    city: order.deliveryCity,
    state: order.deliveryState,
    postcode: order.deliveryPostcode,
  });
});

router.post("/orders", async (req, res): Promise<void> => {
  const auth = extractTokenFromRequest(req.headers.authorization);

  const { deliveryAddress, deliveryCity, deliveryState, deliveryPostcode, cardName, cardNumber, cardCvc, items } = req.body;

  if (!deliveryAddress || !deliveryCity || !deliveryState || !deliveryPostcode) {
    res.status(400).json({ error: "All delivery address fields are required" });
    return;
  }

  if (!cardName || !cardNumber || !cardCvc) {
    res.status(400).json({ error: "All card details are required" });
    return;
  }

  if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ""))) {
    res.status(400).json({ error: "Card number must be 16 digits" });
    return;
  }

  if (!/^\d{3}$/.test(cardCvc)) {
    res.status(400).json({ error: "CVC must be 3 digits" });
    return;
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: "Order must have at least one item" });
    return;
  }

  let totalAmount = 0;
  const enrichedItems: Array<{ productId: number; quantity: number; unitPrice: number; totalPrice: number; productName: string }> = [];

  for (const item of items) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    if (!product) {
      res.status(400).json({ error: `Product ${item.productId} not found` });
      return;
    }
    if (product.quantity < item.quantity) {
      res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      return;
    }
    const unitPrice = parseFloat(product.price);
    const totalPrice = unitPrice * item.quantity;
    totalAmount += totalPrice;
    enrichedItems.push({ productId: item.productId, quantity: item.quantity, unitPrice, totalPrice, productName: product.name });
  }

  const [order] = await db.insert(ordersTable).values({
    userId: auth?.userId || null,
    status: "confirmed",
    totalAmount: String(totalAmount.toFixed(2)),
    deliveryAddress,
    deliveryCity,
    deliveryState,
    deliveryPostcode,
  }).returning();

  const insertedItems = await Promise.all(
    enrichedItems.map(async (item) => {
      const [orderItem] = await db.insert(orderItemsTable).values({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: String(item.unitPrice.toFixed(2)),
        totalPrice: String(item.totalPrice.toFixed(2)),
      }).returning();

      const [prod] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
      await db.update(productsTable).set({ quantity: Math.max(0, prod.quantity - item.quantity) }).where(eq(productsTable.id, item.productId));

      return {
        id: orderItem.id,
        productId: item.productId,
        productName: item.productName,
        productImageUrl: null as string | null,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      };
    })
  );

  res.status(201).json({
    id: order.id,
    userId: order.userId,
    status: order.status,
    totalAmount: parseFloat(order.totalAmount),
    deliveryAddress: order.deliveryAddress,
    deliveryCity: order.deliveryCity,
    deliveryState: order.deliveryState,
    deliveryPostcode: order.deliveryPostcode,
    items: insertedItems,
    createdAt: order.createdAt,
  });
});

export default router;
