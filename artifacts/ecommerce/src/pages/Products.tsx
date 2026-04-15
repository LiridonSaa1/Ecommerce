import { useState } from "react";
import { useLocation, Link } from "wouter";
import { SlidersHorizontal, Grid3X3, List, ChevronRight, X, Minus } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils";

const CYAN_D = "#06b6d4";
const PURPLE = "#7c3aed";

function parseQuery(search: string) {
  const p = new URLSearchParams(search);
  return {
    search: p.get("search") ?? "",
    category: p.get("category") ?? "",
    sortBy: p.get("sortBy") ?? "newest",
    minPrice: p.get("minPrice") ?? "",
    maxPrice: p.get("maxPrice") ?? "",
    minRating: p.get("minRating") ?? "",
    inStock: p.get("inStock") === "true",
    isFlashSale: p.get("isFlashSale") === "true",
  };
}

const sortOptions = [
  { value: "newest", label: "Featured Items" },
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Top Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const brands = ["Apple", "Samsung", "Nike", "Adidas", "IKEA", "Zara", "Sony", "LG"];

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 py-4">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="text-sm font-bold text-gray-800">{title}</span>
        <Minus className="w-4 h-4 text-gray-400" />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

export default function Products() {
  const [, navigate] = useLocation();
  const params = parseQuery(window.location.search);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [minPrice, setMinPrice] = useState(params.minPrice);
  const [maxPrice, setMaxPrice] = useState(params.maxPrice);
  const [filters, setFilters] = useState({
    search: params.search,
    category: params.category,
    sortBy: params.sortBy,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    minRating: params.minRating,
    inStock: params.inStock,
    brand: "",
    isFlashSale: params.isFlashSale,
  });

  const { data: categories } = useListCategories();

  const queryParams: any = {
    page: String(page),
    limit: "20",
    ...(filters.search && { search: filters.search }),
    ...(filters.category && { category: filters.category }),
    ...(filters.sortBy && { sortBy: filters.sortBy }),
    ...(filters.minPrice && { minPrice: filters.minPrice }),
    ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
    ...(filters.minRating && { minRating: filters.minRating }),
    ...(filters.inStock && { inStock: "true" }),
    ...(filters.brand && { brand: filters.brand }),
    ...(filters.isFlashSale && { isFlashSale: "true" }),
  };

  const { data, isLoading } = useListProducts(queryParams, {
    query: { queryKey: ["listProducts", JSON.stringify(queryParams)] }
  });

  function updateFilter(key: string, value: any) {
    setFilters(f => ({ ...f, [key]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters({ search: "", category: "", sortBy: "newest", minPrice: "", maxPrice: "", minRating: "", inStock: false, brand: "", isFlashSale: false });
    setMinPrice(""); setMaxPrice("");
    setPage(1);
  }

  const pageTitle = filters.search
    ? `Results for "${filters.search}"`
    : filters.isFlashSale ? "Flash Sale"
    : filters.category || "Shop All";

  /* ── Pagination button ─────────────────────────────── */
  function PageBtn({ pg }: { pg: number }) {
    const active = pg === page;
    return (
      <button
        onClick={() => setPage(pg)}
        className="w-8 h-8 text-sm font-semibold rounded-lg border transition-all"
        style={{
          background: active ? `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` : "#fff",
          borderColor: active ? "transparent" : "#e5e7eb",
          color: active ? "#fff" : "#6b7280",
        }}
        onMouseEnter={e => { if (!active) { (e.currentTarget).style.borderColor = CYAN_D; (e.currentTarget).style.color = CYAN_D; } }}
        onMouseLeave={e => { if (!active) { (e.currentTarget).style.borderColor = "#e5e7eb"; (e.currentTarget).style.color = "#6b7280"; } }}
      >
        {pg}
      </button>
    );
  }

  /* ── Sidebar content ───────────────────────────────── */
  const SidebarContent = () => (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
      <div className="px-4">
        {/* No filters note */}
        {[filters.category, filters.minPrice, filters.maxPrice, filters.minRating, filters.brand].every(v => !v) && !filters.inStock && (
          <p className="text-xs text-gray-400 py-3 border-b border-gray-100">No filters applied</p>
        )}

        {/* Category */}
        <FilterSection title="Category">
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="category"
                checked={!filters.category}
                onChange={() => updateFilter("category", "")}
                className="accent-cyan-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-cyan-500 transition-colors">All Categories</span>
            </label>
            {categories?.map(cat => (
              <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === cat.name}
                  onChange={() => updateFilter("category", cat.name)}
                  className="accent-cyan-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-cyan-500 transition-colors flex-1">{cat.name}</span>
                <span className="text-xs text-gray-400">({cat.productCount})</span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Brand */}
        <FilterSection title="Brand">
          <div className="space-y-1.5">
            {brands.map(b => (
              <label key={b} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.brand === b}
                  onChange={() => updateFilter("brand", filters.brand === b ? "" : b)}
                  className="accent-cyan-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-cyan-500 transition-colors">{b}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Min Rating */}
        <FilterSection title="Rating" defaultOpen={false}>
          <div className="space-y-1.5">
            {[4, 3, 2, 1].map(r => (
              <label key={r} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="rating"
                  checked={filters.minRating === String(r)}
                  onChange={() => updateFilter("minRating", filters.minRating === String(r) ? "" : String(r))}
                  className="accent-cyan-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-cyan-500 transition-colors">{r}+ Stars</span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Price */}
        <FilterSection title="Price">
          <div className="flex gap-2 mb-3">
            <input
              type="number"
              placeholder="Min."
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none transition-colors"
              onFocus={e => { (e.target as HTMLElement).style.borderColor = CYAN_D; }}
              onBlur={e => { (e.target as HTMLElement).style.borderColor = "#e5e7eb"; }}
            />
            <input
              type="number"
              placeholder="Max."
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none transition-colors"
              onFocus={e => { (e.target as HTMLElement).style.borderColor = CYAN_D; }}
              onBlur={e => { (e.target as HTMLElement).style.borderColor = "#e5e7eb"; }}
            />
          </div>
          <button
            onClick={() => { updateFilter("minPrice", minPrice); updateFilter("maxPrice", maxPrice); }}
            className="w-full py-2 text-white text-sm font-semibold rounded-lg transition-all"
            style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
            onMouseEnter={e => { (e.currentTarget).style.filter = "brightness(1.1)"; }}
            onMouseLeave={e => { (e.currentTarget).style.filter = ""; }}
          >
            Update
          </button>
        </FilterSection>

        {/* In Stock */}
        <div className="py-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.inStock}
              onChange={() => updateFilter("inStock", !filters.inStock)}
              className="accent-cyan-500"
            />
            <span className="text-sm text-gray-700">In Stock Only</span>
          </label>
        </div>

        {/* Clear */}
        {([filters.category, filters.minPrice, filters.maxPrice, filters.minRating, filters.brand].some(Boolean) || filters.inStock) && (
          <div className="pb-4">
            <button
              onClick={clearFilters}
              className="text-xs flex items-center gap-1 transition-colors"
              style={{ color: CYAN_D }}
              onMouseEnter={e => { (e.currentTarget).style.color = PURPLE; }}
              onMouseLeave={e => { (e.currentTarget).style.color = CYAN_D; }}
            >
              <X className="w-3 h-3" /> Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ background: "#f4f4f4" }} className="min-h-screen">

      {/* Breadcrumb bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-base font-bold text-gray-800">{pageTitle}</h1>
          <nav className="flex items-center gap-1 text-sm text-gray-500">
            <Link
              href="/"
              className="transition-colors"
              style={{ color: "#9ca3af" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = CYAN_D; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "#9ca3af"; }}
            >
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-800 font-medium">{pageTitle}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-5">

          {/* Desktop Sidebar */}
          <div className="hidden md:block w-60 flex-shrink-0">
            {/* REFINE BY header */}
            <div
              className="px-4 py-3 mb-0 rounded-t-xl flex items-center gap-2"
              style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
            >
              <SlidersHorizontal className="w-4 h-4 text-white" />
              <span className="text-white font-bold text-sm uppercase tracking-wider">Refine By</span>
            </div>
            <SidebarContent />
          </div>

          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 md:hidden">
              <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
              <div className="absolute left-0 top-0 h-full w-72 bg-[#f4f4f4] overflow-y-auto">
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
                >
                  <span className="text-white font-bold text-sm uppercase">Refine By</span>
                  <button onClick={() => setSidebarOpen(false)}><X className="w-4 h-4 text-white" /></button>
                </div>
                <div className="p-4">
                  <SidebarContent />
                </div>
              </div>
            </div>
          )}

          {/* Main content */}
          <div className="flex-1 min-w-0">

            {/* Sort bar */}
            <div className="bg-white border border-gray-100 rounded-xl px-4 py-2.5 flex items-center justify-between mb-4 shadow-sm">
              <div className="flex items-center gap-3">
                {/* Mobile filter btn */}
                <button
                  onClick={() => setSidebarOpen(v => !v)}
                  className="md:hidden flex items-center gap-2 text-sm border px-3 py-1.5 rounded-lg transition-colors"
                  style={{ color: CYAN_D, borderColor: CYAN_D }}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 hidden sm:inline">Sort By:</span>
                  <select
                    value={filters.sortBy}
                    onChange={e => updateFilter("sortBy", e.target.value)}
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none transition-colors"
                    onFocus={e => { (e.target as HTMLElement).style.borderColor = CYAN_D; }}
                    onBlur={e => { (e.target as HTMLElement).style.borderColor = "#e5e7eb"; }}
                  >
                    {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                {!isLoading && (
                  <span className="text-xs text-gray-400 hidden sm:inline">{data?.total ?? 0} items</span>
                )}
              </div>

              {/* View + Pagination right side */}
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-1">
                  {[
                    { mode: "grid" as const, Icon: Grid3X3 },
                    { mode: "list" as const, Icon: List },
                  ].map(({ mode, Icon }) => (
                    <button
                      key={mode}
                      onClick={() => setView(mode)}
                      className="p-1.5 rounded-lg border transition-all"
                      style={{
                        borderColor: view === mode ? CYAN_D : "#e5e7eb",
                        color: view === mode ? CYAN_D : "#9ca3af",
                        background: view === mode ? "rgba(6,182,212,0.07)" : "#fff",
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
                {/* Page numbers */}
                {(data?.totalPages ?? 1) > 1 && (
                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(data?.totalPages ?? 1, 5))].map((_, i) => (
                      <PageBtn key={i + 1} pg={i + 1} />
                    ))}
                    {(data?.totalPages ?? 1) > 1 && (
                      <button
                        onClick={() => setPage(p => Math.min(p + 1, data?.totalPages ?? 1))}
                        disabled={page === data?.totalPages}
                        className="w-8 h-8 text-xs border border-gray-200 rounded-lg text-gray-500 flex items-center justify-center transition-colors disabled:opacity-30"
                        onMouseEnter={e => { (e.currentTarget).style.borderColor = CYAN_D; (e.currentTarget).style.color = CYAN_D; }}
                        onMouseLeave={e => { (e.currentTarget).style.borderColor = "#e5e7eb"; (e.currentTarget).style.color = "#6b7280"; }}
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Products grid */}
            {isLoading ? (
              <div className={cn("grid gap-3", view === "grid" ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "grid-cols-1")}>
                {[...Array(12)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
              </div>
            ) : data?.products.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-xl flex flex-col items-center justify-center py-20 text-center shadow-sm">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <SlidersHorizontal className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6 text-sm">Try adjusting your filters or search terms</p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 text-white font-semibold text-sm rounded-lg transition-all"
                  style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
                  onMouseEnter={e => { (e.currentTarget).style.filter = "brightness(1.1)"; }}
                  onMouseLeave={e => { (e.currentTarget).style.filter = ""; }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                {view === "list" ? (
                  <div className="space-y-3">
                    {data?.products.map(p => (
                      <div key={p.id} className="bg-white border border-gray-100 rounded-xl flex gap-4 p-4 hover:shadow-md transition-shadow cursor-pointer">
                        <img
                          src={p.images?.[0] || ""}
                          alt={p.name}
                          className="w-28 h-28 object-cover rounded-xl bg-gray-50 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          {p.brand && (
                            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: CYAN_D }}>{p.brand}</p>
                          )}
                          <h3 className="font-semibold text-gray-800 mb-1 line-clamp-2">{p.name}</h3>
                          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{p.description}</p>
                          <span className="font-extrabold text-gray-900">{formatPrice(p.price)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {data?.products.map(p => <ProductCard key={p.id} product={p} />)}
                  </div>
                )}

                {/* Bottom pagination */}
                {(data?.totalPages ?? 1) > 1 && (
                  <div className="flex items-center justify-center gap-1 mt-6">
                    {[...Array(Math.min(data?.totalPages ?? 1, 7))].map((_, i) => (
                      <PageBtn key={i + 1} pg={i + 1} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
