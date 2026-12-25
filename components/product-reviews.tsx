"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Star, LoaderCircle, Trash2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type Review = { _id: string; buyerId: string; rating: number; comment: string; createdAt: string; metadata?: { reviewerName?: string } };
export function ProductReviews({ productId }: { productId: string }) {
  const { user, isPending } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    const response = await apiFetch<{ data: Review[] }>(`/reviews/product/${encodeURIComponent(productId)}`);
    setReviews(response.data);
  }, [productId]);
  useEffect(() => { void load().catch((cause) => setError(cause instanceof Error ? cause.message : "Could not load reviews.")); }, [load]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      await apiFetch("/reviews", { method: "POST", body: JSON.stringify({ productId, rating, comment }) });
      setComment(""); setNotice("Your verified-purchase review was submitted."); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not submit review."); }
    finally { setBusy(false); }
  }
  async function remove(reviewId: string) {
    if (!window.confirm("Delete your review?")) return;
    setBusy(true); setError("");
    try { await apiFetch(`/reviews/${reviewId}`, { method: "DELETE" }); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete review."); }
    finally { setBusy(false); }
  }
  return <section className="mt-14"><div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">Customer feedback</p><h2 className="mt-2 text-2xl font-semibold tracking-[-.04em]">Verified reviews</h2></div>
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="mb-4 rounded-xl bg-[#eef5e6] p-3 text-sm text-[#52684a]">{notice}</p>}
    <div className="grid gap-3">{reviews.map((review) => <Card key={review._id}><CardContent className="p-5"><div className="flex items-start justify-between gap-4"><div><div className="flex gap-1 text-[#d4a83f]">{Array.from({ length: review.rating }).map((_, index) => <Star key={index} className="h-3.5 w-3.5 fill-current" />)}</div><p className="mt-3 text-sm leading-7 text-[#58645a]">{review.comment}</p><p className="mt-3 text-xs text-[#879187]">{review.metadata?.reviewerName ?? "Verified buyer"} · {new Date(review.createdAt).toLocaleDateString()}</p></div>{user?.role === "buyer" && user.id === review.buyerId && <Button variant="ghost" size="icon" aria-label="Delete your review" disabled={busy} onClick={() => void remove(review._id)}><Trash2 className="h-4 w-4" /></Button>}</div></CardContent></Card>)}{reviews.length === 0 && <p className="rounded-2xl border border-dashed border-[#dfe5dc] p-6 text-sm text-[#788278]">No verified reviews yet. Be the first buyer to leave feedback.</p>}</div>
    {!isPending && user?.role === "buyer" && <Card className="mt-6"><CardContent className="p-5"><h3 className="font-semibold">Write a review</h3><p className="mt-1 text-xs text-[#879187]">Only buyers with a successfully paid order can submit a review. One review per product.</p><form onSubmit={submit} className="mt-4 grid gap-3"><label className="grid max-w-40 gap-2 text-sm font-medium">Rating<select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="h-10 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3">{[5,4,3,2,1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select></label><Textarea value={comment} onChange={(event) => setComment(event.target.value)} minLength={5} maxLength={2000} required placeholder="What did you think about this digital product?"/><Button type="submit" disabled={busy || comment.trim().length < 5}>{busy && <LoaderCircle className="h-4 w-4 animate-spin" />}Submit review</Button></form></CardContent></Card>}
  </section>;
}
