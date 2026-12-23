
"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { ArrowRight, ArrowUpRight, Star } from "lucide-react"
import { apiFetch } from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

type Product = {
  _id: string
  slug: string
  name: string
  category: string
  shortDescription: string
  thumbnailUrl: string
  regularPrice: number
  discountPrice?: number | null
  sellerName: string
  ratingAverage: number
  ratingCount?: number
  totalSales?: number
}

type Creator = {
  id: string
  name: string
  storeName: string
  image: string
  publishedProductCount: number
}

type Review = {
  _id: string
  rating: number
  comment: string
  createdAt: string
  metadata?: {
    reviewerName?: string
    productName?: string
    productSlug?: string
  }
}

function ProductGrid({ items }: { items: Product[] }) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#dfe5dc] bg-white p-8 text-sm text-[#788278]">
        No approved products are available yet. Approved products will appear
        here automatically.
      </div>
    )
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((product, index) => (
        <motion.div
          key={product._id}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.35, delay: index * 0.04 }}
        >
          <Card className="h-full overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lg">
            <Link
              href={`/products/${product.slug}`}
              aria-label={`View ${product.name}`}
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#eef1eb]">
                {product.thumbnailUrl ? (
                  <img
                    src={product.thumbnailUrl}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-sm text-[#8a948b]">
                    PixelMart product
                  </div>
                )}
              </div>
            </Link>

            <CardContent className="grid gap-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{product.category}</Badge>

                <span className="inline-flex items-center gap-1 text-xs text-[#788278]">
                  <Star className="h-3.5 w-3.5 fill-[#d4a83f] text-[#d4a83f]" />
                  {Number(product.ratingAverage ?? 0).toFixed(1)} (
                  {product.ratingCount ?? 0})
                </span>
              </div>

              <div>
                <Link
                  href={`/products/${product.slug}`}
                  className="font-semibold tracking-tight hover:text-[#668b34]"
                >
                  {product.name}
                </Link>

                <p className="mt-1 line-clamp-2 min-h-12 text-sm leading-6 text-[#788278]">
                  {product.shortDescription}
                </p>
              </div>

              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">
                    ৳{" "}
                    {(
                      product.discountPrice ?? product.regularPrice
                    ).toLocaleString("en-BD")}
                  </p>

                  {product.discountPrice != null && (
                    <p className="text-xs text-[#9aa29b] line-through">
                      ৳ {product.regularPrice.toLocaleString("en-BD")}
                    </p>
                  )}
                </div>

                <span className="max-w-[50%] truncate text-right text-xs text-[#879187]">
                  by {product.sellerName}
                </span>
              </div>

              <Link
                href={`/products/${product.slug}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#52684a] hover:text-[#171a19]"
              >
                View details
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}

export function MarketplaceHomeSections() {
  const [featured, setFeatured] = useState<Product[]>([])
  const [trending, setTrending] = useState<Product[]>([])
  const [creators, setCreators] = useState<Creator[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true

    Promise.allSettled([
      apiFetch<{ data: Product[] }>("/products/featured"),
      apiFetch<{ data: Product[] }>("/products/trending"),
      apiFetch<{ data: Creator[] }>("/sellers/creators/featured"),
      apiFetch<{ data: Review[] }>("/reviews/featured"),
    ]).then((results) => {
      if (!active) return

      const [
        featuredResult,
        trendingResult,
        creatorResult,
        reviewResult,
      ] = results

      if (featuredResult.status === "fulfilled") {
        setFeatured(featuredResult.value.data)
      }

      if (trendingResult.status === "fulfilled") {
        setTrending(trendingResult.value.data)
      }

      if (creatorResult.status === "fulfilled") {
        setCreators(creatorResult.value.data)
      }

      if (reviewResult.status === "fulfilled") {
        setReviews(reviewResult.value.data)
      }

      setLoaded(true)
    })

    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <section className="pm-shell py-20">
        <div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
              Handpicked for you
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">
              Featured products.
            </h2>

            <p className="mt-2 text-sm text-[#788278]">
              Approved products selected by the PixelMart team.
            </p>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#52634d]"
          >
            Browse all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {!loaded && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((x) => (
              <div
                key={x}
                className="h-[390px] animate-pulse rounded-2xl bg-[#e9ede5]"
              />
            ))}
          </div>
        )}

        {loaded && <ProductGrid items={featured} />}
      </section>

      <section className="border-y border-[#e6eae3] bg-white py-20">
        <div className="pm-shell">
          <div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
                Popular right now
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">
                Trending products.
              </h2>

              <p className="mt-2 text-sm text-[#788278]">
                Ranked by verified product sales.
              </p>
            </div>

            <Link
              href="/explore?sort=best_selling"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#52634d]"
            >
              See best sellers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loaded && <ProductGrid items={trending} />}

          {!loaded && (
            <div className="h-80 animate-pulse rounded-2xl bg-[#e9ede5]" />
          )}
        </div>
      </section>

      <section className="pm-shell py-20">
        <div className="mb-9">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
            Meet the makers
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">
            Featured creators.
          </h2>
        </div>

        {loaded && creators.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((creator) => (
              <Link
                href={`/creators/${creator.id}`}
                key={creator.id}
                className="flex items-center gap-4 rounded-2xl border border-[#e5e9e2] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#edf4e5] text-sm font-bold text-[#60764e]">
                  {creator.image ? (
                    <img
                      src={creator.image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    creator.name.slice(0, 1).toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {creator.storeName}
                  </p>

                  <p className="mt-1 text-xs text-[#788278]">
                    {creator.name} · {creator.publishedProductCount} published
                    products
                  </p>
                </div>

                <ArrowUpRight className="ml-auto h-4 w-4 text-[#9aa29b]" />
              </Link>
            ))}
          </div>
        ) : loaded ? (
          <p className="rounded-2xl border border-dashed border-[#dfe5dc] p-8 text-sm text-[#788278]">
            New creators will appear after their products are approved.
          </p>
        ) : (
          <div className="h-28 animate-pulse rounded-2xl bg-[#e9ede5]" />
        )}
      </section>

      <section className="border-y border-[#e6eae3] bg-[#f7f8f5] py-20">
        <div className="pm-shell">
          <div className="mb-9">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
              From real customers
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">
              What buyers are saying.
            </h2>
          </div>

          {loaded && reviews.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-2xl border border-[#e5e9e2] bg-white p-6"
                >
                  <div className="flex gap-1 text-[#d4a83f]">
                    {Array.from({
                      length: Math.max(0, Math.min(5, review.rating)),
                    }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>

                  <p className="mt-4 text-sm leading-7 text-[#5f6b60]">
                    “{review.comment}”
                  </p>

                  <div className="mt-5 border-t border-[#edf0eb] pt-4">
                    <p className="text-sm font-semibold">
                      {review.metadata?.reviewerName ?? "Verified buyer"}
                    </p>

                    <p className="mt-1 text-xs text-[#879187]">
                      Purchased:{" "}
                      {review.metadata?.productSlug ? (
                        <Link
                          href={`/products/${review.metadata.productSlug}`}
                          className="underline underline-offset-2"
                        >
                          {review.metadata?.productName ?? "Digital product"}
                        </Link>
                      ) : (
                        review.metadata?.productName ?? "Digital product"
                      )}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : loaded ? (
            <p className="rounded-2xl border border-dashed border-[#dfe5dc] bg-white p-8 text-sm text-[#788278]">
              Verified customer reviews will appear here after buyers share
              feedback.
            </p>
          ) : (
            <div className="h-48 animate-pulse rounded-2xl bg-[#e9ede5]" />
          )}
        </div>
      </section>
    </>
  )
}
