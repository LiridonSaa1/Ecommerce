import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  addressesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "shoplux_salt").digest("hex");
}

async function getUserWithAddresses(userId: number) {
  const user = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user[0]) return null;
  const addresses = await db.select().from(addressesTable).where(eq(addressesTable.userId, user[0].id));
  return {
    ...user[0],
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
  };
}

function formatUser(user: any) {
  return {
    id: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar ?? null,
    isBlocked: user.isBlocked,
    phone: user.phone ?? null,
    addresses: user.addresses ?? [],
    createdAt: user.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

function makeToken(userId: number): string {
  return Buffer.from(`${userId}:shoplux:${Date.now()}`).toString("base64");
}

function parseToken(token: string): number | null {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const parts = decoded.split(":");
    return parseInt(parts[0], 10) || null;
  } catch {
    return null;
  }
}

export function authMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  const userId = parseToken(token);
  if (!userId) {
    res.status(401).json({ error: "Invalid token" });
    return;
  }
  req.userId = userId;
  next();
}

export async function optionalAuthMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const userId = parseToken(token);
    if (userId) req.userId = userId;
  }
  next();
}

router.post("/register", async (req, res): Promise<void> => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ error: "email, password, and name are required" });
    return;
  }
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }
  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash: hashPassword(password),
    name,
    role: "customer",
  }).returning();
  const token = makeToken(user.id);
  const full = await getUserWithAddresses(user.id);
  res.status(201).json({ user: formatUser(full), token });
});

router.post("/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user || user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  if (user.isBlocked) {
    res.status(403).json({ error: "Your account has been blocked" });
    return;
  }
  const token = makeToken(user.id);
  const full = await getUserWithAddresses(user.id);
  res.json({ user: formatUser(full), token });
});

router.post("/logout", async (req, res): Promise<void> => {
  res.json({ message: "Logged out successfully" });
});

router.get("/me", authMiddleware, async (req: any, res): Promise<void> => {
  const full = await getUserWithAddresses(req.userId);
  if (!full) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  res.json(formatUser(full));
});

export default router;
export { parseToken, getUserWithAddresses, formatUser };
