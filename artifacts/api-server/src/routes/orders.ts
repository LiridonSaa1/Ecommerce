import { Router } from "express";
import { db } from "@workspace/db";
import {
  ordersTable,
  orderItemsTable,
  cartItemsTable,
  usersTable,
  addressesTable,
  productsTable,
  categoriesTable,
  couponsTable,
} from "@workspace/db";
import { eq, desc, and, ilike, or, sql } from "drizzle-orm";
import { authMiddleware } from "./auth";
import { formatProduct, getProductWithCategory } from "./products";

const router = Router();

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
      const product = item.productSnapshot ?? item.product;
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
    user: user ? formatUser(user) : { id: "0", email: "guest", name: "Guest", role: "customer", isBlocked: false, addresses: [], createdAt: new Date().toISOString() },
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

async function getFullOrder(orderId: number) {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, orderId));
  const user = order.userId
    ? (await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1))[0]
    : null;
  return { order, items, user };
}

router.use(authMiddleware);

router.get("/", async (req: any, res): Promise<void> => {
  const { page = "1", limit = "10", status } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, parseInt(limit, 10) || 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions: any[] = [eq(ordersTable.userId, req.userId)];
  if (status) conditions.push(eq(ordersTable.status, status));

  const [rows, totalResult] = await Promise.all([
    db.select().from(ordersTable).where(and(...conditions)).orderBy(desc(ordersTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(and(...conditions)),
  ]);

  const total = Number(totalResult[0]?.count ?? 0);
  const user = (await db.select().from(usersTable).where(eq(usersTable.id, req.userId)).limit(1))[0];

  const orders = await Promise.all(rows.map(async order => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return formatOrder(order, items, user);
  }));

  res.json({ orders, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
});

router.post("/", async (req: any, res): Promise<void> => {
  const { shippingAddressId, paymentMethod = "card", newAddress } = req.body;

  let shippingAddress: any;
  if (shippingAddressId) {
    const addr = await db.select().from(addressesTable).where(
      and(eq(addressesTable.id, parseInt(shippingAddressId, 10)), eq(addressesTable.userId, req.userId))
    ).limit(1);
    if (!addr[0]) { res.status(400).json({ error: "Address not found" }); return; }
    shippingAddress = {
      id: String(addr[0].id),
      label: addr[0].label,
      street: addr[0].street,
      city: addr[0].city,
      state: addr[0].state,
      zip: addr[0].zip,
      country: addr[0].country,
      isDefault: addr[0].isDefault,
    };
  } else if (newAddress) {
    shippingAddress = { id: "0", label: "Shipping", isDefault: false, ...newAddress };
  } else {
    const addr = await db.select().from(addressesTable).where(eq(addressesTable.userId, req.userId)).limit(1);
    if (!addr[0]) { res.status(400).json({ error: "No shipping address provided" }); return; }
    shippingAddress = {
      id: String(addr[0].id),
      label: addr[0].label,
      street: addr[0].street,
      city: addr[0].city,
      state: addr[0].state,
      zip: addr[0].zip,
      country: addr[0].country,
      isDefault: addr[0].isDefault,
    };
  }

  const cartRows = await db
    .select({ item: cartItemsTable, product: productsTable, category: categoriesTable })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(eq(cartItemsTable.userId, req.userId), eq(cartItemsTable.savedForLater, false)));

  if (cartRows.length === 0) { res.status(400).json({ error: "Cart is empty" }); return; }

  const subtotal = cartRows.reduce((sum, r) => sum + (r.product?.price ?? 0) * r.item.quantity, 0);
  const shippingCost = subtotal > 50 ? 0 : 9.99;
  const total = subtotal + shippingCost;
  const orderNumber = `SL-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const [order] = await db.insert(ordersTable).values({
    orderNumber,
    userId: req.userId,
    status: "pending",
    shippingAddress,
    subtotal: Math.round(subtotal * 100) / 100,
    discount: 0,
    shippingCost: Math.round(shippingCost * 100) / 100,
    total: Math.round(total * 100) / 100,
    paymentMethod,
    paymentStatus: "paid",
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US"),
  }).returning();

  for (const row of cartRows) {
    const productSnapshot = await formatProduct({ ...row.product!, category: row.category });
    await db.insert(orderItemsTable).values({
      orderId: order.id,
      productId: row.product?.id ?? null,
      productSnapshot,
      quantity: row.item.quantity,
      price: row.product?.price ?? 0,
    });
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId));

  const user = (await db.select().from(usersTable).where(eq(usersTable.id, req.userId)).limit(1))[0];
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  res.status(201).json(await formatOrder(order, items, user));
});

router.get("/:id", async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const data = await getFullOrder(id);
  if (!data || (data.order.userId !== req.userId)) {
    const user = (await db.select().from(usersTable).where(eq(usersTable.id, req.userId)).limit(1))[0];
    if (user?.role !== "admin") { res.status(404).json({ error: "Order not found" }); return; }
  }
  const full = await getFullOrder(id);
  if (!full) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await formatOrder(full.order, full.items, full.user));
});

router.put("/:id/status", async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const { status, trackingNumber, estimatedDelivery } = req.body;
  if (!status) { res.status(400).json({ error: "status is required" }); return; }
  const updates: any = { status };
  if (trackingNumber !== undefined) updates.trackingNumber = trackingNumber;
  if (estimatedDelivery !== undefined) updates.estimatedDelivery = estimatedDelivery;
  if (status === "paid" || status === "delivered") updates.paymentStatus = "paid";
  await db.update(ordersTable).set(updates).where(eq(ordersTable.id, id));
  const full = await getFullOrder(id);
  if (!full) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await formatOrder(full.order, full.items, full.user));
});

export default router;
export { getFullOrder, formatOrder, formatUser as formatOrderUser };
