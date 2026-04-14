import { Link, useLocation } from "wouter";
import { Package, ArrowRight } from "lucide-react";
import { useListOrders } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { formatPrice, formatDate } from "@/lib/utils";

export default function Orders() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data, isLoading } = useListOrders({}, { query: { enabled: !!user } });

  if (!user) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-4">Sign in to view your orders</h1>
        <Button onClick={() => navigate("/login")}>Sign in</Button>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">My Orders</h1>

      {isLoading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
      ) : data?.orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-8">Start shopping to see your orders here.</p>
          <Button onClick={() => navigate("/products")}>Start shopping</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {data?.orders.map(order => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <div className="bg-card border border-card-border rounded-2xl p-5 hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={order.status} />
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {order.items.slice(0, 3).map(item => (
                      <img
                        key={item.id}
                        src={item.product?.images?.[0] || "https://placehold.co/40x40"}
                        alt=""
                        className="w-10 h-10 rounded-lg border-2 border-background object-cover bg-muted"
                      />
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-10 h-10 rounded-lg border-2 border-background bg-muted flex items-center justify-center text-xs text-muted-foreground">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                  </div>
                  <span className="font-bold">{formatPrice(order.total)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
