import { useState } from "react";
import { Plus, Trash2, X, Tag } from "lucide-react";
import { useListCoupons, useCreateCoupon, useDeleteCoupon } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";

const EMPTY = {
  code: "", discountType: "percentage" as "percentage" | "fixed", discountValue: "",
  minOrderAmount: "", maxUses: "", expiresAt: "",
};

export default function AdminCoupons() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);

  const { data: coupons, isLoading } = useListCoupons();
  const createCoupon = useCreateCoupon();
  const deleteCoupon = useDeleteCoupon();

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await createCoupon.mutateAsync({
        data: {
          code: form.code.toUpperCase(),
          discountType: form.discountType,
          discountValue: Number(form.discountValue),
          ...(form.minOrderAmount && { minOrderAmount: Number(form.minOrderAmount) }),
          ...(form.maxUses && { maxUses: Number(form.maxUses) }),
          ...(form.expiresAt && { expiresAt: form.expiresAt }),
        }
      });
      toast({ title: "Coupon created" });
      setShowForm(false);
      setForm({ ...EMPTY });
    } catch {
      toast({ title: "Failed to create coupon", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, code: string) {
    if (!confirm(`Delete coupon "${code}"?`)) return;
    try {
      await deleteCoupon.mutateAsync({ id });
      toast({ title: "Coupon deleted" });
    } catch {
      toast({ title: "Failed to delete", variant: "destructive" });
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" /> Create Coupon
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {isLoading
          ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)
          : coupons?.length === 0
            ? (
              <div className="col-span-2 text-center py-16">
                <Tag className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No coupons yet. Create one to offer discounts!</p>
              </div>
            )
            : coupons?.map(c => (
              <div key={c.id} className="bg-card border border-card-border rounded-2xl p-5 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Tag className="w-4 h-4 text-primary" />
                    <span className="font-mono font-bold text-lg text-primary">{c.code}</span>
                    <StatusBadge status={c.isActive ? "active" : "inactive"} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {c.discountType === "percentage" ? `${c.discountValue}% off` : `$${c.discountValue} off`}
                    {c.minOrderAmount && ` · Min order $${c.minOrderAmount}`}
                  </p>
                  <div className="flex gap-4 text-xs text-muted-foreground mt-2">
                    <span>Used: {c.usedCount}{c.maxUses ? `/${c.maxUses}` : ""} times</span>
                    {c.expiresAt && <span>Expires: {formatDate(c.expiresAt)}</span>}
                  </div>
                </div>
                <button onClick={() => handleDelete(c.id, c.code)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
        }
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-background border border-border rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-semibold">Create Coupon</h2>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Code</label>
                <input
                  required
                  placeholder="SAVE20"
                  value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Discount Type</label>
                <select
                  value={form.discountType}
                  onChange={e => setForm(f => ({ ...f, discountType: e.target.value as any }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>
              {[
                { key: "discountValue", label: form.discountType === "percentage" ? "Discount (%)" : "Discount ($)", required: true },
                { key: "minOrderAmount", label: "Min Order Amount ($)" },
                { key: "maxUses", label: "Max Uses (blank = unlimited)" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-sm font-medium block mb-1">{f.label}</label>
                  <input
                    type="number"
                    required={f.required}
                    value={(form as any)[f.key]}
                    onChange={e => setForm(ff => ({ ...ff, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              ))}
              <div>
                <label className="text-sm font-medium block mb-1">Expires At (optional)</label>
                <input
                  type="date"
                  value={form.expiresAt}
                  onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="flex-1">{saving ? "Creating..." : "Create Coupon"}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
