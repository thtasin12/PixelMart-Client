"use client"

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CircleAlert,
  Clock3,
  LoaderCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PaymentStatus = "pending" | "paid" | "failed" | "cancelled"

type StatusResponse = {
  data: {
    orderId: string
    status: PaymentStatus
    subtotal: number
    currency: string
    paidAt?: string
    paymentReviewStatus?: "none" | "manual_review"
  }
}

type Props = {
  orderId: string
  requested: "success" | "failed" | "cancelled"
}

export function PaymentResult({ orderId, requested }: Props) {
  const [status, setStatus] = useState<PaymentStatus | "unknown">("pending")
  const [loading, setLoading] = useState(Boolean(orderId))
  const [message, setMessage] = useState("")
  const [manualReview, setManualReview] = useState(false)

  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0

    async function verify() {
      if (!orderId) {
        if (active) {
          setStatus("unknown")
          setMessage(
            "No order reference was supplied. We cannot verify a payment from this page alone."
          )
          setLoading(false)
        }

        return
      }

      try {
        const result =
          requested === "cancelled"
            ? await apiFetch<StatusResponse>(
                `/payments/orders/${encodeURIComponent(orderId)}/cancel`,
                { method: "POST" }
              )
            : await apiFetch<StatusResponse>(
                `/payments/orders/${encodeURIComponent(orderId)}/status`
              )

        if (!active) return

        const current = result.data.status

        setStatus(current)

        const needsManualReview =
          result.data.paymentReviewStatus === "manual_review"

        setManualReview(needsManualReview)

        if (
          current === "pending" &&
          !needsManualReview &&
          requested !== "cancelled" &&
          attempts < 5
        ) {
          attempts += 1
          timer = setTimeout(verify, 2000)
          return
        }

        if (current === "paid") {
          setMessage(
            "Stripe payment was verified by the PixelMart server. Your download access is now available."
          )
        } else if (current === "pending" && needsManualReview) {
          setMessage(
            "Stripe payment details require additional verification. PixelMart has kept it pending; no downloads are unlocked until the payment is verified by our server."
          )
        } else if (current === "pending") {
          setMessage(
            "Checkout has returned, but payment confirmation is still pending. Refresh this page in a moment or check Purchases."
          )
        } else if (current === "failed") {
          setMessage(
            "The payment was not completed or could not be verified. No download access has been granted."
          )
        } else if (current === "cancelled") {
          setMessage(
            "The payment was cancelled or the checkout session expired. No download access has been granted."
          )
        }

        setLoading(false)
      } catch (error) {
        if (!active) return

        setStatus("unknown")

        setMessage(
          error instanceof Error
            ? error.message
            : "We could not verify this order. Sign in with the purchasing account and try again."
        )

        setLoading(false)
      }
    }

    void verify()

    return () => {
      active = false

      if (timer) clearTimeout(timer)
    }
  }, [orderId, requested])

  const verifiedPaid = status === "paid"

  const title = verifiedPaid
    ? "Payment verified"
    : status === "failed"
      ? "Payment failed"
      : status === "cancelled"
        ? "Payment cancelled"
        : manualReview
          ? "Additional verification required"
          : status === "pending"
            ? "Payment processing"
            : "Payment status unavailable"

  const Icon = verifiedPaid
    ? BadgeCheck
    : status === "pending"
      ? Clock3
      : CircleAlert

  const badgeVariant = verifiedPaid
    ? "default"
    : status === "pending"
      ? "secondary"
      : "destructive"

  return (
    <section className="pm-shell grid min-h-[65vh] place-items-center py-14">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <Badge variant={badgeVariant}>
            {loading ? "VERIFYING" : status.toUpperCase()}
          </Badge>

          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#eff5e7] text-[#647d48]">
              <Icon className="h-5 w-5" />
            </span>

            <CardTitle className="text-3xl">
              {loading ? "Verifying your payment…" : title}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent>
          <p
            aria-live="polite"
            className="text-sm leading-7 text-[#788278]"
          >
            {loading
              ? "We are checking the order status against the PixelMart database. A browser redirect alone is never treated as proof of payment."
              : message}
          </p>

          {orderId && (
            <p className="mt-4 break-all rounded-xl bg-[#f4f6f1] p-3 text-xs text-[#657067]">
              Order reference: {orderId}
            </p>
          )}

          {loading && (
            <div className="mt-5 flex items-center gap-2 text-sm text-[#788278]">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Checking verified status…
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/buyer/purchases">
                View purchases
              </Link>
            </Button>

            <Button variant="outline" asChild>
              <Link href="/explore">
                Explore products
              </Link>
            </Button>
          </div>

          {requested !== "success" && verifiedPaid && (
            <p className="mt-4 text-xs text-[#788278]">
              The final server-verified order status takes precedence over the gateway return URL.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  )
}