import { useState } from "react";
import { Check, X, Trash2 } from "lucide-react";
import { useListAllReviews, useUpdateReview, useDeleteReview } from "@workspace/api-client-react";
import { StarRating } from "@/components/StarRating";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";

export default function AdminReviews() {
  const { toast } = useToast();
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useListAllReviews(
    { page: String(page), limit: "20", status } as any,
    { query: { queryKey: ["admin-reviews", page, status] } }
  );
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();

  async function handleApprove(id: string) {
    try {
      await updateReview.mutateAsync({ reviewId: id, data: { status: "approved" } });
      toast({ title: "Review approved" });
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  }

  async function handleReject(id: string) {
    try {
      await updateReview.mutateAsync({ reviewId: id, data: { status: "rejected" } });
      toast({ title: "Review rejected" });
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this review?")) return;
    try {
      await deleteReview.mutateAsync({ reviewId: id });
      toast({ title: "Review deleted" });
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Reviews</h1>
        <div className="flex gap-2">
          {["pending", "approved", "rejected"].map(s => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${status === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {isLoading
          ? [...Array(5)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)
          : data?.reviews.length === 0
            ? <div className="text-center py-12 text-muted-foreground">No {status} reviews</div>
            : data?.reviews.map(review => (
              <div key={review.id} className="bg-card border border-card-border rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                        {(review as any).user?.name?.charAt(0) ?? "?"}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{(review as any).user?.name}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                      </div>
                      <StarRating rating={review.rating} size="sm" />
                      <StatusBadge status={review.status} />
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">Product: <span className="text-foreground">{(review as any).product?.name}</span></p>
                    <p className="font-medium text-sm mb-1">{review.title}</p>
                    <p className="text-sm text-muted-foreground">{review.body}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {review.status === "pending" && (
                      <>
                        <button onClick={() => handleApprove(review.id)} className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 transition-colors">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleReject(review.id)} className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button onClick={() => handleDelete(review.id)} className="p-2 rounded-lg bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
        }
      </div>

      {(data?.totalPages ?? 1) > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {data?.totalPages}</span>
          <Button variant="outline" size="sm" disabled={page === data?.totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </main>
  );
}
