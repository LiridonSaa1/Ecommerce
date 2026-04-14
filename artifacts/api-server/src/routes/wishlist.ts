import { Router } from "express";
import { db } from "@workspace/db";
import { wishlistTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authMiddleware } from "./auth";
import { formatProduct } from "./products";

const router = Router();
router.use(authMiddleware);

router.get("/", async (req: any, res): Promise<void> => {
  const rows = await db
    .select({ wishlist: wishlistTable, product: productsTable, category: categoriesTable })
    .from(wishlistTable)
    .leftJoin(productsTable, eq(wishlistTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(wishlistTable.userId, req.userId));

  const products = await Promise.all(
    rows.filter(r => r.product).map(r => formatProduct({ ...r.product!, category: r.category }))
  );
  res.json(products);
});

router.post("/", async (req: any, res): Promise<void> => {
  const { productId } = req.body;
  if (!productId) { res.status(400).json({ error: "productId is required" }); return; }
  const pid = parseInt(productId, 10);
  const existing = await db.select().from(wishlistTable).where(
    and(eq(wishlistTable.userId, req.userId), eq(wishlistTable.productId, pid))
  ).limit(1);
  if (existing.length === 0) {
    await db.insert(wishlistTable).values({ userId: req.userId, productId: pid });
  }
  res.json({ message: "Added to wishlist" });
});

router.delete("/:productId", async (req: any, res): Promise<void> => {
  const pid = parseInt(req.params.productId, 10);
  if (!pid) { res.status(400).json({ error: "Invalid productId" }); return; }
  await db.delete(wishlistTable).where(
    and(eq(wishlistTable.userId, req.userId), eq(wishlistTable.productId, pid))
  );
  res.json({ message: "Removed from wishlist" });
});

export default router;
