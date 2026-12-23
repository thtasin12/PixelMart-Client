
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Download,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";

import { apiFetch } from "@/lib/api";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

type OrderItem = {
  productId: string;
  name: string;
  unitPrice: number;
  sellerName: string;
  quantity?: number;
};

type Order = {
  _id: string;
  orderId: string;
  status: string;
  subtotal: number;
  currency: string;
  createdAt: string;
  paidAt?: string;
  items: OrderItem[];
};

type OrdersResponse = {
  success: boolean;
  data: Order[];
};

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatCurrency(
  amount: number,
  currency: string
) {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
    }).format(amount);
  } catch {
    return `${currency || "BDT"} ${amount.toLocaleString("en-BD")}`;
  }
}

function getStatusVariant(
  status: string
): "default" | "secondary" | "destructive" {
  if (status === "paid") return "default";

  if (
    status === "failed" ||
    status === "cancelled" ||
    status === "refunded"
  ) {
    return "destructive";
  }

  return "secondary";
}

export function BuyerPurchases() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      try {
        const result = await apiFetch<OrdersResponse>(
          "/orders/mine",
          {
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setOrders(result.data ?? []);
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load your purchases."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setBusy(false);
        }
      }
    }

    void loadOrders();

    return () => controller.abort();
  }, []);

  return (
    <div className="grid gap-6">

      {/* Page heading */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-muted-foreground">
          Buyer workspace
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-[-.05em] text-foreground">
          My purchases
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your orders and authorized digital downloads.
          Everything you have purchased in one place.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {/* Loading state */}
      {busy && (
        <div
          className="grid gap-4"
          aria-label="Loading purchases"
        >
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!busy && !error && orders.length === 0 && (
        <Card className="border-border bg-card text-card-foreground">
          <CardContent className="flex flex-col items-center p-10 text-center">

            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <ShoppingBag className="h-7 w-7" />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-card-foreground">
              No purchases yet
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              You haven't purchased any digital products yet.
              Explore PixelMart and find something useful.
            </p>

            <Button asChild className="mt-5">
              <Link href="/explore">
                Explore products
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>

          </CardContent>
        </Card>
      )}

      {/* Orders */}
      {!busy && orders.map((order) => (
        <Card
          key={order._id}
          className="border-border bg-card text-card-foreground transition-colors"
        >
          <CardContent className="grid gap-5 p-5 sm:p-6">

            {/* Order header */}
            <div className="flex flex-wrap items-start justify-between gap-4">

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Order ID
                </p>

                <p className="mt-1 break-all font-semibold text-card-foreground">
                  {order.orderId}
                </p>

                <p className="mt-2 text-xs text-muted-foreground">
                  Placed {formatDate(order.createdAt)}
                </p>

                {order.paidAt && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Paid {formatDate(order.paidAt)}
                  </p>
                )}
              </div>

              <div className="text-right">
                <Badge
                  variant={getStatusVariant(order.status)}
                  className="capitalize"
                >
                  {order.status}
                </Badge>

                <p className="mt-2 text-lg font-semibold text-card-foreground">
                  {formatCurrency(
                    order.subtotal,
                    order.currency
                  )}
                </p>

                <p className="text-xs text-muted-foreground">
                  Order total
                </p>
              </div>

            </div>

            {/* Order products */}
            <div className="grid gap-3">

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-card-foreground">
                  Purchased products
                </h3>

                <span className="text-xs text-muted-foreground">
                  {order.items?.length ?? 0} items
                </span>
              </div>

              {(order.items ?? []).map((item) => (

                <div
                  key={item.productId}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center"
                >

                  {/* Product information */}
                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold text-card-foreground">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      By {item.sellerName}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatCurrency(
                        item.unitPrice,
                        order.currency
                      )}

                      {item.quantity && item.quantity > 1
                        ? ` × ${item.quantity}`
                        : ""}
                    </p>

                  </div>

                  {/* Download action */}
                  <div className="shrink-0">

                    {order.status === "paid" ? (

                      <Button
                        asChild
                        size="sm"
                        className="w-full sm:w-auto"
                      >
                        <a
                          href={`/api/v1/storage/download/${encodeURIComponent(
                            item.productId
                          )}`}
                          aria-label={`Download ${item.name}`}
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </a>
                      </Button>

                    ) : (

                      <span className="inline-flex items-center rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">
                        Available after verified payment
                      </span>

                    )}

                  </div>

                </div>

              ))}

            </div>

          </CardContent>
        </Card>
      ))}

    </div>
  );
}
