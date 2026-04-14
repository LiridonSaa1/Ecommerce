import { Router } from "express";
import { db } from "@workspace/db";
import { couponsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authMiddleware } from "./auth";

const router = Router();
router.use(authMiddleware);

function formatCoupon(c: any) {
  return {
    id: String(c.id),
    code: c.code,
    type: c.type,
    value: c.value,
    minPurchase: c.minPurchase ?? null,
    maxUses: c.maxUses ?? null,
    usedCount: c.usedCount,
    expiresAt: c.expiresAt?.toISOString() ?? null,
    isActive: c.isActive,
    createdAt: c.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

router.get("/", async (req, res): Promise<void> => {
  const coupons = await db.select().from(couponsTable);
  res.json(coupons.map(formatCoupon));
});

router.post("/", async (req, res): Promise<void> => {
  const { code, type, value, minPurchase, maxUses, expiresAt } = req.body;
  if (!code || !type || value === undefined) {
    res.status(400).json({ error: "code, type, and value are required" });
    return;
  }
  const [coupon] = await db.insert(couponsTable).values({
    code: code.toUpperCase(),
    type,
    value,
    minPurchase: minPurchase ?? null,
    maxUses: maxUses ?? null,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
  }).returning();
  res.status(201).json(formatCoupon(coupon));
});

router.delete("/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(couponsTable).where(eq(couponsTable.id, id));
  res.json({ message: "Coupon deleted" });
});

export default router;
