"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type Product = {
  _id: string;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  thumbnailUrl: string;
  regularPrice: number;
  discountPrice?: number | null;
  sellerName: string;
  ratingAverage: number;
  fileType: string;
};

type Payload = {
  data: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export function ProductCatalog() {
  const params = useSearchParams();
  const router = useRouter();

  const [q, setQ] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [fileType, setFileType] = useState(params.get("fileType") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "newest");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const [minRating, setMinRating] = useState(params.get("minRating") ?? "");
  const [page, setPage] = useState(Number(params.get("page") ?? 1));

  const [payload, setPayload] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const query = useMemo(() => {
    const p = new URLSearchParams();

    if (q) p.set("q", q);
    if (category) p.set("category", category);
    if (fileType) p.set("fileType", fileType);
    if (sort) p.set("sort", sort);
    if (minPrice) p.set("minPrice", minPrice);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (minRating) p.set("minRating", minRating);

    p.set("page", String(page));
    p.set("limit", "12");

    return p.toString();
  }, [
    q,
    category,
    fileType,
    sort,
    minPrice,
    maxPrice,
    minRating,
    page,
  ]);

  useEffect(() => {
    let live = true;

    const controller = new AbortController();

    const timer = setTimeout(() => {
      setBusy(true);
      setError("");

      apiFetch<Payload>(`/products?${query}`, {
        signal: controller.signal,
      })
        .then((r) => {
          if (live) setPayload(r);
        })
        .catch((e) => {
          if (live && !(e instanceof Error && e.name === "AbortError")) {
            setError(
              e instanceof Error
                ? e.message
                : "Could not load products."
            );
          }
        })
        .finally(() => {
          if (live) setBusy(false);
        });

      router.replace(`/explore?${query}`, { scroll: false });
    }, 250);

    return () => {
      live = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, router]);

  return (
    <div className="grid gap-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
        }}
        className="grid gap-3 rounded-2xl border border-[#e4e9e1] bg-white p-4 md:grid-cols-[1fr_170px_150px_150px]"
      >
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#879187]" />

          <Input
            className="pl-9"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search products, creators, tags…"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
        >
          <option value="">All categories</option>

          {[
            "UI Kits",
            "Website Templates",
            "Source Code",
            "Graphics",
            "Illustrations",
            "E-books",
            "Presentation Templates",
            "Fonts",
            "Audio & Video",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>

        <select
          value={fileType}
          onChange={(e) => {
            setFileType(e.target.value);
            setPage(1);
          }}
          className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
        >
          <option value="">All file types</option>

          {["zip", "pdf", "fig", "psd", "ai", "svg", "png", "jpg"].map(
            (x) => (
              <option key={x}>{x}</option>
            )
          )}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
        >
          <option value="newest">Recently added</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="best_selling">Best selling</option>
        </select>

        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_170px_auto] md:col-span-4">
          <Input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Minimum price"
          />

          <Input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Maximum price"
          />

          <select
            value={minRating}
            onChange={(e) => {
              setMinRating(e.target.value);
              setPage(1);
            }}
            className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
          >
            <option value="">Any rating</option>

            {[4, 3, 2, 1].map((x) => (
              <option key={x} value={x}>
                {x}+ stars
              </option>
            ))}
          </select>

          <Button type="submit" variant="secondary">
            Apply filters
          </Button>
        </div>
      </form>

      <div className="flex items-center justify-between">
        <p className="text-sm text-[#788278]">
          {payload
            ? `${payload.pagination.total} products found`
            : busy
              ? "Loading products…"
              : "Approved products"}
        </p>

        <Badge variant="secondary">Only approved products</Badge>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {busy && !payload && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl bg-[#e9ede5]"
            />
          ))}
        </div>
      )}

      {payload?.data.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#d9e1d5] bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-semibold">
            No matching products
          </h2>

          <p className="mt-2 text-sm text-[#788278]">
            Try a different search term or remove one of your filters.
          </p>

          <Button
            variant="outline"
            className="mt-5"
            onClick={() => {
              setQ("");
              setCategory("");
              setFileType("");
              setMinPrice("");
              setMaxPrice("");
              setMinRating("");
              setSort("newest");
              setPage(1);
            }}
          >
            Clear filters
          </Button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {payload?.data.map((product) => (
          <Card
            key={product._id}
            className="overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
          >
            <Link href={`/products/${product.slug}`}>
              <div className="aspect-4/3 bg-[#eef1eb]">
                {product.thumbnailUrl && (
                  <img
                    src={product.thumbnailUrl}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </Link>

            <CardContent className="grid gap-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{product.category}</Badge>

                <span className="text-xs text-[#879187]">
                  ★ {product.ratingAverage?.toFixed?.(1) ?? "0.0"}
                </span>
              </div>

              <div>
                <Link
                  href={`/products/${product.slug}`}
                  className="font-semibold hover:text-[#668b34]"
                >
                  {product.name}
                </Link>

                <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#788278]">
                  {product.shortDescription}
                </p>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm font-bold">
                    ৳{" "}
                    {(product.discountPrice ?? product.regularPrice).toLocaleString(
                      "en-BD"
                    )}
                  </p>

                  {product.discountPrice && (
                    <p className="text-xs text-[#9aa29b] line-through">
                      ৳ {product.regularPrice.toLocaleString("en-BD")}
                    </p>
                  )}
                </div>

                <span className="text-xs text-[#879187]">
                  by {product.sellerName}
                </span>
              </div>

              <Button variant="outline" asChild>
                <Link href={`/products/${product.slug}`}>
                  View details
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {payload && payload.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>

          <span className="text-sm text-[#788278]">
            Page {payload.pagination.page} of{" "}
            {payload.pagination.totalPages}
          </span>

          <Button
            variant="outline"
            disabled={page >= payload.pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
