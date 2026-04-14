import { useParams, Link } from "wouter";
import { ChevronLeft, Package, Truck, CheckCircle, Clock, XCircle } from "lucide-react";
import { useGetOrder } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const steps = [
  { status: "pending", label: "Order Placed", icon: Clock },
  { status: "processing", label: "Processing", icon: Package },
  { status: "shipped", label: "Shipped", icon: Truck },
  { status: "delivered", label: "Delivered", icon: CheckCircle },
];

const statusOrder = ["pending", "processing", "shipped", "delivered"];

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useGetOrder(id!, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Order not found</h1>
        <Link href="/orders"><Button>View all orders</Button></Link>
      </main>
    );
  }

  const currentStep = statusOrder.indexOf(order.status);
  const isCancelled = order.status === "cancelled" || order.status === "refunded";

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/orders" className="text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">Order {order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">Placed {formatDate(order.createdAt)}</p>
        </div>
        <div className="ml-auto">
          <StatusBadge status={order.status} />
        </div>
      </div>

      {/* Tracking timeline */}
      {!isCancelled && (
        <div className="bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-semibold mb-6">Order Tracking</h2>
          <div className="flex items-center">
            {steps.map((step, i) => {
              const done = i <= currentStep;
              const active = i === currentStep;
              return (
                <div key={step.status} className="flex-1 flex flex-col items-center">
                  <div className="flex items-center w-full">
                    <div className={cn("flex-1 h-0.5", i === 0 ? "opacity-0" : done ? "bg-primary" : "bg-border")} />
                    <div className={cn("w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors", done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground", active ? "ring-4 ring-primary/20" : "")}>
                      <step.icon className="w-4 h-4" />
                    </div>
                    <div className={cn("flex-1 h-0.5", i === steps.length - 1 ? "opacity-0" : done && i < currentStep ? "bg-primary" : "bg-border")} />
                  </div>
                  <p className={cn("text-xs mt-2 font-medium", done ? "text-primary" : "text-muted-foreground")}>{step.label}</p>
                </div>
              );
            })}
          </div>
          {order.trackingNumber && (
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Tracking number: <span className="font-mono font-medium text-foreground">{order.trackingNumber}</span>
            </p>
          )}
          {order.estimatedDelivery && (
            <p className="text-sm text-muted-foreground text-center">
              Estimated delivery: <span className="font-medium text-foreground">{order.estimatedDelivery}</span>
            </p>
          )}
        </div>
      )}

      {/* Items */}
      <div className="bg-card border border-card-border rounded-2xl p-6">
        <h2 className="font-semibold mb-4">Items ({order.items.length})</h2>
        <div className="space-y-4">
          {order.items.map(item => (
            <div key={item.id} className="flex gap-4">
              <img
                src={item.product?.images?.[0] || "https://placehold.co/60x60"}
                alt={item.product?.name}
                className="w-16 h-16 rounded-xl object-cover bg-muted flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm line-clamp-2">{item.product?.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Qty: {item.quantity}</p>
              </div>
              <span className="font-semibold text-sm whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Summary + Address */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-green-600 dark:text-green-400"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}</span></div>
            <div className="border-t border-border pt-2 flex justify-between font-bold"><span>Total</span><span>{formatPrice(order.total)}</span></div>
          </div>
          <div className="mt-3 pt-3 border-t border-border text-sm">
            <span className="text-muted-foreground">Payment: </span>
            <span className="capitalize">{order.paymentMethod}</span>
            {" · "}
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Shipping Address</h2>
          <div className="text-sm text-muted-foreground space-y-1">
            <p className="text-foreground font-medium">{order.shippingAddress?.label}</p>
            <p>{order.shippingAddress?.street}</p>
            <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}</p>
            <p>{order.shippingAddress?.country}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
