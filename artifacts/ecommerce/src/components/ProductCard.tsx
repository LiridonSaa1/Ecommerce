import { Link } from "wouter";
import { Heart, ShoppingCart, Star, Eye } from "lucide-react";
import { Product } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { useAddToCart, useAddToWishlist, useRemoveFromWishlist, useGetWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const { data: wishlist } = useGetWishlist({ query: { enabled: !!user } });

  const inWishlist = wishlist?.some(p => p.id === product.id);

  async function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    if (!user) { toast({ title: "Sign in to add to cart", variant: "destructive" }); return; }
    try {
      await addToCart.mutateAsync({ data: { productId: product.id, quantity: 1 } });
      toast({ title: "Added to cart" });
    } catch {
      toast({ title: "Failed to add to cart", variant: "destructive" });
    }
  }

  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    if (!user) { toast({ title: "Sign in to save to wishlist", variant: "destructive" }); return; }
    try {
      if (inWishlist) {
        await removeFromWishlist.mutateAsync({ productId: product.id });
        toast({ title: "Removed from wishlist" });
      } else {
        await addToWishlist.mutateAsync({ data: { productId: product.id } });
        toast({ title: "Added to wishlist" });
      }
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    }
  }

  const discountPct = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : product.discount;

  return (
    <Link href={`/products/${product.id}`}>
      <div className={cn(
        "group relative bg-white border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200",
        className
      )}>
        {/* Image area */}
        <div className="relative overflow-hidden bg-gray-50" style={{ paddingBottom: "100%" }}>
          <img
            src={product.images?.[0] || "https://placehold.co/400x400/f8f8f8/cccccc?text=No+Image"}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            {discountPct && discountPct > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5">
                -{discountPct}%
              </span>
            )}
            {product.isFlashSale && (
              <span className="bg-[#f5a623] text-white text-[10px] font-bold px-1.5 py-0.5">
                SALE
              </span>
            )}
            {product.stock === 0 && (
              <span className="bg-gray-400 text-white text-[10px] font-bold px-1.5 py-0.5">
                OUT OF STOCK
              </span>
            )}
          </div>

          {/* Hover action buttons */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 pb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
            <button
              onClick={handleWishlist}
              title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
              className={cn(
                "w-8 h-8 rounded-full shadow flex items-center justify-center transition-colors",
                inWishlist ? "bg-red-500 text-white" : "bg-white text-gray-600 hover:bg-red-500 hover:text-white"
              )}
            >
              <Heart className="w-4 h-4" fill={inWishlist ? "currentColor" : "none"} />
            </button>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              title="Add to cart"
              className="w-8 h-8 rounded-full bg-[#f5a623] text-white shadow hover:bg-[#e09615] transition-colors flex items-center justify-center disabled:opacity-40"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
            <span className="w-8 h-8 rounded-full bg-white text-gray-600 hover:bg-gray-100 shadow flex items-center justify-center transition-colors cursor-pointer">
              <Eye className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* Info area */}
        <div className="p-3 border-t border-gray-100">
          {/* Brand */}
          {product.brand && (
            <p className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">{product.brand}</p>
          )}

          {/* Name */}
          <h3 className="text-sm font-medium text-gray-800 leading-snug line-clamp-2 mb-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Rating */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={cn("w-3 h-3", i <= Math.round(product.rating) ? "text-[#f5a623] fill-[#f5a623]" : "text-gray-200 fill-gray-200")} />
                ))}
              </div>
              <span className="text-[11px] text-gray-400">({product.reviewCount})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
