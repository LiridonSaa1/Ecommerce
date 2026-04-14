import { useState } from "react";
import { useLocation } from "wouter";
import { Check, CreditCard, Lock } from "lucide-react";
import { useGetCart, useCreateOrder, useGetCurrentUser } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

const paymentMethods = [
  { id: "card", label: "Credit / Debit Card", icon: "💳" },
  { id: "paypal", label: "PayPal", icon: "🅿" },
  { id: "apple", label: "Apple Pay", icon: "🍎" },
];

export default function Checkout() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { data: cart } = useGetCart({ query: { enabled: !!user } });
  const createOrder = useCreateOrder();
  const [step, setStep] = useState<"address" | "payment" | "done">("address");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [address, setAddress] = useState({
    label: "Home", street: "", city: "", state: "", zip: "", country: "US"
  });
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  if (!user) { navigate("/login"); return null; }

  const activeItems = cart?.items.filter(i => !i.savedForLater) ?? [];
  const shipping = (cart?.subtotal ?? 0) >= 50 ? 0 : 9.99;

  async function handlePlaceOrder() {
    try {
      const order = await createOrder.mutateAsync({
        data: {
          newAddress: address,
          paymentMethod,
        }
      });
      setPlacedOrder(order);
      setStep("done");
    } catch (err: any) {
      toast({ title: err?.message ?? "Failed to place order", variant: "destructive" });
    }
  }

  if (step === "done" && placedOrder) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
        <p className="text-muted-foreground mb-2">Your order has been confirmed.</p>
        <p className="font-mono font-bold text-primary text-lg mb-8">{placedOrder.orderNumber}</p>
        <div className="bg-card border border-card-border rounded-2xl p-6 text-sm text-left space-y-2 mb-8">
          <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-bold">{formatPrice(placedOrder.total)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="capitalize">{placedOrder.paymentMethod}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Estimated delivery</span><span>{placedOrder.estimatedDelivery ?? "5-7 business days"}</span></div>
        </div>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => navigate(`/orders/${placedOrder.id}`)}>Track Order</Button>
          <Button variant="outline" onClick={() => navigate("/products")}>Continue Shopping</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          {/* Progress */}
          <div className="flex items-center gap-4">
            {["Address", "Payment"].map((s, i) => {
              const active = (i === 0 && step === "address") || (i === 1 && step === "payment");
              const done = (i === 0 && step === "payment");
              return (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${done ? "bg-primary text-primary-foreground" : active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    {done ? <Check className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className={`text-sm font-medium ${active ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
                  {i === 0 && <div className="w-8 h-0.5 bg-border" />}
                </div>
              );
            })}
          </div>

          {step === "address" && (
            <div className="bg-card border border-card-border rounded-2xl p-6 space-y-4">
              <h2 className="font-semibold text-lg">Shipping Address</h2>
              {[
                { key: "street", label: "Street Address", placeholder: "123 Main St" },
                { key: "city", label: "City", placeholder: "New York" },
                { key: "state", label: "State", placeholder: "NY" },
                { key: "zip", label: "ZIP Code", placeholder: "10001" },
                { key: "country", label: "Country", placeholder: "US" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-sm font-medium block mb-1.5">{f.label}</label>
                  <input
                    required
                    placeholder={f.placeholder}
                    value={(address as any)[f.key]}
                    onChange={e => setAddress(a => ({ ...a, [f.key]: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              ))}
              <Button
                onClick={() => {
                  if (!address.street || !address.city || !address.state || !address.zip) {
                    toast({ title: "Please fill in all required fields", variant: "destructive" });
                    return;
                  }
                  setStep("payment");
                }}
                className="w-full"
                size="lg"
              >
                Continue to Payment
              </Button>
            </div>
          )}

          {step === "payment" && (
            <div className="space-y-4">
              <div className="bg-card border border-card-border rounded-2xl p-6">
                <h2 className="font-semibold text-lg mb-4">Payment Method</h2>
                <div className="space-y-3">
                  {paymentMethods.map(pm => (
                    <button
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-colors text-left ${paymentMethod === pm.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}
                    >
                      <span className="text-2xl">{pm.icon}</span>
                      <span className="font-medium">{pm.label}</span>
                      {paymentMethod === pm.id && <Check className="w-5 h-5 text-primary ml-auto" />}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                  <Lock className="w-3 h-3" />
                  <span>Your payment info is encrypted and secure</span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("address")} className="flex-1">Back</Button>
                <Button onClick={handlePlaceOrder} disabled={createOrder.isPending} className="flex-1" size="lg">
                  {createOrder.isPending ? "Placing order..." : "Place Order"}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="bg-card border border-card-border rounded-2xl p-6 h-fit sticky top-24">
          <h2 className="font-semibold mb-4">Order Summary</h2>
          <div className="space-y-3 mb-4">
            {activeItems.slice(0, 3).map(item => (
              <div key={item.id} className="flex gap-3">
                <img src={item.product.images?.[0] || ""} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover bg-muted flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium line-clamp-2">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <span className="text-xs font-semibold whitespace-nowrap">{formatPrice(item.product.price * item.quantity)}</span>
              </div>
            ))}
            {activeItems.length > 3 && <p className="text-xs text-muted-foreground text-center">+{activeItems.length - 3} more items</p>}
          </div>
          <div className="border-t border-border pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(cart?.subtotal ?? 0)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            {(cart?.discount ?? 0) > 0 && <div className="flex justify-between text-green-600 dark:text-green-400"><span>Discount</span><span>-{formatPrice(cart?.discount ?? 0)}</span></div>}
            <div className="border-t border-border pt-2 flex justify-between font-bold text-base"><span>Total</span><span>{formatPrice((cart?.total ?? 0) + shipping)}</span></div>
          </div>
        </div>
      </div>
    </main>
  );
}
