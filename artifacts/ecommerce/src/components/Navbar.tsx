import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Heart, User, Search, Menu, X, Package, ChevronDown, Phone, Zap, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useGetCart, useGetProductSuggestions } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

/* ─── Brand palette ─────────────────────────────────────────── */
const C = {
  bg1:    "#0b0f1a",   /* deepest header row */
  bg2:    "#111827",   /* nav row            */
  cyan:   "#22d3ee",   /* electric cyan      */
  cyanD:  "#06b6d4",   /* slightly darker    */
  cyanDk: "#0891b2",   /* hover              */
  glass:  "rgba(255,255,255,0.07)",
  glassH: "rgba(255,255,255,0.12)",
};

function useDebounce<T>(value: T, delay: number): T {
  const [d, setD] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setD(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return d;
}

const navLinks = [
  { href: "/products?isFlashSale=true", label: "Specials" },
  { href: "/products", label: "Products" },
  { href: "/products?category=Electronics", label: "Electronics" },
  { href: "/products?category=Fashion", label: "Fashion" },
  { href: "/products?category=Sports", label: "Sports" },
];

const categoryLinks = [
  { href: "/products", label: "Shop All", emoji: "🛍️" },
  { href: "/products?category=Electronics", label: "Electronics", emoji: "📱" },
  { href: "/products?category=Fashion", label: "Fashion", emoji: "👗" },
  { href: "/products?category=Home", label: "Home & Living", emoji: "🏠" },
  { href: "/products?category=Beauty", label: "Beauty", emoji: "💄" },
  { href: "/products?category=Sports", label: "Sports", emoji: "⚽" },
  { href: "/products?isFlashSale=true", label: "Flash Sale", emoji: "⚡" },
];

export function Navbar() {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const debouncedQ = useDebounce(searchQuery, 300);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const catMenuRef = useRef<HTMLDivElement>(null);
  const isAdmin = location.startsWith("/admin");

  const { data: cart } = useGetCart({ query: { enabled: !!user } });
  const { data: suggestions } = useGetProductSuggestions(
    { q: debouncedQ },
    { query: { enabled: debouncedQ.length >= 2 } }
  );

  const cartCount = cart?.items.filter(i => !i.savedForLater).reduce((s, i) => s + i.quantity, 0) ?? 0;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) setCatMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function doSearch() {
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  }

  /* ── Admin header ─────────────────────────────────────────── */
  if (isAdmin) {
    return (
      <header className="sticky top-0 z-50 bg-sidebar border-b border-sidebar-border">
        <div className="flex items-center h-14 px-4 gap-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2 font-bold text-lg text-foreground">
            <Package className="w-5 h-5 text-primary" />
            <span>ShopLux Admin</span>
          </Link>
          <nav className="flex items-center gap-1 ml-6">
            {[
              { href: "/admin/dashboard", label: "Dashboard" },
              { href: "/admin/products", label: "Products" },
              { href: "/admin/categories", label: "Categories" },
              { href: "/admin/orders", label: "Orders" },
              { href: "/admin/users", label: "Users" },
              { href: "/admin/reviews", label: "Reviews" },
              { href: "/admin/coupons", label: "Coupons" },
            ].map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                  location === link.href
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              View Store
            </Link>
          </div>
        </div>
      </header>
    );
  }

  /* ── Store header ─────────────────────────────────────────── */
  return (
    <header className="sticky top-0 z-50" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.5)" }}>

      {/* ── Announcement bar ── */}
      <div style={{ background: `linear-gradient(90deg, ${C.cyanDk}, #7c3aed, ${C.cyanDk})`, backgroundSize: "200% 100%", animation: "shimmer 4s linear infinite" }}>
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-center gap-2 text-white text-xs font-medium">
          <Zap className="w-3 h-3 flex-shrink-0" />
          <span>Summer Sale &mdash; up to <strong>40% OFF</strong> sitewide &nbsp;|&nbsp; Free shipping on orders over $50</span>
          <Sparkles className="w-3 h-3 flex-shrink-0" />
        </div>
      </div>

      {/* ── Row 1: Logo | Search | WhatsApp ── */}
      <div style={{ background: C.bg1, borderBottom: `1px solid ${C.glass}` }}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">

          {/* Logo */}
          <Link href="/" className="flex-shrink-0 flex items-center gap-3">
            <div className="relative w-10 h-10 flex-shrink-0">
              <div style={{ background: `linear-gradient(135deg, ${C.cyan}, #7c3aed)` }} className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg">
                <Package className="w-5 h-5 text-white" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full flex items-center justify-center" style={{ background: C.cyan }}>
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              </span>
            </div>
            <div className="hidden sm:block leading-tight">
              <span className="block text-xl font-extrabold text-white tracking-tight" style={{ fontFamily: "'Open Sans', sans-serif", letterSpacing: "-0.02em" }}>
                ShopLux
              </span>
              <span className="block text-[10px] tracking-[0.25em] uppercase font-semibold" style={{ color: C.cyan }}>
                Market
              </span>
            </div>
          </Link>

          {/* Search bar */}
          <div ref={searchRef} className="flex-1 max-w-2xl mx-4 relative hidden md:flex">
            <div className="flex w-full rounded-full overflow-hidden" style={{ boxShadow: `0 0 0 2px ${C.glass}, 0 2px 8px rgba(0,0,0,0.3)` }}>
              <input
                type="search"
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={e => { if (e.key === "Enter") doSearch(); }}
                placeholder="Search millions of products..."
                className="flex-1 px-5 py-2.5 bg-white text-gray-800 text-sm placeholder:text-gray-400 focus:outline-none border-0"
              />
              <button
                onClick={doSearch}
                className="px-6 py-2.5 text-white text-sm font-bold flex items-center gap-2 flex-shrink-0 transition-all"
                style={{ background: `linear-gradient(90deg, ${C.cyanD}, ${C.cyanDk})` }}
                onMouseEnter={e => (e.currentTarget.style.filter = "brightness(1.15)")}
                onMouseLeave={e => (e.currentTarget.style.filter = "")}
              >
                <Search className="w-4 h-4" />
                Search
              </button>
            </div>

            {/* Search suggestions */}
            {searchOpen && suggestions && suggestions.length > 0 && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl overflow-hidden z-50 border border-gray-100">
                {suggestions.map(s => (
                  <button
                    key={s.id}
                    onClick={() => { navigate(`/products/${s.id}`); setSearchOpen(false); setSearchQuery(""); }}
                    className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 text-left transition-colors border-b border-gray-50 last:border-0"
                  >
                    <img src={s.image || ""} alt={s.name} className="w-10 h-10 rounded-lg object-contain bg-gray-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{s.name}</p>
                      <p className="text-xs text-gray-500">{s.category}</p>
                    </div>
                    <span className="text-sm font-bold" style={{ color: C.cyanDk }}>{formatPrice(s.price)}</span>
                  </button>
                ))}
                {debouncedQ && (
                  <button
                    onClick={() => { navigate(`/products?search=${encodeURIComponent(searchQuery)}`); setSearchOpen(false); setSearchQuery(""); }}
                    className="flex items-center gap-2 w-full px-4 py-3 border-t border-gray-100 text-sm hover:bg-gray-50 transition-colors font-medium"
                    style={{ color: C.cyanDk }}
                  >
                    <Search className="w-4 h-4" />
                    Search for &ldquo;{searchQuery}&rdquo;
                  </button>
                )}
              </div>
            )}
          </div>

          {/* WhatsApp CTA */}
          <a
            href="https://wa.me/"
            className="hidden lg:flex items-center gap-3 px-4 py-2.5 rounded-xl flex-shrink-0 transition-all group"
            style={{ background: C.glass, border: `1px solid ${C.glass}` }}
            onMouseEnter={e => (e.currentTarget.style.background = C.glassH)}
            onMouseLeave={e => (e.currentTarget.style.background = C.glass)}
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `rgba(34,211,238,0.15)` }}>
              <Phone className="w-4 h-4" style={{ color: C.cyan }} />
            </div>
            <div className="leading-tight">
              <p className="text-[10px] text-white/50 uppercase tracking-widest">WhatsApp</p>
              <p className="text-sm font-bold text-white">+1 800 SHOPLUX</p>
            </div>
          </a>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            className="md:hidden p-2 rounded-lg transition-colors ml-auto text-white"
            style={{ background: C.glass }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* ── Row 2: Categories | Nav links | Icons ── */}
      <div className="hidden md:block" style={{ background: C.bg2 }}>
        <div className="max-w-7xl mx-auto px-4 flex items-center h-11">

          {/* Categories dropdown */}
          <div ref={catMenuRef} className="relative flex-shrink-0">
            <button
              onClick={() => setCatMenuOpen(v => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white transition-all"
              style={{
                background: catMenuOpen ? C.cyanDk : `linear-gradient(90deg, ${C.cyanD}, #7c3aed)`,
                boxShadow: catMenuOpen ? "none" : `0 0 16px rgba(6,182,212,0.35)`,
              }}
              onMouseEnter={e => { if (!catMenuOpen) e.currentTarget.style.filter = "brightness(1.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.filter = ""; }}
            >
              <Menu className="w-4 h-4" />
              SHOP BY CATEGORIES
              <ChevronDown className={cn("w-3.5 h-3.5 transition-transform duration-200", catMenuOpen && "rotate-180")} />
            </button>

            {catMenuOpen && (
              <div className="absolute top-full left-0 mt-2 w-60 rounded-xl overflow-hidden z-50 shadow-2xl" style={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.08)" }}>
                {categoryLinks.map((cat, i) => (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onClick={() => setCatMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 transition-colors"
                    style={{ borderBottom: i < categoryLinks.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}
                    onMouseEnter={e => { e.currentTarget.style.background = `rgba(34,211,238,0.1)`; e.currentTarget.style.color = C.cyan; }}
                    onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.color = ""; }}
                  >
                    <span className="text-base">{cat.emoji}</span>
                    {cat.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Nav links */}
          <nav className="flex items-center ml-4">
            {navLinks.map(link => {
              const active = location === link.href || location.startsWith(link.href + "?");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap group"
                  style={{ color: active ? C.cyan : "rgba(255,255,255,0.65)" }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.color = "#fff"; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.color = "rgba(255,255,255,0.65)"; }}
                >
                  {link.label}
                  <span
                    className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full transition-all duration-200"
                    style={{ background: C.cyan, opacity: active ? 1 : 0, transform: active ? "scaleX(1)" : "scaleX(0)" }}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right icons */}
          <div className="ml-auto flex items-center gap-1">

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="p-2 rounded-lg transition-colors"
              style={{ color: "rgba(255,255,255,0.6)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = C.cyan; (e.currentTarget as HTMLElement).style.background = "rgba(34,211,238,0.1)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)"; (e.currentTarget as HTMLElement).style.background = ""; }}
            >
              <Heart className="w-5 h-5" />
            </Link>

            {/* User */}
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors"
                  style={{ color: "rgba(255,255,255,0.6)", background: userMenuOpen ? "rgba(34,211,238,0.1)" : "" }}
                  onMouseEnter={e => { e.currentTarget.style.color = C.cyan; e.currentTarget.style.background = "rgba(34,211,238,0.1)"; }}
                  onMouseLeave={e => { if (!userMenuOpen) { e.currentTarget.style.color = "rgba(255,255,255,0.6)"; e.currentTarget.style.background = ""; } }}
                >
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: `linear-gradient(135deg, ${C.cyanD}, #7c3aed)` }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-white/80 max-w-[80px] truncate hidden lg:block">{user.name?.split(" ")[0]}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl overflow-hidden z-50 shadow-2xl" style={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(34,211,238,0.05)" }}>
                      <p className="text-sm font-bold text-white truncate">{user.name}</p>
                      <p className="text-xs text-white/40 truncate">{user.email}</p>
                    </div>
                    {[
                      { href: "/profile", label: "My Profile" },
                      { href: "/orders", label: "My Orders" },
                      { href: "/wishlist", label: "My Wishlist" },
                      ...(user.role === "admin" ? [{ href: "/admin/dashboard", label: "Admin Panel" }] : []),
                    ].map(item => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm text-white/60 transition-colors"
                        onMouseEnter={e => { e.currentTarget.style.background = "rgba(34,211,238,0.08)"; e.currentTarget.style.color = C.cyan; }}
                        onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.color = ""; }}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-400 transition-colors"
                        onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.1)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "")}
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                style={{ color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.12)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = C.cyan; (e.currentTarget as HTMLElement).style.color = C.cyan; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.12)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.7)"; }}
              >
                <User className="w-4 h-4" />
                Sign In
              </Link>
            )}

            {/* Cart */}
            <Link
              href="/cart"
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ml-1 text-sm font-bold text-white"
              style={{ background: `linear-gradient(90deg, ${C.cyanD}, #0891b2)` }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.filter = "brightness(1.1)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.filter = ""; }}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden lg:inline">Cart</span>
              {cartCount > 0 && (
                <span className="ml-0.5 min-w-[18px] h-[18px] bg-white text-[10px] font-extrabold rounded-full flex items-center justify-center px-1" style={{ color: C.cyanDk }}>
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div className="md:hidden px-4 py-4 space-y-4" style={{ background: C.bg2, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex rounded-full overflow-hidden shadow">
            <input
              type="search"
              placeholder="Search products..."
              className="flex-1 px-4 py-2.5 bg-white text-gray-800 text-sm placeholder:text-gray-400 focus:outline-none"
              onKeyDown={e => {
                if (e.key === "Enter") {
                  navigate(`/products?search=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                  setMobileOpen(false);
                }
              }}
            />
            <button className="px-5 py-2.5 text-white text-sm font-bold" style={{ background: `linear-gradient(90deg, ${C.cyanD}, ${C.cyanDk})` }}>
              <Search className="w-4 h-4" />
            </button>
          </div>
          <nav className="flex flex-col gap-0.5">
            {categoryLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 transition-colors"
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(34,211,238,0.1)"; e.currentTarget.style.color = C.cyan; }}
                onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.color = ""; }}
              >
                <span>{link.emoji}</span>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex gap-2 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            {user ? (
              <>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 rounded-lg text-sm text-white/70">
                  {user.name}
                </Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} className="flex-1 text-center px-3 py-2 rounded-lg text-sm text-red-400">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 rounded-lg text-sm text-white/70 border border-white/10">
                  Sign In
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 rounded-lg text-sm font-bold text-white" style={{ background: `linear-gradient(90deg, ${C.cyanD}, #7c3aed)` }}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
