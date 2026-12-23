"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ProtectedPage } from "@/components/protected-page";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Product = { _id: string; name: string; regularPrice: number; discountPrice?: number | null; category: string; thumbnailUrl: string }

export function CheckoutForm({ initialProductIds }: { initialProductIds: string }) {
  const router = useRouter()

  const [productIds, setProductIds] = useState(initialProductIds)

  const [products, setProducts] = useState<Product[]>([])

  const [phone, setPhone] = useState("")

  const [address, setAddress] = useState("")

  const [city, setCity] = useState("Dhaka")

  const [postCode, setPostCode] = useState("1200")

  const [busy, setBusy] = useState(false)

  const [loadingProducts, setLoadingProducts] = useState(false)

  const [error, setError] = useState("")

  async function previewProducts() {
    const ids = productIds.split(",").map((value) => value.trim()).filter(Boolean)

    if (!ids.length) {
      setError("No products selected. Return to the marketplace or your cart."); return
    }
    setLoadingProducts(true); setError("");
    try {
      const response = await apiFetch<{ data: Product[] }>(`/products/by-ids?ids=${encodeURIComponent(ids.join(","))}`)

      setProducts(response.data)

      if (response.data.length !== ids.length) setError("One or more selected products are no longer available. Please review your cart.")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load selected products.")
    }
    finally {
      setLoadingProducts(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("")

    const ids = productIds.split(",").map((value) => value.trim()).filter(Boolean)
    if (!ids.length || !products.length) {
      setError("Load and check the selected products before continuing."); return
    }
    setBusy(true)
    try {
      const result = await apiFetch<{
        data: {
          orderId: string
          checkoutUrl: string
          paymentProvider: "stripe"
        }
      }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ productIds: ids, customerPhone: phone, address, city, postCode, country: "Bangladesh" }),
      })
      const targetUrl = new URL(result.data.checkoutUrl)
      if (targetUrl.protocol !== "https:" || targetUrl.hostname !== "checkout.stripe.com") {
        throw new Error("Received an invalid checkout URL from the server.")
      }
      window.location.assign(targetUrl.toString())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start checkout."); setBusy(false)
    }
  }

  const regularSubtotal = products.reduce((sum, product) => sum + product.regularPrice, 0)

  const subtotal = products.reduce((sum, product) => sum + (product.discountPrice ?? product.regularPrice), 0)

  const discountTotal = regularSubtotal - subtotal

  return <ProtectedPage roles={["buyer"]}>
    <section
      className="pm-shell grid min-h-[70vh] place-items-center py-14"
    >
      <Card
        className="w-full max-w-2xl"
      >
        <CardHeader>
          <p
            className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]"
          >
            Secure checkout
          </p>
          <CardTitle
            className="text-3xl"
          >
            Review your order
          </CardTitle>
          <p
            className="text-sm text-[#788278]"
          >
            You will continue to Stripe Checkout to complete payment securely. The server calculates and validates the final amount.
          </p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={submit}
            className="grid gap-4"
          >
            <div
              className="grid gap-2"
            >
              <Label
                htmlFor="products"
              >
                Selected product IDs
              </Label>
              <div
                className="flex gap-2"
              >
                <Input
                  id="products"
                  value={productIds}
                  onChange={(event) => setProductIds(event.target.value)}
                  required
                  placeholder="Product IDs from a product page or cart"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={loadingProducts || !productIds.trim()}
                  onClick={() => void previewProducts()}
                >
                  {
                    loadingProducts ? "Loading…" : "Review"
                  }
                </Button>
              </div>
              <p
                className="text-xs text-[#879187]"
              >
                Products and prices are revalidated on the server before payment.
              </p>
            </div>
            {
              products.length > 0 && <div
                className="rounded-2xl bg-[#f5f7f2] p-4"
              >
                <h2
                  className="font-semibold"
                >
                  Order summary
                </h2>
                <div
                  className="mt-3 grid gap-3"
                >
                  {
                    products.map((product) => <div
                      key={product._id}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span
                        className="min-w-0 truncate text-[#657067]"
                      >
                        {product.name}
                      </span>
                      <strong
                        className="shrink-0"
                      >
                        ৳
                        {
                          (product.discountPrice ?? product.regularPrice).toLocaleString("en-BD")}</strong></div>
                    )}
                </div>
                <div
                  className="mt-4 grid gap-2 border-t border-[#e0e7da] pt-3 text-sm"
                >
                  <div
                    className="flex justify-between"
                  ><span
                    className="text-[#788278]"
                  >
                      Regular subtotal
                    </span>
                    <span>
                      ৳ {
                        regularSubtotal.toLocaleString("en-BD")
                      }
                    </span>
                  </div>
                  <div
                    className="flex justify-between"
                  >
                    <span
                      className="text-[#788278]"
                    >
                      Applicable discount
                    </span>
                    <span
                      className="text-[#52684a]"
                    >
                      − ৳ {
                        discountTotal.toLocaleString("en-BD")
                      }
                    </span>
                  </div>
                  <div
                    className="flex justify-between border-t border-[#e0e7da] pt-3 text-base font-semibold"
                  >
                    <span>
                      Final amount
                    </span>
                    <span>
                      ৳ {
                        subtotal.toLocaleString("en-BD")
                      }
                    </span>
                  </div>
                </div>
              </div>
            }

            <div
              className="grid gap-2"
            >
              <Label
                htmlFor="phone"
              >
                Phone
              </Label>
              <Input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
                minLength={8}
                maxLength={20}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div
              className="grid gap-2"
            >
              <Label
                htmlFor="address"
              >
                Address
              </Label>
              <Input
                id="address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                required
                minLength={5}
              />
            </div>
            <div
              className="grid grid-cols-2 gap-3"
            >
              <div
                className="grid gap-2">
                <Label
                  htmlFor="city"
                >
                  City
                </Label>
                <Input
                  id="city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  required />
              </div>
              <div
                className="grid gap-2"
              >
                <Label
                  htmlFor="postcode"
                >
                  Post code
                </Label>
                <Input
                  id="postcode"
                  value={postCode}
                  onChange={(event) => setPostCode(event.target.value)}
                  required
                />
              </div>
            </div>
            {
              error && <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            }
            <Button
              type="submit"
              disabled={busy || !products.length}
            >
              {
                busy ? "Redirecting to Stripe…" : "Continue to Stripe Checkout"
              }
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/cart")}
            >
              Return to cart
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  </ProtectedPage>
}
