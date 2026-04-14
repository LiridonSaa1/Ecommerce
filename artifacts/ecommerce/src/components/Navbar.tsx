import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Heart, User, Sun, Moon, Search, Menu, X, Package, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useGetCart, useGetProductSuggestions } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function Navbar() {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const debouncedQ = useDebounce(searchQuery, 300);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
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
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const navCategories = ["Electronics", "Fashion", "Home", "Beauty", "Sports"];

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
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-sidebar-accent transition-colors">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              View Store
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      {/* Top bar */}
      <div className="border-b border-border/50 bg-primary/5 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>Free shipping on orders over $50</span>
          <span>Flash Sale: Up to 50% off selected items</span>
          <span>Track your order</span>
        </div>
      </div>

      {/* Main navbar */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="hidden sm:block">ShopLux</span>
          </Link>

          {/* Search */}
          <div ref={searchRef} className="flex-1 max-w-xl mx-4 relative hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search products, brands..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-muted/50 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            {searchOpen && suggestions && suggestions.length > 0 && (
              <div className="absolute top-full mt-2 w-full bg-popover border border-popover-border rounded-xl shadow-lg overflow-hidden z-50">
                {suggestions.map(s => (
                  <button
                    key={s.id}
                    onClick={() => { navigate(`/products/${s.id}`); setSearchOpen(false); setSearchQuery(""); }}
                    className="flex items-center gap-3 w-full px-4 py-3 hover:bg-accent text-left transition-colors"
                  >
                    <img src={s.image || "/placeholder.png"} alt={s.name} className="w-10 h-10 rounded-lg object-cover bg-muted" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.category}</p>
                    </div>
                    <span className="text-sm font-semibold text-primary">{formatPrice(s.price)}</span>
                  </button>
                ))}
                {debouncedQ && (
                  <button
                    onClick={() => { navigate(`/products?search=${encodeURIComponent(searchQuery)}`); setSearchOpen(false); setSearchQuery(""); }}
                    className="flex items-center gap-2 w-full px-4 py-3 border-t border-border text-sm text-primary hover:bg-accent transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    Search for "{searchQuery}"
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 ml-auto">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user && (
              <Link href="/wishlist" className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                <Heart className="w-5 h-5" />
              </Link>
            )}

            <Link href="/cart" className="relative p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  className="flex items-center gap-2 ml-1 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:block text-sm font-medium">{user.name.split(" ")[0]}</span>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-popover border border-popover-border rounded-xl shadow-lg overflow-hidden z-50">
                    <div className="px-3 py-2.5 border-b border-border">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    {[
                      { href: "/profile", label: "Profile" },
                      { href: "/orders", label: "Orders" },
                      { href: "/wishlist", label: "Wishlist" },
                      ...(user.role === "admin" ? [{ href: "/admin/dashboard", label: "Admin Panel" }] : []),
                    ].map(item => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                    <div className="border-t border-border">
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 ml-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Sign in</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get started</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(v => !v)} className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors ml-1">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Category nav */}
        <div className="hidden md:flex items-center gap-1 pb-2 overflow-x-auto scrollbar-hide">
          <Link
            href="/products"
            className="px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors whitespace-nowrap flex-shrink-0"
          >
            All Products
          </Link>
          {navCategories.map(cat => (
            <Link
              key={cat}
              href={`/products?category=${encodeURIComponent(cat)}`}
              className="px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors whitespace-nowrap flex-shrink-0"
            >
              {cat}
            </Link>
          ))}
          <Link
            href="/products?isFlashSale=true"
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors whitespace-nowrap flex-shrink-0"
          >
            Flash Sale
          </Link>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-muted/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              onKeyDown={e => {
                if (e.key === "Enter") {
                  navigate(`/products?search=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                  setMobileOpen(false);
                }
              }}
            />
          </div>
          <nav className="flex flex-col gap-1">
            {[
              { href: "/products", label: "All Products" },
              ...navCategories.map(c => ({ href: `/products?category=${c}`, label: c })),
              { href: "/products?featured=true", label: "Flash Sale" },
            ].map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg text-sm hover:bg-muted">Sign in</Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg text-sm bg-primary text-primary-foreground hover:bg-primary/90 text-center">Get started</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
