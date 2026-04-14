import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, addressesTable } from "@workspace/db";
import { eq, ilike, or, sql, and } from "drizzle-orm";
import { authMiddleware } from "./auth";

const router = Router();
router.use(authMiddleware);

async function getUserWithAddresses(userId: number) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) return null;
  const addresses = await db.select().from(addressesTable).where(eq(addressesTable.userId, user.id));
  return {
    id: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar ?? null,
    isBlocked: user.isBlocked,
    phone: user.phone ?? null,
    addresses: addresses.map(a => ({
      id: String(a.id),
      label: a.label,
      street: a.street,
      city: a.city,
      state: a.state,
      zip: a.zip,
      country: a.country,
      isDefault: a.isDefault,
    })),
    createdAt: user.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

router.get("/", async (req: any, res): Promise<void> => {
  const { page = "1", limit = "20", search } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, parseInt(limit, 10) || 20);
  const offset = (pageNum - 1) * limitNum;

  const conditions: any[] = [];
  if (search) {
    conditions.push(or(ilike(usersTable.email, `%${search}%`), ilike(usersTable.name, `%${search}%`)));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totalResult] = await Promise.all([
    db.select().from(usersTable).where(where).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(usersTable).where(where),
  ]);

  const total = Number(totalResult[0]?.count ?? 0);
  const users = await Promise.all(rows.map(u => getUserWithAddresses(u.id)));

  res.json({
    users: users.filter(Boolean),
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

router.get("/profile", async (req: any, res): Promise<void> => {
  const user = await getUserWithAddresses(req.userId);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(user);
});

router.put("/profile", async (req: any, res): Promise<void> => {
  const { name, phone, avatar } = req.body;
  const updates: any = {};
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (avatar !== undefined) updates.avatar = avatar;
  await db.update(usersTable).set(updates).where(eq(usersTable.id, req.userId));
  const user = await getUserWithAddresses(req.userId);
  res.json(user);
});

router.get("/:id", async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const user = await getUserWithAddresses(id);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(user);
});

router.put("/:id", async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const { name, role, isBlocked } = req.body;
  const updates: any = {};
  if (name !== undefined) updates.name = name;
  if (role !== undefined) updates.role = role;
  if (isBlocked !== undefined) updates.isBlocked = isBlocked;
  await db.update(usersTable).set(updates).where(eq(usersTable.id, id));
  const user = await getUserWithAddresses(id);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(user);
});

export default router;
