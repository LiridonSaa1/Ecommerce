import { useLocation } from "wouter";
import { Heart } from "lucide-react";
import { useGetWishlist } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";

export default function Wishlist() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: wishlist, isLoading } = useGetWishlist({ query: { enabled: !!user } });

  if (!user) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-4">Sign in to view your wishlist</h1>
        <Button onClick={() => navigate("/login")}>Sign in</Button>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">My Wishlist</h1>
        {!isLoading && <p className="text-sm text-muted-foreground">{wishlist?.length ?? 0} items</p>}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
        </div>
      ) : wishlist?.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Your wishlist is empty</h2>
          <p className="text-muted-foreground mb-8">Save products you love to revisit them later.</p>
          <Button onClick={() => navigate("/products")}>Browse products</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {wishlist?.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  );
}
