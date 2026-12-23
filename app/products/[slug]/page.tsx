import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductReviews } from "@/components/product-reviews";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const base = (
  process.env.API_INTERNAL_URL ?? "http://localhost:4000"
).replace(/\/$/, "") + "/api/v1";

type Product = {
  _id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  thumbnailUrl: string;
  previewImages: string[];
  regularPrice: number;
  discountPrice?: number | null;
  sellerId: string;
  sellerName: string;
  ratingAverage: number;
  ratingCount: number;
  fileType: string;
  fileSizeBytes: number;
  tags: string[];
  lastUpdatedAt?: string;
};

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const response = await fetch(
    `${base}/products/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  );

  if (!response.ok) notFound();

  const payload = (await response.json()) as { data: Product };
  const p = payload.data;

  return (
    <section className="pm-shell grid gap-10 py-14 lg:grid-cols-[1.1fr_.9fr]">
      <div>
        <div className="overflow-hidden rounded-3xl border border-[#e4e9e1] bg-white">
          {p.thumbnailUrl && (
            <img
              src={p.thumbnailUrl}
              alt={p.name}
              className="aspect-4/3 w-full object-cover"
            />
          )}
        </div>

        {p.previewImages?.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {p.previewImages.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className="overflow-hidden rounded-2xl border border-[#e4e9e1] bg-white"
              >
                <img
                  src={image}
                  alt={`${p.name} preview ${index + 1}`}
                  className="aspect-4/3 w-full object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}

        {p.previewImages?.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {p.previewImages.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className="overflow-hidden rounded-2xl border border-[#e4e9e1] bg-white"
              >
                <img
                  src={image}
                  alt={`${p.name} preview ${index + 1}`}
                  className="aspect-4/3 w-full object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}

        <div className="mt-8">
          <Badge variant="secondary">{p.category}</Badge>

          <h1 className="mt-3 text-4xl font-semibold tracking-tighter">
            {p.name}
          </h1>

          <p className="mt-3 text-base leading-7 text-[#566257]">
            {p.shortDescription}
          </p>

          <p className="mt-3 text-sm leading-7 text-[#788278]">
            {p.description}
          </p>

          <p className="mt-4 text-xs text-[#879187]">
            Last updated:{" "}
            {p.lastUpdatedAt
              ? new Date(p.lastUpdatedAt).toLocaleDateString()
              : "Not provided"}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {p.tags?.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <aside className="h-fit">
        <Card>
          <CardContent className="grid gap-5 p-6">
            <p className="text-sm text-[#788278]">
              By{" "}
              <Link
                href={`/creators/${encodeURIComponent(p.sellerId)}`}
                className="font-semibold text-[#293229] underline-offset-4 hover:underline"
              >
                {p.sellerName}
              </Link>
            </p>

            <div>
              <p className="text-3xl font-semibold">
                ৳ {(p.discountPrice ?? p.regularPrice).toLocaleString("en-BD")}
              </p>

              {p.discountPrice && (
                <p className="text-sm text-[#9aa29b] line-through">
                  ৳ {p.regularPrice.toLocaleString("en-BD")}
                </p>
              )}
            </div>

            <p className="text-sm text-[#788278]">
              ★ {p.ratingAverage.toFixed(1)} ({p.ratingCount} reviews)
            </p>

            <Button asChild>
              <Link
                href={`/checkout?productId=${encodeURIComponent(p._id)}`}
              >
                Buy now
              </Link>
            </Button>

            <AddToCartButton productId={p._id} />

            <div className="grid grid-cols-2 gap-3 text-xs text-[#788278]">
              <div className="rounded-xl bg-[#f5f7f2] p-3">
                File type
                <strong className="mt-1 block text-[#293229]">
                  {p.fileType.toUpperCase()}
                </strong>
              </div>

              <div className="rounded-xl bg-[#f5f7f2] p-3">
                File size
                <strong className="mt-1 block text-[#293229]">
                  {(p.fileSizeBytes / 1024 / 1024).toFixed(1)} MB
                </strong>
              </div>
            </div>

            <p className="text-xs leading-5 text-[#879187]">
              Secure payment via SSLCommerz. Downloads unlock after
              server-side payment validation.
            </p>
          </CardContent>
        </Card>
      </aside>

      <div className="lg:col-span-2">
        <ProductReviews productId={p._id} />
      </div>
    </section>
  )
}