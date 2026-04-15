import { useState } from "react";
import { useLocation, Link } from "wouter";
import { SlidersHorizontal, Grid3X3, List, ChevronDown, ChevronRight, X, Minus } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils";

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
    <div className="border-b border-gray-200 py-4">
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

  const Sidebar = () => (
    <aside className="w-60 flex-shrink-0">
      {/* REFINE BY header */}
      <div className="bg-[#f5a623] px-4 py-3 mb-0">
        <span className="text-white font-bold text-sm uppercase tracking-wider">Refine By</span>
      </div>
      <div className="bg-white border border-gray-200 border-t-0">
        <div className="px-4">
          {/* No filters note */}
          {[filters.category, filters.minPrice, filters.maxPrice, filters.minRating, filters.brand].every(v => !v) && !filters.inStock && (
            <p className="text-xs text-gray-400 py-3 border-b border-gray-200">No filters applied</p>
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
                  className="accent-[#f5a623]"
                />
                <span className="text-sm text-gray-700 group-hover:text-[#f5a623]">All Categories</span>
              </label>
              {categories?.map(cat => (
                <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category === cat.name}
                    onChange={() => updateFilter("category", cat.name)}
                    className="accent-[#f5a623]"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-[#f5a623] flex-1">{cat.name}</span>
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
                    className="accent-[#f5a623]"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-[#f5a623]">{b}</span>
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
                    className="accent-[#f5a623]"
                  />
                  <span className="text-sm text-gray-700">{r}+ Stars</span>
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
                className="w-full px-2 py-1.5 border border-gray-300 text-sm focus:outline-none focus:border-[#f5a623]"
              />
              <input
                type="number"
                placeholder="Max."
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-300 text-sm focus:outline-none focus:border-[#f5a623]"
              />
            </div>
            <button
              onClick={() => { updateFilter("minPrice", minPrice); updateFilter("maxPrice", maxPrice); }}
              className="w-full py-1.5 bg-[#f5a623] text-white text-sm font-semibold hover:bg-[#e09615] transition-colors"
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
                className="accent-[#f5a623]"
              />
              <span className="text-sm text-gray-700">In Stock Only</span>
            </label>
          </div>

          {/* Clear */}
          {[filters.category, filters.minPrice, filters.maxPrice, filters.minRating, filters.brand].some(Boolean) || filters.inStock ? (
            <div className="pb-4">
              <button onClick={clearFilters} className="text-xs text-[#f5a623] hover:underline flex items-center gap-1">
                <X className="w-3 h-3" /> Clear all filters
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );

  return (
    <div style={{ background: "#f4f4f4" }} className="min-h-screen">
      {/* Breadcrumb bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-base font-bold text-gray-800">{pageTitle}</h1>
          <nav className="flex items-center gap-1 text-sm text-gray-500">
            <Link href="/" className="hover:text-[#f5a623] transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-800">{pageTitle}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-5">
          {/* Desktop Sidebar */}
          <div className="hidden md:block">
            <Sidebar />
          </div>

          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 md:hidden">
              <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
              <div className="absolute left-0 top-0 h-full w-72 bg-white overflow-y-auto">
                <div className="flex items-center justify-between bg-[#f5a623] px-4 py-3">
                  <span className="text-white font-bold text-sm uppercase">Refine By</span>
                  <button onClick={() => setSidebarOpen(false)}><X className="w-4 h-4 text-white" /></button>
                </div>
                <div className="p-4">
                  <Sidebar />
                </div>
              </div>
            </div>
          )}

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Sort bar */}
            <div className="bg-white border border-gray-200 px-4 py-2.5 flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {/* Mobile filter btn */}
                <button
                  onClick={() => setSidebarOpen(v => !v)}
                  className="md:hidden flex items-center gap-2 text-sm text-gray-600 border border-gray-300 px-3 py-1.5"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 hidden sm:inline">Sort By:</span>
                  <select
                    value={filters.sortBy}
                    onChange={e => updateFilter("sortBy", e.target.value)}
                    className="text-sm border border-gray-300 px-2 py-1.5 bg-white focus:outline-none focus:border-[#f5a623]"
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
                  <button
                    onClick={() => setView("grid")}
                    className={cn("p-1.5 border transition-colors", view === "grid" ? "border-[#f5a623] text-[#f5a623]" : "border-gray-300 text-gray-400 hover:border-[#f5a623]")}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setView("list")}
                    className={cn("p-1.5 border transition-colors", view === "list" ? "border-[#f5a623] text-[#f5a623]" : "border-gray-300 text-gray-400 hover:border-[#f5a623]")}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
                {/* Page numbers */}
                {(data?.totalPages ?? 1) > 1 && (
                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(data?.totalPages ?? 1, 5))].map((_, i) => {
                      const pg = i + 1;
                      return (
                        <button
                          key={pg}
                          onClick={() => setPage(pg)}
                          className={cn(
                            "w-7 h-7 text-xs font-medium border transition-colors",
                            pg === page
                              ? "bg-[#f5a623] border-[#f5a623] text-white"
                              : "border-gray-300 text-gray-600 hover:border-[#f5a623] hover:text-[#f5a623]"
                          )}
                        >
                          {pg}
                        </button>
                      );
                    })}
                    {(data?.totalPages ?? 1) > 1 && (
                      <button
                        onClick={() => setPage(p => Math.min(p + 1, data?.totalPages ?? 1))}
                        disabled={page === data?.totalPages}
                        className="w-7 h-7 text-xs border border-gray-300 text-gray-600 hover:border-[#f5a623] hover:text-[#f5a623] transition-colors disabled:opacity-30 flex items-center justify-center"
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
                {[...Array(12)].map((_, i) => <Skeleton key={i} className="aspect-square" />)}
              </div>
            ) : data?.products.length === 0 ? (
              <div className="bg-white border border-gray-200 flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 bg-gray-100 flex items-center justify-center mb-4">
                  <SlidersHorizontal className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6 text-sm">Try adjusting your filters or search terms</p>
                <button onClick={clearFilters} className="px-6 py-2 bg-[#f5a623] text-white font-semibold text-sm hover:bg-[#e09615] transition-colors">
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                {view === "list" ? (
                  <div className="space-y-3">
                    {data?.products.map(p => (
                      <div key={p.id} className="bg-white border border-gray-200 flex gap-4 p-4 hover:shadow-md transition-shadow">
                        <img
                          src={p.images?.[0] || ""}
                          alt={p.name}
                          className="w-28 h-28 object-contain bg-gray-50 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          {p.brand && <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{p.brand}</p>}
                          <h3 className="font-medium text-gray-800 mb-1 line-clamp-2">{p.name}</h3>
                          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{p.description}</p>
                          <span className="font-bold text-gray-900">{formatPrice(p.price)}</span>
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
                    {[...Array(Math.min(data?.totalPages ?? 1, 7))].map((_, i) => {
                      const pg = i + 1;
                      return (
                        <button
                          key={pg}
                          onClick={() => setPage(pg)}
                          className={cn(
                            "w-8 h-8 text-sm font-medium border transition-colors",
                            pg === page
                              ? "bg-[#f5a623] border-[#f5a623] text-white"
                              : "border-gray-300 text-gray-600 bg-white hover:border-[#f5a623] hover:text-[#f5a623]"
                          )}
                        >
                          {pg}
                        </button>
                      );
                    })}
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
