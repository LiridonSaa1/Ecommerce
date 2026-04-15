import { Link, useLocation } from "wouter";
import { ArrowRight, Zap, ShieldCheck, Truck, RefreshCw, Star, Trophy } from "lucide-react";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect } from "react";

/* ── Brand palette (matches header) ─────────────────── */
const CYAN_D  = "#06b6d4";
const PURPLE  = "#7c3aed";

/* ── Countdown Timer ─────────────────────────────────── */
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
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-white font-mono font-bold text-lg" style={{ background: "#0f172a" }}>{val}</span>
          {i < 2 && <span className="text-gray-400 font-bold mx-1">:</span>}
        </span>
      ))}
    </div>
  );
}

/* ── Static data ─────────────────────────────────────── */
const staticCategories = [
  { name: "Shop All",    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=260&fit=crop", href: "/products",                          count: "20 items" },
  { name: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=260&fit=crop", href: "/products?category=Electronics", count: "6 items"  },
  { name: "Fashion",     image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=260&fit=crop", href: "/products?category=Fashion",     count: "4 items"  },
  { name: "Sports",      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=260&fit=crop", href: "/products?category=Sports",      count: "4 items"  },
  { name: "Beauty",      image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=260&fit=crop", href: "/products?category=Beauty",      count: "3 items"  },
];

const features = [
  { icon: Truck,       title: "Free Shipping",  desc: "On orders over $50"  },
  { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected"       },
  { icon: RefreshCw,   title: "Easy Returns",   desc: "30-day policy"        },
  { icon: Star,        title: "Top Rated",      desc: "5-star support"       },
];

/* ── 3 New Arrivals promo banners ─────────────────────
   Each has: bg color, heading, subtitle, CTA, image url,
   button color, text alignment                           */
const newArrivalBanners = [
  {
    bg: "#e53e3e",           /* red */
    heading: "New Apple Watch",
    sub: "Get up to 20% Save",
    btn: "#f5a623",
    btnText: "Shop Now",
    href: "/products?category=Electronics",
    img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=320&h=280&fit=crop&q=80",
    imgStyle: { bottom: 0, right: "12px", height: "190px", width: "auto" },
  },
  {
    bg: "#2d3748",           /* dark slate */
    heading: "Apple MacBook Pro",
    sub: "With M3 Chip Inside",
    btn: "#e53e3e",
    btnText: "Go, Shop",
    href: "/products?category=Electronics",
    img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=320&h=240&fit=crop&q=80",
    imgStyle: { bottom: "8px", right: "8px", height: "165px", width: "auto" },
  },
  {
    bg: "#f5a623",           /* amber */
    heading: "Apple iPad Pro",
    sub: "Get 25% Save",
    btn: "#e53e3e",
    btnText: "Shop Now",
    href: "/products?category=Electronics",
    img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=320&h=240&fit=crop&q=80",
    imgStyle: { bottom: "8px", right: "4px", height: "170px", width: "auto" },
  },
];

/* ── Section heading ─────────────────────────────────── */
function SectionHeading({ title, href, icon }: { title: string; href: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-xl font-extrabold text-gray-900">{title}</h2>
        </div>
        <div className="mt-1 h-[3px] w-12 rounded-full" style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }} />
      </div>
      <Link href={href} className="flex items-center gap-1.5 text-sm font-semibold transition-colors" style={{ color: CYAN_D }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = PURPLE}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = CYAN_D}
      >
        View all <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════════════════ */
export default function Home() {
  const [, navigate] = useLocation();

  const { data: featured, isLoading: loadingFeatured } = useListProducts(
    { featured: "true", limit: "8" } as any,
    { query: { queryKey: ["listProducts", "featured"] } }
  );
  const { data: flashSale, isLoading: loadingFlash } = useListProducts(
    { isFlashSale: "true" as any, limit: "4" } as any,
    { query: { queryKey: ["listProducts", "flashSale"] } }
  );
  const { data: newest } = useListProducts(
    { sortBy: "newest", limit: "8" } as any,
    { query: { queryKey: ["listProducts", "newest"] } }
  );
  const { data: bestSellers, isLoading: loadingBest } = useListProducts(
    { sortBy: "rating", limit: "8" } as any,
    { query: { queryKey: ["listProducts", "bestsellers"] } }
  );

  return (
    <main className="min-h-screen" style={{ background: "#f4f4f4" }}>

      {/* ══════════════════════════════════════════
          HERO BANNER
         ══════════════════════════════════════════ */}
      <div className="px-3 pt-3 pb-0">
        <section
          className="relative overflow-hidden rounded-xl w-full"
          style={{ background: "#d9534f", minHeight: 460 }}
        >
          <div className="flex items-stretch h-full min-h-[460px]">
            <div className="w-[28%] pl-14 pr-4 py-10 z-10 flex flex-col justify-center">
              <p className="text-white/75 text-lg font-normal mb-2" style={{ fontStyle: "italic" }}>Save on big sale</p>
              <h1 className="text-[3.2rem] font-extrabold text-white leading-[1.1] mb-8">Apple<br />iPhone</h1>
              <button
                onClick={() => navigate("/products?category=Electronics")}
                className="self-start text-white font-bold px-8 py-3 rounded-lg transition-all text-base"
                style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
                onMouseEnter={e => (e.currentTarget.style.filter = "brightness(1.12)")}
                onMouseLeave={e => (e.currentTarget.style.filter = "")}
              >
                Shop Now
              </button>
            </div>
            <div className="flex-1 flex items-end justify-center z-10">
              <img
                src="https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=520&h=480&fit=crop&q=90"
                alt="iPhone hero"
                className="object-contain"
                style={{ maxHeight: 450, width: "auto" }}
              />
            </div>
            <div className="w-[28%] pr-14 pl-4 py-10 z-10 flex flex-col justify-center items-end text-right">
              <h2 className="text-[3.2rem] font-extrabold text-white leading-[1.1] mb-5">Smart<br />Phone</h2>
              <div className="mb-5 px-5 py-2 text-sm font-semibold text-white border border-white/40 rounded-lg">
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
              <div className="bg-white border border-gray-200 hover:shadow-md transition-all cursor-pointer overflow-hidden group rounded-xl">
                <div className="px-4 pt-4 pb-2">
                  <h3 className="text-[15px] font-bold text-gray-800">{cat.name}</h3>
                  <div className="h-[3px] w-8 rounded-full mt-1 mb-1.5" style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }} />
                  <p className="text-xs text-gray-400">{cat.count}</p>
                </div>
                <div className="h-32 overflow-hidden bg-gray-50">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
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
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {features.map(f => (
              <div key={f.title} className="flex items-center gap-3 px-6 py-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(6,182,212,0.1)" }}>
                  <f.icon className="w-5 h-5" style={{ color: CYAN_D }} />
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
          <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-5">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <Zap className="w-5 h-5 fill-red-500 text-red-500" />
                    <h2 className="text-xl font-extrabold text-gray-900">Flash Sale</h2>
                  </div>
                  <p className="text-xs text-gray-400">Deals end in:</p>
                </div>
                <div className="hidden md:block"><FlashSaleTimer /></div>
              </div>
              <Link href="/products?isFlashSale=true" className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: CYAN_D }}>
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {loadingFlash ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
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
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
          <SectionHeading
            title="Featured Products"
            href="/products?featured=true"
            icon={<Star className="w-5 h-5" style={{ color: CYAN_D }} />}
          />
          {loadingFeatured ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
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
          NEW ARRIVALS — 3 PROMO BANNER CARDS
         ══════════════════════════════════════════ */}
      <div className="px-4 pt-8 max-w-[1400px] mx-auto">
        {/* Section title */}
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-gray-900">New Arrivals</h2>
          <div className="mt-1 h-[3px] w-12 rounded-full" style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }} />
        </div>

        {/* 3 promo cards — matching the reference image */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {newArrivalBanners.map((b, i) => (
            <Link key={i} href={b.href}>
              <div
                className="relative overflow-hidden rounded-2xl cursor-pointer group"
                style={{ background: b.bg, minHeight: 200 }}
              >
                {/* Text on left */}
                <div className="relative z-10 px-7 py-7 flex flex-col items-start" style={{ maxWidth: "60%" }}>
                  <h3 className="text-xl font-extrabold text-white leading-tight mb-1.5">{b.heading}</h3>
                  <p className="text-sm text-white/80 mb-5">{b.sub}</p>
                  <button
                    className="px-5 py-2 rounded-sm text-sm font-bold text-white transition-all group-hover:scale-105"
                    style={{ background: b.btn }}
                  >
                    {b.btnText}
                  </button>
                </div>

                {/* Product image — absolute on the right */}
                <img
                  src={b.img}
                  alt={b.heading}
                  className="absolute object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-xl"
                  style={{ ...b.imgStyle }}
                />

                {/* Subtle inner glow overlay on hover */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          BEST SELLERS
         ══════════════════════════════════════════ */}
      <div className="px-4 pt-8 max-w-[1400px] mx-auto">
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
          <SectionHeading
            title="Best Sellers"
            href="/products?sortBy=rating"
            icon={<Trophy className="w-5 h-5" style={{ color: "#f59e0b" }} />}
          />
          {loadingBest ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
            </div>
          ) : (bestSellers?.products.length ?? 0) === 0 ? (
            <div className="text-center py-16 text-gray-400">No products yet.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {bestSellers?.products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          NEW ARRIVALS PRODUCT GRID
         ══════════════════════════════════════════ */}
      {(newest?.products.length ?? 0) > 0 && (
        <div className="px-4 pt-6 max-w-[1400px] mx-auto">
          <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
            <SectionHeading title="Just Arrived" href="/products?sortBy=newest" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {newest?.products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          CTA FOOTER BANNER
         ══════════════════════════════════════════ */}
      <section className="mt-10 py-16" style={{ background: "linear-gradient(135deg, #0b0f1a 0%, #1e1b4b 100%)" }}>
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-extrabold text-white mb-3">Join ShopLux Today</h2>
          <p className="text-white/50 mb-8">Create an account to track orders, save wishlists, and get exclusive deals.</p>
          <button
            onClick={() => navigate("/register")}
            className="text-white font-bold px-10 py-3 rounded-lg transition-all text-base"
            style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
            onMouseEnter={e => (e.currentTarget.style.filter = "brightness(1.12)")}
            onMouseLeave={e => (e.currentTarget.style.filter = "")}
          >
            Get Started
          </button>
        </div>
      </section>

    </main>
  );
}
