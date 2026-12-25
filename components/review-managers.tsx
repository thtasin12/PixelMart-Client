"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type Review = {
  _id: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
  metadata?: {
    productName?: string;
    reviewerName?: string;
  };
};

export function BuyerReviewManager() {
  const [rows, setRows] = useState<Review[]>([]);
  const [editing, setEditing] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const result = await apiFetch<{ data: Review[] }>("/reviews/mine");
    setRows(result.data);
  }, []);

  useEffect(() => {
    void load().catch((e) =>
      setError(e instanceof Error ? e.message : "Could not load reviews.")
    );
  }, [load]);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await apiFetch(`/reviews/${editing}`, {
        method: "PATCH",
        body: JSON.stringify({ rating, comment }),
      });

      setEditing("");
      setNotice("Review updated.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update review.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this review?")) return;

    setBusy(true);
    setError("");

    try {
      await apiFetch(`/reviews/${id}`, {
        method: "DELETE",
      });

      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
          Buyer workspace
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
          My reviews
        </h1>

        <p className="mt-2 text-sm text-[#788278]">
          Manage reviews you submitted for products you purchased.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          role="status"
          className="rounded-xl bg-[#eef4e6] p-3 text-sm text-[#52684a]"
        >
          {notice}
        </p>
      )}

      {rows.map((row) => (
        <Card key={row._id}>
          <CardContent className="grid gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">
                  {row.metadata?.productName ?? "Purchased product"}
                </h2>

                <p className="mt-1 text-xs text-[#879187]">
                  {new Date(row.createdAt).toLocaleDateString()}
                </p>
              </div>

              <Badge>{row.rating} / 5 stars</Badge>
            </div>

            {editing === row._id ? (
              <form onSubmit={save} className="grid gap-3">
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="h-10 w-36 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((x) => (
                    <option key={x} value={x}>
                      {x} / 5
                    </option>
                  ))}
                </select>

                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  minLength={5}
                  maxLength={2000}
                  required
                />

                <div className="flex gap-2">
                  <Button type="submit" disabled={busy}>
                    Save changes
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing("")}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <p className="text-sm leading-7 text-[#657067]">
                  {row.comment}
                </p>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditing(row._id);
                      setRating(row.rating);
                      setComment(row.comment);
                    }}
                  >
                    Edit review
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busy}
                    onClick={() => void remove(row._id)}
                  >
                    Delete
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}

      {!rows.length && (
        <Card>
          <CardContent className="p-10 text-center text-sm text-[#879187]">
            No reviews yet. You can review a product after a successful
            purchase.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function SellerReviewManager() {
  const [rows, setRows] = useState<Review[]>([]);
  const [product, setProduct] = useState("");
  const [rating, setRating] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ data: Review[] }>("/reviews/seller")
      .then((r) => setRows(r.data))
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load reviews.")
      );
  }, []);

  const products = Array.from(
    new Set(rows.map((r) => r.metadata?.productName ?? r.productId))
  );

  const filtered = rows.filter(
    (r) =>
      (!product || (r.metadata?.productName ?? r.productId) === product) &&
      (!rating || String(r.rating) === rating)
  );

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
          Seller workspace
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
          Customer reviews
        </h1>

        <p className="mt-2 text-sm text-[#788278]">
          Read feedback for your published products. Sellers cannot edit
          customer reviews.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <select
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
        >
          <option value="">All products</option>

          {products.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>

        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
        >
          <option value="">All ratings</option>

          {[5, 4, 3, 2, 1].map((x) => (
            <option key={x} value={x}>
              {x} stars
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {filtered.map((r) => (
        <Card key={r._id}>
          <CardContent className="p-5">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {r.metadata?.productName ?? "Your product"}
                </p>

                <p className="mt-1 text-xs text-[#879187]">
                  {r.metadata?.reviewerName ?? "Verified buyer"} ·{" "}
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>

              <Badge>{r.rating} / 5</Badge>
            </div>

            <p className="mt-3 text-sm leading-7 text-[#657067]">
              {r.comment}
            </p>
          </CardContent>
        </Card>
      ))}

      {!error && !filtered.length && (
        <Card>
          <CardContent className="p-8 text-center text-sm text-[#879187]">
            No reviews match these filters.
          </CardContent>
        </Card>
      )}
    </div>
  );
}