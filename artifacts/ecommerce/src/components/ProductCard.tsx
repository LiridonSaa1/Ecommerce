import { Link, useLocation } from "wouter";
import { Heart, ShoppingCart, Star, Eye, Zap } from "lucide-react";
import { Product } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { useAddToCart, useAddToWishlist, useRemoveFromWishlist, useGetWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useState } from "react";

const CYAN_D  = "#06b6d4";
const PURPLE  = "#7c3aed";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [hovered, setHovered] = useState(false);
  const addToCart      = useAddToCart();
  const addToWishlist  = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const { data: wishlist } = useGetWishlist({ query: { enabled: !!user } });

  const inWishlist = wishlist?.some(p => p.id === product.id);

  async function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast({ title: "Sign in to add to cart", variant: "destructive" }); return; }
    try {
      await addToCart.mutateAsync({ data: { productId: product.id, quantity: 1 } });
      toast({ title: "Added to cart ✓" });
    } catch {
      toast({ title: "Failed to add to cart", variant: "destructive" });
    }
  }

  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast({ title: "Sign in to save to wishlist", variant: "destructive" }); return; }
    try {
      if (inWishlist) {
        await removeFromWishlist.mutateAsync({ productId: product.id });
        toast({ title: "Removed from wishlist" });
      } else {
        await addToWishlist.mutateAsync({ data: { productId: product.id } });
        toast({ title: "Saved to wishlist ♡" });
      }
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    }
  }

  const discountPct = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : product.discount;

  const stars = Math.round(product.rating ?? 0);

  return (
    <Link href={`/products/${product.id}`}>
      <div
        className={cn("relative bg-white overflow-hidden cursor-pointer select-none", className)}
        style={{
          borderRadius: "18px",
          border: "1.5px solid",
          borderColor: hovered ? "#e5e7eb" : "#f0f0f0",
          transition: "transform 0.28s cubic-bezier(.22,.68,0,1.2), box-shadow 0.28s ease, border-color 0.2s ease",
          transform: hovered ? "translateY(-8px)" : "translateY(0)",
          boxShadow: hovered
            ? "0 28px 64px rgba(0,0,0,0.14), 0 4px 12px rgba(6,182,212,0.08)"
            : "0 2px 8px rgba(0,0,0,0.05)",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >

        {/* ── Image area ── */}
        <div className="relative overflow-hidden bg-gray-50" style={{ aspectRatio: "1/1" }}>
          <img
            src={product.images?.[0] || "https://placehold.co/400x400/f8f8f8/cccccc?text=No+Image"}
            alt={product.name}
            className="w-full h-full object-cover"
            style={{
              transition: "transform 0.5s ease",
              transform: hovered ? "scale(1.08)" : "scale(1)",
            }}
          />

          {/* Fade image into info area */}
          <div
            className="absolute inset-x-0 bottom-0 pointer-events-none"
            style={{
              height: "80px",
              background: "linear-gradient(to top, #fff 0%, transparent 100%)",
            }}
          />

          {/* ── Discount / Sale badges ── */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {discountPct && discountPct > 0 && (
              <span
                className="text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm"
                style={{ background: "linear-gradient(90deg, #ef4444, #f97316)" }}
              >
                -{discountPct}%
              </span>
            )}
            {product.isFlashSale && (
              <span
                className="flex items-center gap-1 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm"
                style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
              >
                <Zap className="w-3 h-3" />
                SALE
              </span>
            )}
            {product.stock === 0 && (
              <span className="text-white text-[11px] font-bold px-2.5 py-1 rounded-full bg-gray-400/90">
                Out of Stock
              </span>
            )}
          </div>

          {/* ── Side action buttons (wishlist + eye) — slide in on hover ── */}
          <div
            className="absolute top-3 right-3 flex flex-col gap-2 z-10"
            style={{
              transition: "opacity 0.2s ease, transform 0.2s ease",
              opacity: hovered ? 1 : 0,
              transform: hovered ? "translateX(0)" : "translateX(12px)",
            }}
          >
            <button
              onClick={handleWishlist}
              title={inWishlist ? "Remove from wishlist" : "Save to wishlist"}
              className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center transition-colors"
              style={{ color: inWishlist ? "#ef4444" : "#9ca3af" }}
              onMouseEnter={e => { (e.currentTarget).style.color = "#ef4444"; (e.currentTarget).style.background = "#fef2f2"; }}
              onMouseLeave={e => { (e.currentTarget).style.color = inWishlist ? "#ef4444" : "#9ca3af"; (e.currentTarget).style.background = "#fff"; }}
            >
              <Heart className="w-4 h-4" fill={inWishlist ? "currentColor" : "none"} />
            </button>
            <button
              onClick={e => { e.preventDefault(); e.stopPropagation(); navigate(`/products/${product.id}`); }}
              title="Quick view"
              className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center transition-colors text-gray-400"
              onMouseEnter={e => { (e.currentTarget).style.color = CYAN_D; (e.currentTarget).style.background = "rgba(6,182,212,0.08)"; }}
              onMouseLeave={e => { (e.currentTarget).style.color = "#9ca3af"; (e.currentTarget).style.background = "#fff"; }}
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {/* ── Add to Cart — slides up from bottom of image ── */}
          <div
            className="absolute inset-x-0 bottom-0 z-20"
            style={{
              transition: "transform 0.3s cubic-bezier(.34,1.56,.64,1)",
              transform: hovered ? "translateY(0)" : "translateY(100%)",
            }}
          >
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full py-3 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})` }}
              onMouseEnter={e => { (e.currentTarget).style.filter = "brightness(1.12)"; }}
              onMouseLeave={e => { (e.currentTarget).style.filter = ""; }}
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </button>
          </div>
        </div>

        {/* ── Info section ── */}
        <div className="px-4 pt-3 pb-4">

          {/* Brand */}
          {product.brand && (
            <p
              className="text-[11px] font-bold uppercase tracking-widest mb-1 transition-colors"
              style={{ color: hovered ? CYAN_D : "#94a3b8" }}
            >
              {product.brand}
            </p>
          )}

          {/* Name */}
          <h3
            className="text-sm font-semibold leading-snug line-clamp-2 mb-2 transition-colors"
            style={{ minHeight: "2.6rem", color: hovered ? "#111827" : "#374151" }}
          >
            {product.name}
          </h3>

          {/* Stars */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-1.5 mb-2.5">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5"
                    style={{
                      color: i <= stars ? "#f59e0b" : "#e5e7eb",
                      fill:  i <= stars ? "#f59e0b" : "#e5e7eb",
                    }}
                  />
                ))}
              </div>
              <span className="text-[11px] text-gray-400 font-medium">({product.reviewCount})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span
                className="text-lg font-extrabold transition-colors"
                style={{ color: hovered ? "#0f172a" : "#1f2937", letterSpacing: "-0.02em" }}
              >
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs text-gray-400 line-through font-medium">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
            {product.stock > 0 && (
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{
                  background: hovered ? "rgba(6,182,212,0.12)" : "rgba(6,182,212,0.06)",
                  color: CYAN_D,
                  transition: "background 0.2s",
                }}
              >
                In Stock
              </span>
            )}
          </div>
        </div>

        {/* Bottom glow bar — appears on hover */}
        <div
          className="absolute bottom-0 inset-x-0 rounded-b-[18px]"
          style={{
            height: "2px",
            background: `linear-gradient(90deg, ${CYAN_D}, ${PURPLE})`,
            transition: "opacity 0.25s ease, transform 0.25s ease",
            opacity: hovered ? 1 : 0,
            transform: hovered ? "scaleX(1)" : "scaleX(0.3)",
            transformOrigin: "left",
          }}
        />
      </div>
    </Link>
  );
}
