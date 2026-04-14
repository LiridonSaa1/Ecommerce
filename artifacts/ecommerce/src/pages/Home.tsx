import { Link, useLocation } from "wouter";
import { ArrowRight, Zap, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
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
    <div className="flex items-center gap-2">
      {[pad(time.h), pad(time.m), pad(time.s)].map((val, i) => (
        <span key={i}>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/20 backdrop-blur font-mono font-bold text-lg">{val}</span>
          {i < 2 && <span className="text-white/80 font-bold mx-1">:</span>}
        </span>
      ))}
    </div>
  );
}

const categories = [
  { name: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop", href: "/products?category=Electronics" },
  { name: "Fashion", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop", href: "/products?category=Fashion" },
  { name: "Home", image: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400&h=400&fit=crop", href: "/products?category=Home" },
  { name: "Beauty", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=400&fit=crop", href: "/products?category=Beauty" },
  { name: "Sports", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop", href: "/products?category=Sports" },
  { name: "Books", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=400&fit=crop", href: "/products?category=Books" },
];

const features = [
  { icon: Truck, title: "Free Shipping", desc: "On orders over $50" },
  { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected" },
  { icon: RefreshCw, title: "Easy Returns", desc: "30-day policy" },
  { icon: Zap, title: "Fast Delivery", desc: "2-5 business days" },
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
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary via-primary/90 to-indigo-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-white blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Zap className="w-4 h-4 text-amber-300" />
              Flash Sale — Up to 50% off today
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Discover Premium<br />Products You'll Love
            </h1>
            <p className="text-lg text-white/80 mb-8 max-w-md">
              Shop thousands of curated products from top brands, delivered fast and backed by our 30-day return policy.
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <Button onClick={() => navigate("/products")} size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold">
                Shop Now <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Button onClick={() => navigate("/products?featured=true")} size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                View Featured
              </Button>
            </div>
          </div>
          <div className="flex-1 flex justify-center">
            <div className="grid grid-cols-2 gap-3 max-w-sm">
              {[
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop",
                "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=200&h=200&fit=crop",
                "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=200&h=200&fit=crop",
                "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=200&h=200&fit=crop",
              ].map((src, i) => (
                <div key={i} className={`rounded-2xl overflow-hidden ${i === 1 ? "mt-6" : ""} ${i === 3 ? "-mt-6" : ""}`}>
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map(f => (
            <div key={f.title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">{f.title}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Shop by Category</h2>
          <Link href="/products" className="text-sm text-primary hover:underline flex items-center gap-1">
            All categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {categories.map(cat => (
            <Link key={cat.name} href={cat.href}>
              <div className="group flex flex-col items-center gap-2 cursor-pointer">
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-muted">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <span className="text-sm font-medium text-center">{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Sale */}
      {(flashSale?.products.length ?? 0) > 0 && (
        <section className="bg-gradient-to-r from-destructive/5 via-orange-50/50 to-destructive/5 dark:from-destructive/10 dark:via-orange-950/20 dark:to-destructive/10 border-y border-destructive/10 py-10">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-5 h-5 text-destructive" />
                    <h2 className="text-2xl font-bold text-destructive">Flash Sale</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">Deals end in:</p>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <FlashSaleTimer />
                </div>
              </div>
              <Link href="/products?isFlashSale=true" className="text-sm text-destructive hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {loadingFlash ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {flashSale?.products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Featured Products</h2>
          <Link href="/products?featured=true" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loadingFeatured ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
          </div>
        ) : featured?.products.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No featured products yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured?.products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Newest */}
      {(newest?.products.length ?? 0) > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">New Arrivals</h2>
            <Link href="/products?sortBy=newest" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {newest?.products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="bg-primary/5 border-t border-border py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Join ShopLux Today</h2>
          <p className="text-muted-foreground mb-8">Create an account to track orders, save wishlists, and get exclusive deals.</p>
          <Button onClick={() => navigate("/register")} size="lg">
            Get started for free
          </Button>
        </div>
      </section>
    </main>
  );
}
