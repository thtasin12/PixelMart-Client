"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Product = {
  _id: string;
  slug: string;
  name: string;
  category: string;
  thumbnailUrl: string;
  regularPrice: number;
  discountPrice?: number | null;
  sellerName: string;
};

export default function CartPage() {
  const { items, remove, clear } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const ids = useMemo(() => items.join(","), [items]);

  useEffect(() => {
    let active = true;

    if (!ids) {
      setProducts([]);
      return;
    }

    setBusy(true);
    setError("");

    apiFetch<{ data: Product[] }>(
      `/products/by-ids?ids=${encodeURIComponent(ids)}`
    )
      .then((result) => {
        if (active) setProducts(result.data);
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load your cart."
          );
        }
      })
      .finally(() => {
        if (active) setBusy(false);
      });

    return () => {
      active = false;
    };
  }, [ids]);

  const total = products.reduce(
    (sum, product) =>
      sum + (product.discountPrice ?? product.regularPrice),
    0
  );

  return (
    <section className="pm-shell min-h-[65vh] py-14">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
        Your selection
      </p>

      <h1 className="mt-3 text-4xl font-semibold tracking-tighter">
        Shopping cart
      </h1>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {!items.length && (
        <Card className="mt-8">
          <CardContent className="grid justify-items-center gap-3 p-12 text-center">
            <h2 className="text-xl font-semibold">Your cart is empty</h2>

            <p className="text-sm text-[#788278]">
              Add useful digital resources and they will appear here.
            </p>

            <Button asChild>
              <Link href="/explore">Explore products</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {busy && (
        <p className="mt-6 text-sm text-[#788278]">Loading cart…</p>
      )}

      {!!products.length && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="grid gap-3">
            {products.map((product) => (
              <article
                key={product._id}
                className="flex items-center gap-4 rounded-2xl border border-[#e5e9e2] bg-white p-4"
              >
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#eef1eb]">
                  {product.thumbnailUrl && (
                    <img
                      src={product.thumbnailUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${product.slug}`}
                    className="font-semibold hover:text-[#668b34]"
                  >
                    {product.name}
                  </Link>

                  <p className="mt-1 text-xs text-[#879187]">
                    {product.category} · by {product.sellerName}
                  </p>

                  <p className="mt-2 text-sm font-bold">
                    ৳{" "}
                    {(product.discountPrice ?? product.regularPrice).toLocaleString(
                      "en-BD"
                    )}
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(product._id)}
                >
                  Remove
                </Button>
              </article>
            ))}
          </div>

          <Card className="h-fit">
            <CardContent className="grid gap-4 p-6">
              <h2 className="text-lg font-semibold">Order summary</h2>

              <div className="flex justify-between text-sm text-[#788278]">
                <span>Items</span>
                <span>{products.length}</span>
              </div>

              <div className="flex justify-between text-sm text-[#788278]">
                <span>Subtotal</span>
                <span>৳ {total.toLocaleString("en-BD")}</span>
              </div>

              <div className="flex justify-between border-t border-[#e8ece5] pt-4 font-semibold">
                <span>Total</span>
                <span>৳ {total.toLocaleString("en-BD")}</span>
              </div>

              <Button asChild>
                <Link
                  href={`/checkout?productIds=${encodeURIComponent(
                    products.map((p) => p._id).join(",")
                  )}`}
                >
                  Continue to checkout
                </Link>
              </Button>

              <Button variant="outline" onClick={clear}>
                Clear cart
              </Button>

              <p className="text-xs leading-5 text-[#879187]">
                Final prices are recalculated by the server at checkout.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  )
}