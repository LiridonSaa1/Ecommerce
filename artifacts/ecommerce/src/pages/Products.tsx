import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { SlidersHorizontal, Grid3X3, List, ChevronDown, X } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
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
    featured: p.get("featured") === "true",
  };
}

const brands = ["Apple", "Samsung", "Nike", "Adidas", "IKEA", "Zara", "Sony", "LG"];
const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Top Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export default function Products() {
  const [location] = useLocation();
  const [, navigate] = useLocation();
  const params = parseQuery(window.location.search);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: params.search,
    category: params.category,
    sortBy: params.sortBy,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    minRating: params.minRating,
    inStock: params.inStock,
    brand: "",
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
  };

  const { data, isLoading } = useListProducts(queryParams, {
    query: { queryKey: ["listProducts", JSON.stringify(queryParams)] }
  });

  function updateFilter(key: string, value: any) {
    setFilters(f => ({ ...f, [key]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters({ search: "", category: "", sortBy: "newest", minPrice: "", maxPrice: "", minRating: "", inStock: false, brand: "" });
    setPage(1);
  }

  const activeFiltersCount = [filters.category, filters.minPrice, filters.maxPrice, filters.minRating, filters.brand].filter(Boolean).length + (filters.inStock ? 1 : 0);

  const Sidebar = () => (
    <aside className="w-64 flex-shrink-0">
      <div className="bg-card border border-card-border rounded-2xl p-5 sticky top-24 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Filters</h3>
          {activeFiltersCount > 0 && (
            <button onClick={clearFilters} className="text-xs text-primary hover:underline flex items-center gap-1">
              <X className="w-3 h-3" /> Clear all
            </button>
          )}
        </div>

        {/* Categories */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Category</p>
          <div className="space-y-1">
            <button
              onClick={() => updateFilter("category", "")}
              className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-colors", !filters.category ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
            >
              All Categories
            </button>
            {categories?.map(cat => (
              <button
                key={cat.id}
                onClick={() => updateFilter("category", cat.name)}
                className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between", filters.category === cat.name ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
              >
                <span>{cat.name}</span>
                <span className="text-xs opacity-60">{cat.productCount}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Price */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Price Range</p>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice}
              onChange={e => updateFilter("minPrice", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={e => updateFilter("maxPrice", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Rating */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Min Rating</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(r => (
              <button
                key={r}
                onClick={() => updateFilter("minRating", filters.minRating === String(r) ? "" : String(r))}
                className={cn("flex-1 py-1.5 rounded-lg text-sm border transition-colors", filters.minRating === String(r) ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary")}
              >
                {r}+
              </button>
            ))}
          </div>
        </div>

        {/* Brand */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Brand</p>
          <div className="flex flex-wrap gap-1.5">
            {brands.map(b => (
              <button
                key={b}
                onClick={() => updateFilter("brand", filters.brand === b ? "" : b)}
                className={cn("px-2.5 py-1 rounded-lg text-xs border transition-colors", filters.brand === b ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary")}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* In Stock */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">In Stock Only</span>
          <button
            onClick={() => updateFilter("inStock", !filters.inStock)}
            className={cn("relative w-10 h-6 rounded-full transition-colors", filters.inStock ? "bg-primary" : "bg-muted")}
          >
            <span className={cn("absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform", filters.inStock ? "translate-x-4" : "")} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            {filters.search ? `Results for "${filters.search}"` : filters.category || "All Products"}
          </h1>
          {!isLoading && <p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} products</p>}
        </div>
        <div className="flex items-center gap-3">
          {/* Sort */}
          <select
            value={filters.sortBy}
            onChange={e => updateFilter("sortBy", e.target.value)}
            className="px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {/* View toggle */}
          <div className="hidden md:flex items-center gap-1 bg-muted rounded-xl p-1">
            <button onClick={() => setView("grid")} className={cn("p-1.5 rounded-lg transition-colors", view === "grid" ? "bg-background shadow-sm" : "hover:bg-background/50")}>
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button onClick={() => setView("list")} className={cn("p-1.5 rounded-lg transition-colors", view === "list" ? "bg-background shadow-sm" : "hover:bg-background/50")}>
              <List className="w-4 h-4" />
            </button>
          </div>
          {/* Mobile filter toggle */}
          <button
            onClick={() => setSidebarOpen(v => !v)}
            className="md:hidden flex items-center gap-2 px-3 py-2 rounded-xl border border-border text-sm"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters {activeFiltersCount > 0 && <span className="bg-primary text-primary-foreground text-[10px] px-1.5 rounded-full">{activeFiltersCount}</span>}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Desktop sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Mobile sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <div className="absolute right-0 top-0 h-full w-80 bg-background overflow-y-auto p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Filters</h3>
                <button onClick={() => setSidebarOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <Sidebar />
            </div>
          </div>
        )}

        {/* Products */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className={cn("grid gap-4", view === "grid" ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
              {[...Array(12)].map((_, i) => (
                <Skeleton key={i} className={view === "grid" ? "aspect-[3/4] rounded-2xl" : "h-40 rounded-2xl"} />
              ))}
            </div>
          ) : data?.products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <SlidersHorizontal className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms</p>
              <Button onClick={clearFilters} variant="outline">Clear filters</Button>
            </div>
          ) : (
            <>
              <div className={cn("grid gap-4", view === "grid" ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
                {data?.products.map(p => (
                  view === "list" ? (
                    <div key={p.id} className="bg-card border border-card-border rounded-2xl overflow-hidden flex gap-4 p-4">
                      <img src={p.images?.[0] || ""} alt={p.name} className="w-28 h-28 object-cover rounded-xl bg-muted flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-muted-foreground mb-1">{p.brand}</p>
                        <h3 className="font-medium mb-1 line-clamp-2">{p.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{p.description}</p>
                        <span className="font-bold text-lg">{formatPrice(p.price)}</span>
                      </div>
                    </div>
                  ) : (
                    <ProductCard key={p.id} product={p} />
                  )
                ))}
              </div>

              {/* Pagination */}
              {(data?.totalPages ?? 1) > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                  <div className="flex gap-1">
                    {[...Array(Math.min(data?.totalPages ?? 1, 5))].map((_, i) => {
                      const pg = i + 1;
                      return (
                        <button key={pg} onClick={() => setPage(pg)} className={cn("w-8 h-8 rounded-lg text-sm font-medium transition-colors", pg === page ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
                          {pg}
                        </button>
                      );
                    })}
                  </div>
                  <Button variant="outline" size="sm" disabled={page === data?.totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
