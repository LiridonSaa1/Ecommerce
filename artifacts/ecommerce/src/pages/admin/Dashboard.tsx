import { Link, useLocation } from "wouter";
import { DollarSign, ShoppingBag, Users, Star, TrendingUp, Package } from "lucide-react";
import { useGetAdminStats, useGetRevenueChart, useGetTopProducts } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { formatPrice, formatDate } from "@/lib/utils";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: stats, isLoading: loadingStats } = useGetAdminStats({ query: { enabled: user?.role === "admin" } } as any);
  const { data: revenue } = useGetRevenueChart({ period: "30d" } as any, { query: { enabled: user?.role === "admin" } });
  const { data: topProducts } = useGetTopProducts({ limit: "5" }, { query: { enabled: user?.role === "admin" } });

  if (!user || user.role !== "admin") {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">You need admin privileges to view this page.</p>
        <Button onClick={() => navigate("/login")}>Sign in as Admin</Button>
      </main>
    );
  }

  const statCards = [
    { label: "Total Revenue", value: formatPrice(stats?.totalRevenue ?? 0), icon: DollarSign, color: "text-green-600", bg: "bg-green-100 dark:bg-green-900/30" },
    { label: "Total Orders", value: stats?.totalOrders ?? 0, icon: ShoppingBag, color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-900/30" },
    { label: "Total Products", value: stats?.totalProducts ?? 0, icon: Package, color: "text-purple-600", bg: "bg-purple-100 dark:bg-purple-900/30" },
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users, color: "text-orange-600", bg: "bg-orange-100 dark:bg-orange-900/30" },
    { label: "Avg Order Value", value: formatPrice(stats?.avgOrderValue ?? 0), icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-100 dark:bg-indigo-900/30" },
    { label: "Pending Reviews", value: stats?.pendingReviews ?? 0, icon: Star, color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-900/30" },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Welcome back, {user.name}</p>
        </div>
        <Button onClick={() => navigate("/admin/products")}>
          <Package className="w-4 h-4 mr-2" /> Add Product
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {loadingStats
          ? [...Array(6)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
          : statCards.map(card => (
            <div key={card.label} className="bg-card border border-card-border rounded-2xl p-4">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{card.label}</p>
            </div>
          ))
        }
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-semibold mb-6">Revenue (Last 30 Days)</h2>
          {revenue ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenue.data}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={v => `$${v}`} />
                <Tooltip formatter={(v: any) => [`$${v}`, "Revenue"]} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#revGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <Skeleton className="h-56 rounded-xl" />}
        </div>

        {/* Top Products */}
        <div className="bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Top Products</h2>
          <div className="space-y-3">
            {topProducts?.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="w-5 text-xs font-bold text-muted-foreground">{i + 1}</span>
                <img src={p.images?.[0] || ""} alt={p.name} className="w-9 h-9 rounded-lg object-cover bg-muted flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium line-clamp-1">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.totalSold} sold</p>
                </div>
                <span className="text-xs font-bold">{formatPrice(p.revenue ?? 0)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      {stats?.recentOrders && stats.recentOrders.length > 0 && (
        <div className="bg-card border border-card-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-3 pr-4 font-medium">Order</th>
                  <th className="pb-3 pr-4 font-medium">Customer</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                    <td className="py-3 pr-4 font-mono text-xs">{order.orderNumber}</td>
                    <td className="py-3 pr-4">{order.user?.name}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{formatDate(order.createdAt)}</td>
                    <td className="py-3 pr-4"><StatusBadge status={order.status} /></td>
                    <td className="py-3 text-right font-semibold">{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
