import { Link, useLocation } from "wouter";
import { ArrowRight, Zap, ShieldCheck, Truck, RefreshCw, Star } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect } from "react";
import { formatPrice } from "@/lib/utils";

function FlashSaleTimer() {
  const [time, setTime] = useState({ h: 5, m: 30, s: 0 });
  useEffect(() => {
    const id = setInterval(() => {
      setTime(t => {
        let { h, m, s } = t;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) { h = 23; m = 59; s = 59; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <div className="flex items-center gap-1">
      {[pad(time.h), pad(time.m), pad(time.s)].map((val, i) => (
        <span key={i} className="flex items-center">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-[#1a2035] text-white font-mono font-bold text-lg">{val}</span>
          {i < 2 && <span className="text-gray-400 font-bold mx-1">:</span>}
        </span>
      ))}
    </div>
  );
}

const staticCategories = [
  { name: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=300&fit=crop", href: "/products?category=Electronics", count: "100+ items" },
  { name: "Fashion", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop", href: "/products?category=Fashion", count: "200+ items" },
  { name: "Home", image: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400&h=300&fit=crop", href: "/products?category=Home", count: "150+ items" },
  { name: "Beauty", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=300&fit=crop", href: "/products?category=Beauty", count: "80+ items" },
  { name: "Sports", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop", href: "/products?category=Sports", count: "120+ items" },
];

const features = [
  { icon: Truck, title: "Free Shipping", desc: "On orders over $50" },
  { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected" },
  { icon: RefreshCw, title: "Easy Returns", desc: "30-day policy" },
  { icon: Star, title: "Top Rated", desc: "5-star support" },
];

export default function Home() {
  const [, navigate] = useLocation();
  const { data: featured, isLoading: loadingFeatured } = useListProducts(
    { featured: "true", limit: 8 },
    { query: { queryKey: ["listProducts", "featured"] } }
  );
  const { data: flashSale, isLoading: loadingFlash } = useListProducts(
    { isFlashSale: "true" as any, limit: 4 },
    { query: { queryKey: ["listProducts", "flashSale"] } }
  );
  const { data: newest } = useListProducts(
    { sortBy: "newest", limit: 8 },
    { query: { queryKey: ["listProducts", "newest"] } }
  );

  return (
    <main className="min-h-screen bg-gray-50">
      {/* ── Hero Banner ── */}
      <section className="relative overflow-hidden" style={{ background: "#e53e3e" }}>
        <div className="max-w-7xl mx-auto px-4 py-0">
          <div className="flex items-center min-h-[420px]">
            {/* Left: Promo text */}
            <div className="flex-1 text-white py-12 pr-8 z-10">
              <p className="text-white/80 text-lg mb-2">Save on big sale</p>
              <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
                Smart Phones<br />&amp; Gadgets
              </h1>
              <button
                onClick={() => navigate("/products?category=Electronics")}
                className="inline-block bg-primary text-white font-bold px-8 py-3 rounded hover:bg-primary/90 transition-colors text-base"
              >
                Shop Now
              </button>
            </div>

            {/* Center: Hero image */}
            <div className="flex-1 flex justify-center items-end z-10">
              <img
                src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=480&fit=crop&q=80"
                alt="Hero product"
                className="max-h-[400px] object-contain drop-shadow-2xl"
              />
            </div>

            {/* Right: Feature highlight */}
            <div className="flex-1 text-white py-12 pl-8 z-10 hidden lg:block">
              <h2 className="text-4xl font-extrabold leading-tight mb-4">Smart Phone</h2>
              <div className="inline-block bg-primary text-white text-sm font-semibold px-4 py-2 rounded mb-4">
                Difference Looks &amp; Style Everywhere!
              </div>
              <p className="text-3xl font-bold text-white mt-4">$299.00</p>
            </div>
          </div>
        </div>
        {/* Subtle background decoration */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute right-0 top-0 w-96 h-96 rounded-full bg-white blur-3xl" />
        </div>
      </section>

      {/* ── Features bar ── */}
      <section className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 divide-x divide-gray-100">
          {features.map(f => (
            <div key={f.title} className="flex items-center gap-3 px-4 first:pl-0">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">{f.title}</p>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Shop by Category ── (PayeeShop card style) */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Shop by Category</h2>
          <Link href="/products" className="text-sm text-primary hover:underline flex items-center gap-1 font-medium">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {staticCategories.map(cat => (
            <Link key={cat.name} href={cat.href}>
              <div className="bg-white rounded border border-gray-200 hover:shadow-md transition-shadow cursor-pointer overflow-hidden group">
                <div className="p-4 pb-0">
                  <h3 className="text-base font-bold text-gray-800 mb-0.5">{cat.name}</h3>
                  {/* Orange underline accent */}
                  <div className="w-8 h-0.5 bg-primary mb-1" />
                  <p className="text-xs text-gray-500 mb-3">{cat.count}</p>
                </div>
                <div className="h-28 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Flash Sale ── */}
      {(flashSale?.products.length ?? 0) > 0 && (
        <section className="bg-white border-y border-gray-200 py-10">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <Zap className="w-5 h-5 text-red-500 fill-red-500" />
                    <h2 className="text-xl font-bold text-gray-800">Flash Sale</h2>
                  </div>
                  <p className="text-xs text-gray-500">Deals end in:</p>
                </div>
                <div className="hidden md:block">
                  <FlashSaleTimer />
                </div>
              </div>
              <Link href="/products?isFlashSale=true" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {loadingFlash ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {flashSale?.products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Featured Products ── */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Featured Products</h2>
            <div className="w-10 h-0.5 bg-primary mt-1" />
          </div>
          <Link href="/products?featured=true" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loadingFeatured ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded" />)}
          </div>
        ) : featured?.products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p>No featured products yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured?.products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* ── New Arrivals ── */}
      {(newest?.products.length ?? 0) > 0 && (
        <section className="bg-white border-t border-gray-200 py-10">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">New Arrivals</h2>
                <div className="w-10 h-0.5 bg-primary mt-1" />
              </div>
              <Link href="/products?sortBy=newest" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {newest?.products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ── */}
      <section style={{ background: "#1a2035" }} className="py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Join ShopLux Today</h2>
          <p className="text-white/60 mb-8">Create an account to track orders, save wishlists, and get exclusive deals.</p>
          <button
            onClick={() => navigate("/register")}
            className="bg-primary text-white font-bold px-10 py-3 rounded hover:bg-primary/90 transition-colors text-base"
          >
            Get started for free
          </button>
        </div>
      </section>
    </main>
  );
}
