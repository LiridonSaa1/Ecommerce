import { Link } from "wouter";
import { Heart, ShoppingCart, Star } from "lucide-react";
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

function FlashCountdown({ endsAt }: { endsAt: string }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    function update() {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft("Ended"); return; }
      const h = Math.floor(diff / 3_600_000);
      const m = Math.floor((diff % 3_600_000) / 60_000);
      const s = Math.floor((diff % 60_000) / 1_000);
      setTimeLeft(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`);
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  return (
    <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-white bg-destructive/90 px-1.5 py-0.5 rounded">
      {timeLeft}
    </div>
  );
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
        "group relative bg-card border border-card-border rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5",
        className
      )}>
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={product.images?.[0] || "https://placehold.co/400x400/f1f5f9/94a3b8?text=No+Image"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discountPct && discountPct > 0 && (
              <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded">
                -{discountPct}%
              </span>
            )}
            {product.isFlashSale && (
              <span className="bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                FLASH
              </span>
            )}
            {product.stock === 0 && (
              <span className="bg-muted text-muted-foreground text-[10px] font-bold px-1.5 py-0.5 rounded">
                OUT OF STOCK
              </span>
            )}
          </div>

          {/* Flash countdown */}
          {product.isFlashSale && product.flashSaleEndsAt && (
            <div className="absolute top-2 right-2">
              <FlashCountdown endsAt={product.flashSaleEndsAt} />
            </div>
          )}

          {/* Actions overlay */}
          <div className="absolute bottom-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleWishlist}
              className={cn(
                "p-2 rounded-xl shadow-md transition-colors",
                inWishlist
                  ? "bg-destructive text-destructive-foreground"
                  : "bg-background text-foreground hover:bg-destructive hover:text-destructive-foreground"
              )}
            >
              <Heart className="w-4 h-4" fill={inWishlist ? "currentColor" : "none"} />
            </button>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="p-2 rounded-xl bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <p className="text-xs text-muted-foreground mb-1">{product.brand}</p>
          <h3 className="text-sm font-medium leading-snug line-clamp-2 mb-2">{product.name}</h3>

          {/* Rating */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={cn("w-3 h-3", i <= Math.round(product.rating) ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30")} />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-foreground">{formatPrice(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
