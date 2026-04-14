import { Link, useLocation } from "wouter";
import { ArrowRight, Zap, ShieldCheck, Truck, RefreshCw, Star } from "lucide-react";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect } from "react";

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
  { name: "Shop All",    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=260&fit=crop", href: "/products",                          count: "13 items" },
  { name: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=260&fit=crop", href: "/products?category=Electronics", count: "6 items"  },
  { name: "Fashion",     image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=260&fit=crop", href: "/products?category=Fashion",     count: "6 items"  },
  { name: "Sports",      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=260&fit=crop", href: "/products?category=Sports",      count: "8 items"  },
  { name: "Beauty",      image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=260&fit=crop", href: "/products?category=Beauty",      count: "6 items"  },
];

const features = [
  { icon: Truck,       title: "Free Shipping",  desc: "On orders over $50"  },
  { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected"       },
  { icon: RefreshCw,   title: "Easy Returns",   desc: "30-day policy"        },
  { icon: Star,        title: "Top Rated",      desc: "5-star support"       },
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
    <main className="min-h-screen" style={{ background: "#f4f4f4" }}>

      {/* ══════════════════════════════════════════
          HERO BANNER  — rounded card, near full-width
         ══════════════════════════════════════════ */}
      <div className="px-3 pt-3 pb-0">
        <section
          className="relative overflow-hidden rounded-lg w-full"
          style={{ background: "#d9534f", minHeight: 460 }}
        >
          <div className="flex items-stretch h-full min-h-[460px]">

            {/* LEFT — promotional copy */}
            <div className="w-[28%] pl-14 pr-4 py-10 z-10 flex flex-col justify-center">
              <p className="text-white/75 text-lg font-normal mb-2" style={{ fontStyle: "italic" }}>Save on big sale</p>
              <h1 className="text-[3.2rem] font-extrabold text-white leading-[1.1] mb-8">
                Apple<br />iPhone
              </h1>
              <button
                onClick={() => navigate("/products?category=Electronics")}
                className="self-start bg-[#f5a623] hover:bg-[#e09615] text-white font-bold px-8 py-3 rounded-sm transition-colors text-base"
              >
                Shop Now
              </button>
            </div>

            {/* CENTER — hero product image */}
            <div className="flex-1 flex items-end justify-center z-10">
              <img
                src="https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=520&h=480&fit=crop&q=90"
                alt="iPhone hero"
                className="object-contain"
                style={{ maxHeight: 450, width: "auto" }}
              />
            </div>

            {/* RIGHT — category feature */}
            <div className="w-[28%] pr-14 pl-4 py-10 z-10 flex flex-col justify-center items-end text-right">
              <h2 className="text-[3.2rem] font-extrabold text-white leading-[1.1] mb-5">
                Smart<br />Phone
              </h2>
              <div className="mb-5 px-5 py-2 text-sm font-semibold text-white border border-[#f5a623] rounded-sm">
                Difference Looks &amp; Stylus Everywhere!
              </div>
              <p className="text-[2.5rem] font-bold text-white">$299.00</p>
            </div>

          </div>
        </section>
      </div>

      {/* ══════════════════════════════════════════
          CATEGORY CARDS
         ══════════════════════════════════════════ */}
      <div className="px-4 pt-4 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {staticCategories.map(cat => (
            <Link key={cat.name} href={cat.href}>
              <div className="bg-white border border-gray-200 hover:shadow-md transition-shadow cursor-pointer overflow-hidden group rounded-sm">
                {/* Text area */}
                <div className="px-4 pt-4 pb-2">
                  <h3 className="text-[15px] font-bold text-gray-800">{cat.name}</h3>
                  <div className="w-8 h-[3px] bg-[#f5a623] mt-1 mb-1.5" />
                  <p className="text-xs text-gray-400">{cat.count}</p>
                </div>
                {/* Image area */}
                <div className="h-32 overflow-hidden bg-gray-50">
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
      </div>

      {/* ══════════════════════════════════════════
          FEATURES BAR
         ══════════════════════════════════════════ */}
      <div className="px-4 pt-4 max-w-[1400px] mx-auto">
        <div className="bg-white border border-gray-200 rounded-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {features.map(f => (
              <div key={f.title} className="flex items-center gap-3 px-6 py-4">
                <div className="w-10 h-10 rounded-full bg-[#f5a623]/10 flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-5 h-5 text-[#f5a623]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{f.title}</p>
                  <p className="text-xs text-gray-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          FLASH SALE
         ══════════════════════════════════════════ */}
      {(flashSale?.products.length ?? 0) > 0 && (
        <div className="px-4 pt-6 max-w-[1400px] mx-auto">
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-5">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <Zap className="w-5 h-5 text-red-500 fill-red-500" />
                    <h2 className="text-xl font-bold text-gray-800">Flash Sale</h2>
                  </div>
                  <p className="text-xs text-gray-400">Deals end in:</p>
                </div>
                <div className="hidden md:block">
                  <FlashSaleTimer />
                </div>
              </div>
              <Link href="/products?isFlashSale=true" className="text-sm text-[#f5a623] font-semibold hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {loadingFlash ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[3/4]" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {flashSale?.products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          FEATURED PRODUCTS
         ══════════════════════════════════════════ */}
      <div className="px-4 pt-6 max-w-[1400px] mx-auto">
        <div className="bg-white border border-gray-200 rounded-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Featured Products</h2>
              <div className="w-10 h-[3px] bg-[#f5a623] mt-1" />
            </div>
            <Link href="/products?featured=true" className="text-sm text-[#f5a623] font-semibold hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loadingFeatured ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-[3/4]" />)}
            </div>
          ) : featured?.products.length === 0 ? (
            <div className="text-center py-16 text-gray-400">No featured products yet.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured?.products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          NEW ARRIVALS
         ══════════════════════════════════════════ */}
      {(newest?.products.length ?? 0) > 0 && (
        <div className="px-4 pt-6 pb-6 max-w-[1400px] mx-auto">
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">New Arrivals</h2>
                <div className="w-10 h-[3px] bg-[#f5a623] mt-1" />
              </div>
              <Link href="/products?sortBy=newest" className="text-sm text-[#f5a623] font-semibold hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {newest?.products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          CTA FOOTER BANNER
         ══════════════════════════════════════════ */}
      <section style={{ background: "#1a2035" }} className="py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Join ShopLux Today</h2>
          <p className="text-white/50 mb-8">Create an account to track orders, save wishlists, and get exclusive deals.</p>
          <button
            onClick={() => navigate("/register")}
            className="bg-[#f5a623] hover:bg-[#e09615] text-white font-bold px-10 py-3 rounded transition-colors text-base"
          >
            Get Started
          </button>
        </div>
      </section>

    </main>
  );
}
