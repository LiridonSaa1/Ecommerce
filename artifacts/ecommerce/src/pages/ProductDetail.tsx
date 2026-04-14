import { useState } from "react";
import { useParams, Link } from "wouter";
import { ShoppingCart, Heart, Star, Check, Truck, Shield, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { useGetProduct, useGetProductReviews, useAddToCart, useAddToWishlist, useRemoveFromWishlist, useGetWishlist, useCreateReview, useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", body: "" });
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data: product, isLoading } = useGetProduct(id!, { query: { enabled: !!id } });
  const { data: reviews } = useGetProductReviews(id!, { query: { enabled: !!id } });
  const { data: wishlist } = useGetWishlist({ query: { enabled: !!user } });
  const { data: related } = useListProducts(
    { category: product?.category.name, limit: 4 } as any,
    { query: { enabled: !!product, queryKey: ["related", product?.id] } }
  );

  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const createReview = useCreateReview();

  const inWishlist = wishlist?.some(p => p.id === product?.id);
  const images = product?.images?.length ? product.images : ["https://placehold.co/600x600/f1f5f9/94a3b8?text=No+Image"];

  async function handleAddToCart() {
    if (!user) { toast({ title: "Sign in to add to cart", variant: "destructive" }); return; }
    if (!product) return;
    try {
      await addToCart.mutateAsync({ data: { productId: product.id, quantity } });
      toast({ title: `Added ${quantity} item${quantity > 1 ? "s" : ""} to cart` });
    } catch {
      toast({ title: "Failed to add to cart", variant: "destructive" });
    }
  }

  async function handleWishlist() {
    if (!user) { toast({ title: "Sign in first", variant: "destructive" }); return; }
    if (!product) return;
    if (inWishlist) {
      await removeFromWishlist.mutateAsync({ productId: product.id });
      toast({ title: "Removed from wishlist" });
    } else {
      await addToWishlist.mutateAsync({ data: { productId: product.id } });
      toast({ title: "Added to wishlist" });
    }
  }

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !user) return;
    try {
      await createReview.mutateAsync({ id: product.id, data: reviewForm });
      toast({ title: "Review submitted for approval" });
      setShowReviewForm(false);
      setReviewForm({ rating: 5, title: "", body: "" });
    } catch {
      toast({ title: "Failed to submit review", variant: "destructive" });
    }
  }

  if (isLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-10">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <Link href="/products"><Button>Browse products</Button></Link>
      </main>
    );
  }

  const discountPct = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/products?category=${product.category.name}`} className="hover:text-foreground transition-colors">{product.category.name}</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground truncate max-w-48">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10 mb-16">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted group">
            <img
              src={images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {images.length > 1 && (
              <>
                <button onClick={() => setActiveImage(i => (i - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center hover:bg-background transition-colors">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={() => setActiveImage(i => (i + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center hover:bg-background transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={cn("w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors", i === activeImage ? "border-primary" : "border-transparent")}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{product.brand} · {product.category.name}</p>
            <h1 className="text-3xl font-bold mb-3">{product.name}</h1>

            {product.reviewCount > 0 && (
              <div className="flex items-center gap-3 mb-4">
                <StarRating rating={product.rating} size="md" />
                <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
              </div>
            )}

            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold">{formatPrice(product.price)}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <>
                  <span className="text-lg text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
                  <span className="text-sm font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded">{discountPct}% off</span>
                </>
              )}
            </div>
          </div>

          {/* Stock */}
          <div className={cn("flex items-center gap-2 text-sm", product.stock > 0 ? "text-green-600 dark:text-green-400" : "text-destructive")}>
            {product.stock > 0 ? (
              <>
                <Check className="w-4 h-4" />
                <span>{product.stock <= 10 ? `Only ${product.stock} left in stock` : "In Stock"}</span>
              </>
            ) : (
              <span>Out of stock</span>
            )}
          </div>

          {/* Description */}
          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          {/* Quantity + Add to cart */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium">Quantity</label>
              <div className="flex items-center border border-border rounded-xl">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-2.5 hover:bg-muted transition-colors rounded-l-xl">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="p-2.5 hover:bg-muted transition-colors rounded-r-xl" disabled={product.stock === 0}>
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleAddToCart} disabled={product.stock === 0 || addToCart.isPending} size="lg" className="flex-1">
                <ShoppingCart className="w-5 h-5 mr-2" />
                {product.stock === 0 ? "Out of Stock" : addToCart.isPending ? "Adding..." : "Add to Cart"}
              </Button>
              <Button onClick={handleWishlist} variant="outline" size="lg" className={cn(inWishlist ? "border-destructive text-destructive" : "")}>
                <Heart className="w-5 h-5" fill={inWishlist ? "currentColor" : "none"} />
              </Button>
            </div>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Truck, label: "Free shipping", desc: "Over $50" },
              { icon: Shield, label: "Secure payment", desc: "Protected" },
            ].map(b => (
              <div key={b.label} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                <b.icon className="w-5 h-5 text-primary flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold">{b.label}</p>
                  <p className="text-xs text-muted-foreground">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map(tag => (
                <span key={tag} className="px-2.5 py-1 rounded-full bg-muted text-xs text-muted-foreground">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs: Description / Specs / Reviews */}
      <Tabs defaultValue="reviews" className="mb-16">
        <TabsList className="mb-6">
          <TabsTrigger value="description">Description</TabsTrigger>
          {product.specs && Object.keys(product.specs).length > 0 && (
            <TabsTrigger value="specs">Specifications</TabsTrigger>
          )}
          <TabsTrigger value="reviews">Reviews ({reviews?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="description">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          </div>
        </TabsContent>

        {product.specs && Object.keys(product.specs).length > 0 && (
          <TabsContent value="specs">
            <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
              {Object.entries(product.specs as Record<string, any>).map(([key, val], i) => (
                <div key={key} className={cn("flex items-center px-6 py-3", i % 2 === 0 ? "bg-muted/30" : "")}>
                  <span className="w-1/3 text-sm font-medium capitalize">{key.replace(/_/g, " ")}</span>
                  <span className="text-sm text-muted-foreground">{String(val)}</span>
                </div>
              ))}
            </div>
          </TabsContent>
        )}

        <TabsContent value="reviews">
          <div className="space-y-6">
            {user && (
              <div className="bg-card border border-card-border rounded-2xl p-6">
                {!showReviewForm ? (
                  <Button onClick={() => setShowReviewForm(true)} variant="outline">Write a Review</Button>
                ) : (
                  <form onSubmit={handleReview} className="space-y-4">
                    <h3 className="font-semibold">Write a Review</h3>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Rating</label>
                      <div className="flex gap-2">
                        {[1,2,3,4,5].map(r => (
                          <button key={r} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: r }))}>
                            <Star className={cn("w-7 h-7 transition-colors", r <= reviewForm.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30")} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      required
                      placeholder="Review title"
                      value={reviewForm.title}
                      onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <textarea
                      required
                      rows={4}
                      placeholder="Share your experience..."
                      value={reviewForm.body}
                      onChange={e => setReviewForm(f => ({ ...f, body: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                    />
                    <div className="flex gap-3">
                      <Button type="submit" disabled={createReview.isPending}>Submit Review</Button>
                      <Button type="button" variant="outline" onClick={() => setShowReviewForm(false)}>Cancel</Button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {reviews?.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No reviews yet. Be the first to review this product!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews?.map(review => (
                  <div key={review.id} className="bg-card border border-card-border rounded-2xl p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                            {review.user.name.charAt(0)}
                          </div>
                          <span className="font-medium text-sm">{review.user.name}</span>
                        </div>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                    </div>
                    <h4 className="font-semibold mb-1">{review.title}</h4>
                    <p className="text-sm text-muted-foreground">{review.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Related products */}
      {(related?.products.filter(p => p.id !== product.id).length ?? 0) > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related?.products.filter(p => p.id !== product.id).slice(0, 4).map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
