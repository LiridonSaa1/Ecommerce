import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable, reviewsTable } from "@workspace/db";
import { eq, and, gte, lte, ilike, or, desc, asc, sql, count } from "drizzle-orm";

const router = Router();

function formatCategory(cat: any) {
  if (!cat) return { id: "0", name: "Uncategorized", slug: "uncategorized", productCount: 0 };
  return {
    id: String(cat.id),
    name: cat.name,
    slug: cat.slug,
    description: cat.description ?? null,
    image: cat.image ?? null,
    parentId: cat.parentId ? String(cat.parentId) : null,
    productCount: cat.productCount ?? 0,
  };
}

async function formatProduct(p: any) {
  const cat = p.category ?? null;
  return {
    id: String(p.id),
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    discount: p.discount ?? null,
    images: p.images ?? [],
    category: cat ? formatCategory(cat) : { id: "0", name: "Uncategorized", slug: "uncategorized", productCount: 0 },
    brand: p.brand,
    stock: p.stock,
    rating: p.rating,
    reviewCount: p.reviewCount,
    specs: p.specs ?? {},
    tags: p.tags ?? [],
    isFeatured: p.isFeatured,
    isFlashSale: p.isFlashSale,
    flashSaleEndsAt: p.flashSaleEndsAt?.toISOString() ?? null,
    createdAt: p.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

async function getProductWithCategory(productId: number) {
  const result = await db
    .select({
      product: productsTable,
      category: categoriesTable,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, productId))
    .limit(1);
  if (!result[0]) return null;
  return { ...result[0].product, category: result[0].category };
}

router.get("/", async (req, res): Promise<void> => {
  const {
    page = "1",
    limit = "20",
    search,
    category,
    minPrice,
    maxPrice,
    minRating,
    brand,
    inStock,
    sortBy,
    featured,
  } = req.query as Record<string, string>;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const offset = (pageNum - 1) * limitNum;

  const conditions: any[] = [];

  if (search) {
    conditions.push(
      or(
        ilike(productsTable.name, `%${search}%`),
        ilike(productsTable.description, `%${search}%`),
        ilike(productsTable.brand, `%${search}%`)
      )
    );
  }
  if (minPrice) conditions.push(gte(productsTable.price, parseFloat(minPrice)));
  if (maxPrice) conditions.push(lte(productsTable.price, parseFloat(maxPrice)));
  if (minRating) conditions.push(gte(productsTable.rating, parseFloat(minRating)));
  if (brand) conditions.push(ilike(productsTable.brand, `%${brand}%`));
  if (inStock === "true") conditions.push(gte(productsTable.stock, 1));
  if (featured === "true") conditions.push(eq(productsTable.isFeatured, true));

  let orderBy: any = desc(productsTable.createdAt);
  if (sortBy === "price_asc") orderBy = asc(productsTable.price);
  else if (sortBy === "price_desc") orderBy = desc(productsTable.price);
  else if (sortBy === "rating") orderBy = desc(productsTable.rating);
  else if (sortBy === "newest") orderBy = desc(productsTable.createdAt);
  else if (sortBy === "popular") orderBy = desc(productsTable.reviewCount);

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  let query = db
    .select({
      product: productsTable,
      category: categoriesTable,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

  if (category) {
    const cat = await db.select().from(categoriesTable).where(
      or(eq(categoriesTable.slug, category), eq(categoriesTable.name, category))
    ).limit(1);
    if (cat[0]) {
      conditions.push(eq(productsTable.categoryId, cat[0].id));
    }
  }

  const finalWhere = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totalResult] = await Promise.all([
    db
      .select({ product: productsTable, category: categoriesTable })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(finalWhere)
      .orderBy(orderBy)
      .limit(limitNum)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(finalWhere),
  ]);

  const total = Number(totalResult[0]?.count ?? 0);
  const products = await Promise.all(
    rows.map(r => formatProduct({ ...r.product, category: r.category }))
  );

  res.json({
    products,
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

router.get("/search/suggestions", async (req, res): Promise<void> => {
  const q = String(req.query.q ?? "");
  if (!q || q.length < 2) {
    res.json([]);
    return;
  }
  const rows = await db
    .select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(
      or(
        ilike(productsTable.name, `%${q}%`),
        ilike(productsTable.brand, `%${q}%`)
      )
    )
    .limit(8);
  const suggestions = rows.map(r => ({
    id: String(r.product.id),
    name: r.product.name,
    image: r.product.images?.[0] ?? "",
    price: r.product.price,
    category: r.category?.name ?? "Uncategorized",
  }));
  res.json(suggestions);
});

router.get("/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const p = await getProductWithCategory(id);
  if (!p) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(await formatProduct(p));
});

router.post("/", async (req, res): Promise<void> => {
  const { name, description, price, compareAtPrice, discount, images, categoryId, brand, stock, specs, tags, isFeatured, isFlashSale, flashSaleEndsAt } = req.body;
  if (!name || !description || !price || !brand || stock === undefined) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
  const [product] = await db.insert(productsTable).values({
    name,
    slug,
    description,
    price,
    compareAtPrice: compareAtPrice ?? null,
    discount: discount ?? null,
    images: images ?? [],
    categoryId: categoryId ? parseInt(categoryId, 10) : null,
    brand,
    stock: stock ?? 0,
    specs: specs ?? {},
    tags: tags ?? [],
    isFeatured: isFeatured ?? false,
    isFlashSale: isFlashSale ?? false,
    flashSaleEndsAt: flashSaleEndsAt ? new Date(flashSaleEndsAt) : null,
  }).returning();
  const full = await getProductWithCategory(product.id);
  res.status(201).json(await formatProduct(full));
});

router.put("/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const updates: any = {};
  const allowed = ["name", "description", "price", "compareAtPrice", "discount", "images", "categoryId", "brand", "stock", "specs", "tags", "isFeatured", "isFlashSale", "flashSaleEndsAt"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (updates.flashSaleEndsAt) updates.flashSaleEndsAt = new Date(updates.flashSaleEndsAt);
  if (updates.categoryId) updates.categoryId = parseInt(updates.categoryId, 10);
  await db.update(productsTable).set(updates).where(eq(productsTable.id, id));
  const full = await getProductWithCategory(id);
  if (!full) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(await formatProduct(full));
});

router.delete("/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.json({ message: "Product deleted" });
});

export default router;
export { getProductWithCategory, formatProduct, formatCategory };
