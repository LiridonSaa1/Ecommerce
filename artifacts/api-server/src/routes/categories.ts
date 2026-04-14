import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

async function getCategoriesWithCount() {
  const cats = await db.select().from(categoriesTable);
  const counts = await db
    .select({
      categoryId: productsTable.categoryId,
      count: sql<number>`count(*)`,
    })
    .from(productsTable)
    .groupBy(productsTable.categoryId);
  const countMap = Object.fromEntries(counts.map(c => [c.categoryId, Number(c.count)]));
  return cats.map(c => ({
    id: String(c.id),
    name: c.name,
    slug: c.slug,
    description: c.description ?? null,
    image: c.image ?? null,
    parentId: c.parentId ? String(c.parentId) : null,
    productCount: countMap[c.id] ?? 0,
  }));
}

router.get("/", async (req, res): Promise<void> => {
  const categories = await getCategoriesWithCount();
  res.json(categories);
});

router.post("/", async (req, res): Promise<void> => {
  const { name, description, image, parentId } = req.body;
  if (!name) { res.status(400).json({ error: "name is required" }); return; }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const [cat] = await db.insert(categoriesTable).values({
    name,
    slug,
    description: description ?? null,
    image: image ?? null,
    parentId: parentId ? parseInt(parentId, 10) : null,
  }).returning();
  res.status(201).json({
    id: String(cat.id),
    name: cat.name,
    slug: cat.slug,
    description: cat.description ?? null,
    image: cat.image ?? null,
    parentId: cat.parentId ? String(cat.parentId) : null,
    productCount: 0,
  });
});

router.put("/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const { name, description, image, parentId } = req.body;
  const updates: any = {};
  if (name !== undefined) { updates.name = name; updates.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-"); }
  if (description !== undefined) updates.description = description;
  if (image !== undefined) updates.image = image;
  if (parentId !== undefined) updates.parentId = parentId ? parseInt(parentId, 10) : null;
  await db.update(categoriesTable).set(updates).where(eq(categoriesTable.id, id));
  const cats = await getCategoriesWithCount();
  const cat = cats.find(c => c.id === String(id));
  if (!cat) { res.status(404).json({ error: "Category not found" }); return; }
  res.json(cat);
});

router.delete("/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.json({ message: "Category deleted" });
});

export default router;
