import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Heart, User, Search, Menu, X, Package, ChevronDown, Phone } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useGetCart, useGetProductSuggestions } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const navLinks = [
  { href: "/products?isFlashSale=true", label: "Specials" },
  { href: "/products", label: "Products" },
  { href: "/products?category=Electronics", label: "Electronics" },
  { href: "/products?category=Fashion", label: "Fashion" },
  { href: "/products?category=Sports", label: "Sports" },
];

const categoryLinks = [
  { href: "/products", label: "Shop All" },
  { href: "/products?category=Electronics", label: "Electronics" },
  { href: "/products?category=Fashion", label: "Fashion" },
  { href: "/products?category=Home", label: "Home" },
  { href: "/products?category=Beauty", label: "Beauty" },
  { href: "/products?category=Sports", label: "Sports" },
  { href: "/products?category=Books", label: "Books" },
  { href: "/products?isFlashSale=true", label: "Flash Sale" },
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
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setCatMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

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

  return (
    <header className="sticky top-0 z-50 shop-header shadow-md">
      {/* ── Row 1: Logo | Search | WhatsApp ── */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 flex items-center gap-2">
            <div className="w-9 h-9 bg-primary rounded flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block leading-tight">
              <span className="block text-xl font-extrabold text-white tracking-tight">ShopLux</span>
              <span className="block text-[10px] text-white/60 -mt-0.5 tracking-widest uppercase">Market</span>
            </div>
          </Link>

          {/* Search */}
          <div ref={searchRef} className="flex-1 max-w-2xl mx-4 relative hidden md:flex">
            <input
              type="search"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={e => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
                  setSearchOpen(false);
                  setSearchQuery("");
                }
              }}
              placeholder="Search the store"
              className="w-full px-5 py-2.5 rounded-l-full border-0 bg-white text-gray-800 text-sm placeholder:text-gray-400 focus:outline-none"
            />
            <button
              onClick={() => {
                if (searchQuery.trim()) {
                  navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
                  setSearchOpen(false);
                  setSearchQuery("");
                }
              }}
              className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-r-full hover:bg-primary/90 transition-colors flex items-center gap-2 flex-shrink-0"
            >
              <Search className="w-4 h-4" />
              Search
            </button>
            {/* Suggestions dropdown */}
            {searchOpen && suggestions && suggestions.length > 0 && (
              <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50">
                {suggestions.map(s => (
                  <button
                    key={s.id}
                    onClick={() => { navigate(`/products/${s.id}`); setSearchOpen(false); setSearchQuery(""); }}
                    className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 text-left transition-colors"
                  >
                    <img src={s.image || "/placeholder.png"} alt={s.name} className="w-10 h-10 rounded object-cover bg-gray-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{s.name}</p>
                      <p className="text-xs text-gray-500">{s.category}</p>
                    </div>
                    <span className="text-sm font-bold text-primary">{formatPrice(s.price)}</span>
                  </button>
                ))}
                {debouncedQ && (
                  <button
                    onClick={() => { navigate(`/products?search=${encodeURIComponent(searchQuery)}`); setSearchOpen(false); setSearchQuery(""); }}
                    className="flex items-center gap-2 w-full px-4 py-3 border-t border-gray-100 text-sm text-primary hover:bg-gray-50 transition-colors"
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
            className="hidden lg:flex items-center gap-2.5 bg-white/10 hover:bg-white/20 transition-colors px-4 py-2.5 rounded-lg flex-shrink-0"
          >
            <Phone className="w-5 h-5 text-primary" />
            <div className="leading-tight">
              <p className="text-[10px] text-white/70 uppercase tracking-wider">Whatsapp:</p>
              <p className="text-sm font-bold text-white">+1 800 SHOPLUX</p>
            </div>
          </a>

          {/* Mobile menu toggle */}
          <button onClick={() => setMobileOpen(v => !v)} className="md:hidden p-2 rounded hover:bg-white/10 transition-colors ml-auto text-white">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* ── Row 2: Categories menu | Nav links | Icons ── */}
      <div className="hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 h-11">
          {/* Shop by Categories pill */}
          <div ref={catMenuRef} className="relative flex-shrink-0">
            <button
              onClick={() => setCatMenuOpen(v => !v)}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-primary/90 transition-colors h-9"
            >
              <Menu className="w-4 h-4" />
              SHOP BY CATEGORIES
              <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", catMenuOpen && "rotate-180")} />
            </button>
            {catMenuOpen && (
              <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50">
                {categoryLinks.map(cat => (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onClick={() => setCatMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-primary/5 hover:text-primary transition-colors border-b border-gray-50 last:border-0"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Nav links */}
          <nav className="flex items-center gap-0.5 ml-2">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 text-sm text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right icons */}
          <div className="ml-auto flex items-center gap-1">
            {/* Wishlist */}
            <Link href="/wishlist" className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors">
              <Heart className="w-5 h-5" />
            </Link>

            {/* User */}
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
                >
                  <User className="w-5 h-5" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50">
                    <div className="px-3 py-2.5 border-b border-gray-100 bg-gray-50">
                      <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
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
                        className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                    <div className="border-t border-gray-100">
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors">
                <User className="w-5 h-5" />
              </Link>
            )}

            {/* Cart */}
            <Link href="/cart" className="relative p-2 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors">
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#1a2035] px-4 py-4 space-y-4">
          {/* Mobile search */}
          <div className="flex">
            <input
              type="search"
              placeholder="Search the store"
              className="flex-1 px-4 py-2.5 rounded-l-full bg-white text-gray-800 text-sm placeholder:text-gray-400 focus:outline-none"
              onKeyDown={e => {
                if (e.key === "Enter") {
                  navigate(`/products?search=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                  setMobileOpen(false);
                }
              }}
            />
            <button className="px-4 py-2.5 bg-primary text-white text-sm font-semibold rounded-r-full">
              <Search className="w-4 h-4" />
            </button>
          </div>
          {/* Mobile nav */}
          <nav className="flex flex-col gap-1">
            {categoryLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {/* Mobile auth */}
          <div className="flex gap-2 pt-2 border-t border-white/10">
            {user ? (
              <>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 rounded text-sm text-white/80 hover:bg-white/10">
                  {user.name}
                </Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} className="flex-1 text-center px-3 py-2 rounded text-sm text-red-400 hover:bg-white/10">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 rounded text-sm text-white/80 border border-white/20 hover:bg-white/10">
                  Sign In
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 rounded text-sm bg-primary text-white hover:bg-primary/90 font-medium">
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
