import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Product = {
  _id: string;
  slug: string;
  name: string;
  category: string;
  thumbnailUrl: string;
  regularPrice: number;
  discountPrice?: number | null;
  shortDescription: string;
};

type Creator = {
  id: string;
  name: string;
  storeName: string;
  image: string;
  bio: string;
  productCount: number;
  products: Product[];
};

const apiBase = `${(
  process.env.API_INTERNAL_URL ?? "http://localhost:4000"
).replace(/\/$/, "")}/api/v1`;

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const response = await fetch(
    `${apiBase}/sellers/creators/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );

  if (!response.ok) notFound();

  const payload = (await response.json()) as { data: Creator };
  const creator = payload.data;

  return (
    <section
      className="pm-shell min-h-[65vh] py-14"
    >
      <div
        className="flex flex-col gap-5 rounded-3xl border border-[#e4e9e1] bg-white p-7 sm:flex-row sm:items-center"
      >
        <div
          className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-[#edf4e5] text-2xl font-bold text-[#60764e]"
        >
          {
            creator.image ? (
              <img
                src={creator.image}
                alt={creator.name}
                className="h-full w-full object-cover"
              />
            ) : (
              creator.name.slice(0, 1).toUpperCase()
            )
          }
        </div>

        <div
          className="min-w-0 flex-1"
        >
          <Badge
            variant="secondary"
          >
            PixelMart creator
          </Badge>

          <h1
            className="mt-2 text-3xl font-semibold tracking-tighter"
          >
            {
              creator.storeName
            }
          </h1>

          <p
            className="mt-1 text-sm text-[#788278]"
          >
            {creator.name} · {creator.productCount} approved products
          </p>

          <p
            className="mt-3 max-w-2xl text-sm leading-7 text-[#657067]"
          >
            {
              creator.bio || "Independent creator sharing useful digital resources."
            }
          </p>
        </div>

        <Button
          variant="outline"
          asChild
        >
          <Link
            href="/explore"
          >
            Explore marketplace
          </Link>
        </Button>
      </div>

      <div
        className="mt-12"
      >
        <h2
          className="text-2xl font-semibold tracking-[-.04em]"
        >
          Published products
        </h2>

        {
          creator.products.length ? (
            <div
              className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {
                creator.products.map((product) => (
                  <Card
                    key={product._id}
                    className="overflow-hidden"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                    >
                      <div
                        className="aspect-4/3 bg-[#eef1eb]"
                      >
                        <img
                          src={product.thumbnailUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </Link>

                    <CardContent
                      className="grid gap-3 p-5"
                    >
                      <Badge
                        variant="secondary"
                        className="w-fit"
                      >
                        {product.category}
                      </Badge>

                      <Link
                        href={`/products/${product.slug}`}
                        className="font-semibold hover:text-[#668b34]"
                      >
                        {product.name}
                      </Link>

                      <p
                        className="line-clamp-2 text-sm text-[#788278]"
                      >
                        {product.shortDescription}
                      </p>

                      <p
                        className="font-bold"
                      >
                        ৳{" "}
                        {
                          (product.discountPrice ?? product.regularPrice).toLocaleString(
                            "en-BD"
                          )
                        }
                      </p>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : (
            <p
              className="mt-5 rounded-2xl border border-dashed border-[#dfe5dc] p-8 text-sm text-[#788278]"
            >
              No approved products are available yet.
            </p>
          )
        }
      </div>
    </section>
  )
}