import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Trash2, Plus, Minus, Tag, ShoppingBag, ArrowRight, Bookmark } from "lucide-react";
import { useGetCart, useUpdateCartItem, useRemoveFromCart, useClearCart, useApplyCoupon } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default function Cart() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [couponCode, setCouponCode] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const { data: cart, isLoading } = useGetCart({ query: { enabled: !!user } });
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const clearCart = useClearCart();
  const applyCoupon = useApplyCoupon();

  if (!user) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Your cart is waiting</h1>
        <p className="text-muted-foreground mb-8">Sign in to view and manage your shopping cart.</p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => navigate("/login")}>Sign in</Button>
          <Button variant="outline" onClick={() => navigate("/products")}>Browse products</Button>
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-40 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </main>
    );
  }

  const activeItems = cart?.items.filter(i => !i.savedForLater) ?? [];
  const savedItems = cart?.items.filter(i => i.savedForLater) ?? [];

  if (activeItems.length === 0 && savedItems.length === 0) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
        <p className="text-muted-foreground mb-8">Add some products to get started.</p>
        <Button onClick={() => navigate("/products")}>Browse products</Button>
      </main>
    );
  }

  async function handleQuantity(itemId: string, quantity: number) {
    if (quantity < 1) return;
    await updateItem.mutateAsync({ itemId, data: { quantity } });
  }

  async function handleRemove(itemId: string) {
    await removeItem.mutateAsync({ itemId });
    toast({ title: "Item removed" });
  }

  async function handleSaveLater(itemId: string, savedForLater: boolean) {
    await updateItem.mutateAsync({ itemId, data: { quantity: 1, savedForLater } });
    toast({ title: savedForLater ? "Saved for later" : "Moved to cart" });
  }

  async function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      await applyCoupon.mutateAsync({ data: { code: couponCode.trim().toUpperCase() } });
      toast({ title: "Coupon applied!" });
    } catch {
      toast({ title: "Invalid or expired coupon", variant: "destructive" });
    } finally {
      setApplyingCoupon(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Shopping Cart ({activeItems.length})</h1>
        {activeItems.length > 0 && (
          <button onClick={() => clearCart.mutateAsync()} className="text-sm text-destructive hover:underline flex items-center gap-1">
            <Trash2 className="w-4 h-4" /> Clear cart
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-6">
          {activeItems.length > 0 && (
            <div className="space-y-3">
              {activeItems.map(item => (
                <div key={item.id} className="bg-card border border-card-border rounded-2xl p-4 flex gap-4">
                  <Link href={`/products/${item.product.id}`}>
                    <img src={item.product.images?.[0] || ""} alt={item.product.name} className="w-24 h-24 rounded-xl object-cover bg-muted flex-shrink-0" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.product.id}`}>
                      <h3 className="font-medium hover:text-primary transition-colors line-clamp-2">{item.product.name}</h3>
                    </Link>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.product.brand}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-border rounded-xl">
                        <button onClick={() => handleQuantity(item.id, item.quantity - 1)} className="p-2 hover:bg-muted transition-colors rounded-l-xl" disabled={item.quantity <= 1}>
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button onClick={() => handleQuantity(item.id, item.quantity + 1)} className="p-2 hover:bg-muted transition-colors rounded-r-xl">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-bold">{formatPrice(item.product.price * item.quantity)}</span>
                    </div>
                    <div className="flex gap-3 mt-2">
                      <button onClick={() => handleSaveLater(item.id, true)} className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors">
                        <Bookmark className="w-3 h-3" /> Save for later
                      </button>
                      <button onClick={() => handleRemove(item.id)} className="text-xs text-destructive hover:underline flex items-center gap-1">
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Saved for later */}
          {savedItems.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 text-muted-foreground">Saved for Later ({savedItems.length})</h2>
              <div className="space-y-3">
                {savedItems.map(item => (
                  <div key={item.id} className="bg-muted/50 border border-border rounded-2xl p-4 flex gap-4 opacity-75">
                    <img src={item.product.images?.[0] || ""} alt={item.product.name} className="w-20 h-20 rounded-xl object-cover bg-muted flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="font-medium text-sm line-clamp-2">{item.product.name}</h3>
                      <p className="font-bold mt-1">{formatPrice(item.product.price)}</p>
                      <div className="flex gap-3 mt-2">
                        <button onClick={() => handleSaveLater(item.id, false)} className="text-xs text-primary hover:underline">Move to cart</button>
                        <button onClick={() => handleRemove(item.id)} className="text-xs text-destructive hover:underline">Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Order summary */}
        <div className="lg:sticky lg:top-24 space-y-4">
          <div className="bg-card border border-card-border rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

            <div className="space-y-3 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({activeItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>{formatPrice(cart?.subtotal ?? 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className={(cart?.subtotal ?? 0) >= 50 ? "text-green-600 dark:text-green-400" : ""}>
                  {(cart?.subtotal ?? 0) >= 50 ? "Free" : formatPrice(9.99)}
                </span>
              </div>
              {(cart?.discount ?? 0) > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Discount</span>
                  <span>-{formatPrice(cart?.discount ?? 0)}</span>
                </div>
              )}
              {cart?.couponCode && (
                <div className="flex items-center gap-2 text-xs bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-3 py-2 rounded-lg">
                  <Tag className="w-3 h-3" />
                  Coupon <span className="font-mono font-bold">{cart.couponCode}</span> applied
                </div>
              )}
              <div className="border-t border-border pt-3 flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatPrice((cart?.total ?? 0) + ((cart?.subtotal ?? 0) >= 50 ? 0 : 9.99))}</span>
              </div>
            </div>

            {/* Coupon */}
            {!cart?.couponCode && (
              <div className="flex gap-2 mb-4">
                <input
                  placeholder="Coupon code"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                />
                <Button onClick={handleApplyCoupon} disabled={applyingCoupon || !couponCode} variant="outline" size="sm">
                  Apply
                </Button>
              </div>
            )}

            <Button
              onClick={() => navigate("/checkout")}
              disabled={activeItems.length === 0}
              className="w-full"
              size="lg"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <Link href="/products" className="block text-center text-sm text-muted-foreground hover:text-foreground mt-3 transition-colors">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
