import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable, usersTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, desc, sql, and } from "drizzle-orm";
import { authMiddleware, optionalAuthMiddleware } from "./auth";
import { formatProduct } from "./products";

const router = Router({ mergeParams: true });

function formatUser(u: any) {
  return {
    id: String(u.id),
    email: u.email,
    name: u.name,
    role: u.role,
    avatar: u.avatar ?? null,
    isBlocked: u.isBlocked,
    phone: u.phone ?? null,
    addresses: [],
    createdAt: u.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

async function formatReview(review: any, user: any, product: any) {
  return {
    id: String(review.id),
    user: formatUser(user),
    product: await formatProduct(product),
    rating: review.rating,
    title: review.title,
    body: review.body,
    status: review.status,
    createdAt: review.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

const productReviewsRouter = Router({ mergeParams: true });

productReviewsRouter.get("/", optionalAuthMiddleware, async (req: any, res): Promise<void> => {
  const productId = parseInt(req.params.id, 10);
  if (!productId) { res.status(400).json({ error: "Invalid product id" }); return; }

  const rows = await db
    .select({ review: reviewsTable, user: usersTable, product: productsTable, category: categoriesTable })
    .from(reviewsTable)
    .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .leftJoin(productsTable, eq(reviewsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(eq(reviewsTable.productId, productId), eq(reviewsTable.status, "approved")))
    .orderBy(desc(reviewsTable.createdAt));

  const reviews = await Promise.all(
    rows.map(r => formatReview(r.review, r.user, { ...r.product!, category: r.category }))
  );
  res.json(reviews);
});

productReviewsRouter.post("/", authMiddleware, async (req: any, res): Promise<void> => {
  const productId = parseInt(req.params.id, 10);
  if (!productId) { res.status(400).json({ error: "Invalid product id" }); return; }
  const { rating, title, body } = req.body;
  if (!rating || !title || !body) {
    res.status(400).json({ error: "rating, title, and body are required" });
    return;
  }
  const [review] = await db.insert(reviewsTable).values({
    userId: req.userId,
    productId,
    rating: parseInt(rating, 10),
    title,
    body,
    status: "pending",
  }).returning();

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId)).limit(1);
  const [p] = await db.select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, productId))
    .limit(1);

  res.status(201).json(await formatReview(review, user, { ...p.product, category: p.category }));
});

const reviewsRouter = Router();

reviewsRouter.put("/:reviewId", authMiddleware, async (req: any, res): Promise<void> => {
  const reviewId = parseInt(req.params.reviewId, 10);
  if (!reviewId) { res.status(400).json({ error: "Invalid reviewId" }); return; }
  const { status } = req.body;
  if (!status) { res.status(400).json({ error: "status is required" }); return; }

  await db.update(reviewsTable).set({ status }).where(eq(reviewsTable.id, reviewId));

  // Update product rating
  const review = (await db.select().from(reviewsTable).where(eq(reviewsTable.id, reviewId)).limit(1))[0];
  if (review) {
    const avgResult = await db
      .select({ avg: sql<number>`avg(rating)`, count: sql<number>`count(*)` })
      .from(reviewsTable)
      .where(and(eq(reviewsTable.productId, review.productId), eq(reviewsTable.status, "approved")));
    const avg = Number(avgResult[0]?.avg ?? 0);
    const cnt = Number(avgResult[0]?.count ?? 0);
    await db.update(productsTable)
      .set({ rating: Math.round(avg * 10) / 10, reviewCount: cnt })
      .where(eq(productsTable.id, review.productId));
  }

  const updated = (await db.select().from(reviewsTable).where(eq(reviewsTable.id, reviewId)).limit(1))[0];
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, updated.userId)).limit(1);
  const [p] = await db.select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, updated.productId))
    .limit(1);

  res.json(await formatReview(updated, user, { ...p.product, category: p.category }));
});

reviewsRouter.delete("/:reviewId", authMiddleware, async (req: any, res): Promise<void> => {
  const reviewId = parseInt(req.params.reviewId, 10);
  if (!reviewId) { res.status(400).json({ error: "Invalid reviewId" }); return; }
  await db.delete(reviewsTable).where(eq(reviewsTable.id, reviewId));
  res.json({ message: "Review deleted" });
});

export { productReviewsRouter, reviewsRouter };
