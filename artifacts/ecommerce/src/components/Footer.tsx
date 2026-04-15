import { Link } from "wouter";
import { Package, Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer style={{ background: "#1a2035", color: "#fff" }}>
      {/* Top section */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Column 1 — About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-[#f5a623] rounded flex items-center justify-center flex-shrink-0">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div className="leading-tight">
                <span className="block text-lg font-extrabold text-white tracking-tight">ShopLux</span>
                <span className="block text-[10px] text-white/50 tracking-widest uppercase">Market</span>
              </div>
            </div>
            <p className="text-white/50 text-sm leading-relaxed mb-5">
              Your one-stop destination for premium products at unbeatable prices. Shop thousands of curated items from top brands.
            </p>
            <div className="flex items-center gap-3">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded bg-white/10 hover:bg-[#f5a623] flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4 text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 — Customer Service */}
          <div>
            <h3 className="text-white font-bold text-base mb-4 uppercase tracking-wide">
              Customer Service
              <div className="w-8 h-0.5 bg-[#f5a623] mt-2" />
            </h3>
            <ul className="space-y-2.5">
              {[
                { href: "/profile", label: "My Account" },
                { href: "/orders", label: "Track My Order" },
                { href: "/cart", label: "My Cart" },
                { href: "/wishlist", label: "My Wishlist" },
                { href: "/register", label: "Create Account" },
              ].map(item => (
                <li key={item.href}>
                  <Link href={item.href} className="text-white/50 hover:text-[#f5a623] text-sm transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Categories */}
          <div>
            <h3 className="text-white font-bold text-base mb-4 uppercase tracking-wide">
              Categories
              <div className="w-8 h-0.5 bg-[#f5a623] mt-2" />
            </h3>
            <ul className="space-y-2.5">
              {[
                { href: "/products?category=Electronics", label: "Electronics" },
                { href: "/products?category=Fashion", label: "Fashion" },
                { href: "/products?category=Home", label: "Home & Living" },
                { href: "/products?category=Beauty", label: "Beauty" },
                { href: "/products?category=Sports", label: "Sports" },
                { href: "/products?isFlashSale=true", label: "Flash Sale" },
              ].map(item => (
                <li key={item.href}>
                  <Link href={item.href} className="text-white/50 hover:text-[#f5a623] text-sm transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Contact + Newsletter */}
          <div>
            <h3 className="text-white font-bold text-base mb-4 uppercase tracking-wide">
              Contact Us
              <div className="w-8 h-0.5 bg-[#f5a623] mt-2" />
            </h3>
            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-3 text-sm text-white/50">
                <MapPin className="w-4 h-4 text-[#f5a623] flex-shrink-0 mt-0.5" />
                123 Market Street, San Francisco, CA 94103
              </li>
              <li className="flex items-center gap-3 text-sm text-white/50">
                <Phone className="w-4 h-4 text-[#f5a623] flex-shrink-0" />
                +1 800 SHOPLUX
              </li>
              <li className="flex items-center gap-3 text-sm text-white/50">
                <Mail className="w-4 h-4 text-[#f5a623] flex-shrink-0" />
                support@shoplux.com
              </li>
            </ul>
            {/* Newsletter */}
            <div>
              <p className="text-white/70 text-xs mb-2 font-semibold uppercase tracking-wide">Newsletter</p>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="flex-1 px-3 py-2 text-sm bg-white/10 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-[#f5a623] rounded-l"
                />
                <button className="px-4 py-2 bg-[#f5a623] hover:bg-[#e09615] text-white text-sm font-semibold rounded-r transition-colors">
                  Go
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-white/40 text-xs">
            © {new Date().getFullYear()} ShopLux Market. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {["Privacy Policy", "Terms of Service", "Sitemap"].map(item => (
              <a key={item} href="#" className="text-white/40 hover:text-white/70 text-xs transition-colors">
                {item}
              </a>
            ))}
          </div>
          {/* Payment icons */}
          <div className="flex items-center gap-2">
            {["VISA", "MC", "PayPal", "Amex"].map(card => (
              <span key={card} className="px-2 py-0.5 bg-white/10 text-white/50 text-[10px] font-bold rounded">
                {card}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
