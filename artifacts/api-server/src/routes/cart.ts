import { Router } from "express";
import { db } from "@workspace/db";
import { cartItemsTable, productsTable, categoriesTable, couponsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { optionalAuthMiddleware } from "./auth";
import { formatProduct } from "./products";

const router = Router();

function getSessionId(req: any): string {
  return req.headers["x-session-id"] || "anonymous";
}

async function getCartItems(userId: number | null, sessionId: string) {
  const conditions = userId
    ? [eq(cartItemsTable.userId, userId)]
    : [eq(cartItemsTable.sessionId, sessionId)];

  const rows = await db
    .select({
      item: cartItemsTable,
      product: productsTable,
      category: categoriesTable,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(...conditions));

  return rows;
}

async function buildCartResponse(userId: number | null, sessionId: string, couponCode?: string) {
  const rows = await getCartItems(userId, sessionId);
  const items = await Promise.all(
    rows.map(async r => ({
      id: String(r.item.id),
      product: await formatProduct({ ...r.product!, category: r.category }),
      quantity: r.item.quantity,
      savedForLater: r.item.savedForLater,
    }))
  );

  const activeItems = items.filter(i => !i.savedForLater);
  const subtotal = activeItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  let discount = 0;
  if (couponCode) {
    const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, couponCode)).limit(1);
    if (coupon && coupon.isActive) {
      if (coupon.type === "percentage") {
        discount = (subtotal * coupon.value) / 100;
      } else {
        discount = coupon.value;
      }
      discount = Math.min(discount, subtotal);
    }
  }

  return {
    items,
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    total: Math.round((subtotal - discount) * 100) / 100,
    couponCode: couponCode ?? null,
  };
}

router.use(optionalAuthMiddleware);

router.get("/", async (req: any, res): Promise<void> => {
  const sessionId = getSessionId(req);
  const cart = await buildCartResponse(req.userId ?? null, sessionId);
  res.json(cart);
});

router.post("/", async (req: any, res): Promise<void> => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) { res.status(400).json({ error: "productId is required" }); return; }
  const userId = req.userId ?? null;
  const sessionId = getSessionId(req);
  const pid = parseInt(productId, 10);

  const existing = await db.select().from(cartItemsTable).where(
    and(
      userId ? eq(cartItemsTable.userId, userId) : eq(cartItemsTable.sessionId, sessionId),
      eq(cartItemsTable.productId, pid)
    )
  ).limit(1);

  if (existing.length > 0) {
    await db.update(cartItemsTable).set({ quantity: existing[0].quantity + quantity }).where(eq(cartItemsTable.id, existing[0].id));
  } else {
    await db.insert(cartItemsTable).values({
      userId,
      sessionId: userId ? null : sessionId,
      productId: pid,
      quantity,
    });
  }
  const cart = await buildCartResponse(userId, sessionId);
  res.json(cart);
});

router.put("/:itemId", async (req: any, res): Promise<void> => {
  const itemId = parseInt(req.params.itemId, 10);
  const { quantity, savedForLater } = req.body;
  if (!itemId) { res.status(400).json({ error: "Invalid itemId" }); return; }
  const updates: any = {};
  if (quantity !== undefined) updates.quantity = quantity;
  if (savedForLater !== undefined) updates.savedForLater = savedForLater;
  await db.update(cartItemsTable).set(updates).where(eq(cartItemsTable.id, itemId));
  const cart = await buildCartResponse(req.userId ?? null, getSessionId(req));
  res.json(cart);
});

router.delete("/:itemId", async (req: any, res): Promise<void> => {
  const itemId = parseInt(req.params.itemId, 10);
  if (!itemId) { res.status(400).json({ error: "Invalid itemId" }); return; }
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  const cart = await buildCartResponse(req.userId ?? null, getSessionId(req));
  res.json(cart);
});

router.delete("/", async (req: any, res): Promise<void> => {
  const userId = req.userId ?? null;
  const sessionId = getSessionId(req);
  if (userId) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));
  } else {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  }
  res.json({ message: "Cart cleared" });
});

router.post("/coupon", async (req: any, res): Promise<void> => {
  const { code } = req.body;
  if (!code) { res.status(400).json({ error: "code is required" }); return; }
  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, code)).limit(1);
  if (!coupon || !coupon.isActive) {
    res.status(400).json({ error: "Invalid or inactive coupon code" });
    return;
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    res.status(400).json({ error: "Coupon has expired" });
    return;
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    res.status(400).json({ error: "Coupon usage limit reached" });
    return;
  }
  const cart = await buildCartResponse(req.userId ?? null, getSessionId(req), code);
  res.json(cart);
});

export default router;
export { buildCartResponse, getCartItems };
