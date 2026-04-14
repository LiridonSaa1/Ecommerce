import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  productsTable,
  ordersTable,
  orderItemsTable,
  categoriesTable,
  reviewsTable,
} from "@workspace/db";
import { desc, eq, gte, sql, and, ilike, or } from "drizzle-orm";
import { authMiddleware } from "./auth";
import { formatProduct } from "./products";

const router = Router();
router.use(authMiddleware);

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

async function formatOrder(order: any, items: any[], user: any) {
  const formattedItems = await Promise.all(
    items.map(async (item: any) => {
      const product = item.productSnapshot ?? {};
      return {
        id: String(item.id),
        product: typeof product === "string" ? JSON.parse(product) : product,
        quantity: item.quantity,
        price: item.price,
      };
    })
  );
  return {
    id: String(order.id),
    orderNumber: order.orderNumber,
    user: user ? formatUser(user) : { id: "0", email: "", name: "Guest", role: "customer", isBlocked: false, addresses: [], createdAt: new Date().toISOString() },
    items: formattedItems,
    status: order.status,
    shippingAddress: typeof order.shippingAddress === "string"
      ? JSON.parse(order.shippingAddress)
      : order.shippingAddress,
    subtotal: order.subtotal,
    discount: order.discount,
    shippingCost: order.shippingCost,
    total: order.total,
    couponCode: order.couponCode ?? null,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    trackingNumber: order.trackingNumber ?? null,
    estimatedDelivery: order.estimatedDelivery ?? null,
    createdAt: order.createdAt?.toISOString() ?? new Date().toISOString(),
    updatedAt: order.updatedAt?.toISOString() ?? new Date().toISOString(),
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

router.get("/stats", async (req, res): Promise<void> => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [
    allOrders,
    recentOrders,
    prevOrders,
    allUsers,
    recentUsers,
    prevUsers,
    allProducts,
    pendingOrders,
    lowStock,
    statusCounts,
  ] = await Promise.all([
    db.select({ total: sql<number>`sum(total)` }).from(ordersTable),
    db.select({ total: sql<number>`sum(total)`, count: sql<number>`count(*)` }).from(ordersTable).where(gte(ordersTable.createdAt, thirtyDaysAgo)),
    db.select({ total: sql<number>`sum(total)`, count: sql<number>`count(*)` }).from(ordersTable).where(and(gte(ordersTable.createdAt, sixtyDaysAgo), sql`${ordersTable.createdAt} < ${thirtyDaysAgo}`)),
    db.select({ count: sql<number>`count(*)` }).from(usersTable),
    db.select({ count: sql<number>`count(*)` }).from(usersTable).where(gte(usersTable.createdAt, thirtyDaysAgo)),
    db.select({ count: sql<number>`count(*)` }).from(usersTable).where(and(gte(usersTable.createdAt, sixtyDaysAgo), sql`${usersTable.createdAt} < ${thirtyDaysAgo}`)),
    db.select({ count: sql<number>`count(*)` }).from(productsTable),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.status, "pending")),
    db.select({ count: sql<number>`count(*)` }).from(productsTable).where(sql`${productsTable.stock} < 10`),
    db.select({ status: ordersTable.status, count: sql<number>`count(*)` }).from(ordersTable).groupBy(ordersTable.status),
  ]);

  const totalRevenue = Number(allOrders[0]?.total ?? 0);
  const recentRevenue = Number(recentOrders[0]?.total ?? 0);
  const prevRevenue = Number(prevOrders[0]?.total ?? 0);
  const revenueGrowth = prevRevenue > 0 ? ((recentRevenue - prevRevenue) / prevRevenue) * 100 : 0;

  const totalOrders = Number(allOrders[0]?.total ? (await db.select({ count: sql<number>`count(*)` }).from(ordersTable))[0]?.count : 0);
  const recentOrderCount = Number(recentOrders[0]?.count ?? 0);
  const prevOrderCount = Number(prevOrders[0]?.count ?? 0);
  const ordersGrowth = prevOrderCount > 0 ? ((recentOrderCount - prevOrderCount) / prevOrderCount) * 100 : 0;

  const totalUsers = Number(allUsers[0]?.count ?? 0);
  const recentUserCount = Number(recentUsers[0]?.count ?? 0);
  const prevUserCount = Number(prevUsers[0]?.count ?? 0);
  const usersGrowth = prevUserCount > 0 ? ((recentUserCount - prevUserCount) / prevUserCount) * 100 : 0;

  const ordersByStatus: Record<string, number> = {};
  for (const s of statusCounts) ordersByStatus[s.status] = Number(s.count);

  const totalOrdersCount = (await db.select({ count: sql<number>`count(*)` }).from(ordersTable))[0]?.count ?? 0;

  res.json({
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    totalOrders: Number(totalOrdersCount),
    totalProducts: Number(allProducts[0]?.count ?? 0),
    totalUsers,
    revenueGrowth: Math.round(revenueGrowth * 10) / 10,
    ordersGrowth: Math.round(ordersGrowth * 10) / 10,
    usersGrowth: Math.round(usersGrowth * 10) / 10,
    pendingOrders: Number(pendingOrders[0]?.count ?? 0),
    lowStockProducts: Number(lowStock[0]?.count ?? 0),
    ordersByStatus,
  });
});

router.get("/revenue-chart", async (req, res): Promise<void> => {
  const period = String(req.query.period ?? "30d");
  let days = 30;
  if (period === "7d") days = 7;
  else if (period === "30d") days = 30;
  else if (period === "90d") days = 90;
  else if (period === "12m") days = 365;

  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const result = await db
    .select({
      date: sql<string>`date_trunc('day', ${ordersTable.createdAt})::date::text`,
      revenue: sql<number>`sum(${ordersTable.total})`,
      orders: sql<number>`count(*)`,
    })
    .from(ordersTable)
    .where(gte(ordersTable.createdAt, startDate))
    .groupBy(sql`date_trunc('day', ${ordersTable.createdAt})`)
    .orderBy(sql`date_trunc('day', ${ordersTable.createdAt})`);

  const chartData = result.map(r => ({
    date: r.date,
    revenue: Math.round(Number(r.revenue) * 100) / 100,
    orders: Number(r.orders),
  }));

  res.json(chartData);
});

router.get("/recent-orders", async (req, res): Promise<void> => {
  const limit = Math.min(50, parseInt(String(req.query.limit ?? "10"), 10) || 10);

  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(limit);
  const result = await Promise.all(orders.map(async order => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    const user = order.userId
      ? (await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1))[0]
      : null;
    return formatOrder(order, items, user);
  }));
  res.json(result);
});

router.get("/top-products", async (req, res): Promise<void> => {
  const limit = Math.min(20, parseInt(String(req.query.limit ?? "5"), 10) || 5);

  const result = await db
    .select({
      productId: orderItemsTable.productId,
      totalSold: sql<number>`sum(${orderItemsTable.quantity})`,
      revenue: sql<number>`sum(${orderItemsTable.price} * ${orderItemsTable.quantity})`,
    })
    .from(orderItemsTable)
    .groupBy(orderItemsTable.productId)
    .orderBy(desc(sql`sum(${orderItemsTable.quantity})`))
    .limit(limit);

  const topProducts = await Promise.all(
    result.filter(r => r.productId).map(async r => {
      const [row] = await db
        .select({ product: productsTable, category: categoriesTable })
        .from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(eq(productsTable.id, r.productId!))
        .limit(1);
      if (!row) return null;
      return {
        product: await formatProduct({ ...row.product, category: row.category }),
        totalSold: Number(r.totalSold),
        revenue: Math.round(Number(r.revenue) * 100) / 100,
      };
    })
  );

  res.json(topProducts.filter(Boolean));
});

router.get("/all-orders", async (req, res): Promise<void> => {
  const { page = "1", limit = "20", status, search } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, parseInt(limit, 10) || 20);
  const offset = (pageNum - 1) * limitNum;

  const conditions: any[] = [];
  if (status) conditions.push(eq(ordersTable.status, status));
  if (search) conditions.push(ilike(ordersTable.orderNumber, `%${search}%`));
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totalResult] = await Promise.all([
    db.select().from(ordersTable).where(where).orderBy(desc(ordersTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(where),
  ]);

  const total = Number(totalResult[0]?.count ?? 0);
  const orders = await Promise.all(rows.map(async order => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    const user = order.userId
      ? (await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1))[0]
      : null;
    return formatOrder(order, items, user);
  }));

  res.json({ orders, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
});

router.get("/all-reviews", async (req, res): Promise<void> => {
  const { page = "1", limit = "20", status } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, parseInt(limit, 10) || 20);
  const offset = (pageNum - 1) * limitNum;

  const conditions: any[] = [];
  if (status) conditions.push(eq(reviewsTable.status, status));
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totalResult] = await Promise.all([
    db
      .select({ review: reviewsTable, user: usersTable, product: productsTable, category: categoriesTable })
      .from(reviewsTable)
      .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
      .leftJoin(productsTable, eq(reviewsTable.productId, productsTable.id))
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(where)
      .orderBy(desc(reviewsTable.createdAt))
      .limit(limitNum)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(reviewsTable).where(where),
  ]);

  const total = Number(totalResult[0]?.count ?? 0);
  const reviews = await Promise.all(
    rows.map(r => formatReview(r.review, r.user, { ...r.product!, category: r.category }))
  );

  res.json({ reviews, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
});

export default router;
