"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Point = {
  _id: string;
  revenue?: number;
  gross?: number;
  net?: number;
  orders?: number;
  sales?: number;
  registrations?: number;
  products?: number;
};

type DashboardData = Record<string, unknown> & {
  monthly?: Point[];
  registrations?: Point[];
  categories?: Point[];
  products?: Array<{ _id: string; count: number }> | number;
  recentOrders?: Array<Record<string, unknown>>;
  recentDownloads?: Array<Record<string, unknown>>;
  bestSellers?: Array<Record<string, unknown>>;
  productSummary?: Record<string, unknown>;
  sales?: Record<string, unknown>;
};

type Result = {
  success: boolean;
  data: DashboardData;
};

const number = (value: unknown) =>
  Number(value ?? 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  });

function MetricChart({
  title,
  points,
  valueKey,
  formatter = number,
}: {
  title: string;
  points: Point[];
  valueKey: keyof Point;
  formatter?: (value: unknown) => string;
}) {
  const maximum = Math.max(
    1,
    ...points.map((point) => Number(point[valueKey] ?? 0))
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>

      <CardContent className="grid gap-3">
        {points.length ? (
          points.map((point) => (
            <div
              key={point._id}
              className="grid grid-cols-[76px_1fr_auto] items-center gap-3 text-xs"
            >
              <span className="text-[#788278]">{point._id}</span>

              <div className="h-2 overflow-hidden rounded-full bg-[#edf1e9]">
                <div
                  className="h-full rounded-full bg-[#a5cf69]"
                  style={{
                    width: `${Math.max(
                      2,
                      (Number(point[valueKey] ?? 0) / maximum) * 100
                    )}%`,
                  }}
                />
              </div>

              <strong className="min-w-10 text-right text-[#58645a]">
                {formatter(point[valueKey])}
              </strong>
            </div>
          ))
        ) : (
          <p className="text-sm text-[#879187]">
            No activity recorded yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function MetricCard({
  label,
  value,
  suffix = "",
}: {
  label: string;
  value: unknown;
  suffix?: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-[#788278]">
          {label}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <p className="text-3xl font-semibold tracking-tight">
          {value === undefined ? "—" : number(value)}
          {suffix}
        </p>
      </CardContent>
    </Card>
  );
}

export function DashboardOverview({
  role,
}: {
  role: "buyer" | "seller" | "admin";
}) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const path =
      role === "admin" ? "/admin/overview" : "/dashboard/overview";

    apiFetch<Result>(path)
      .then((result) => {
        if (active) setData(result.data);
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load dashboard."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [role]);

  const monthly = Array.isArray(data?.monthly) ? data.monthly : [];
  const registrations = Array.isArray(data?.registrations)
    ? data.registrations
    : [];
  const categories = Array.isArray(data?.categories)
    ? data.categories
    : [];
  const productGroups = Array.isArray(data?.products)
    ? data.products
    : [];
  const productSummary = data?.productSummary ?? {};
  const sales = data?.sales ?? {};

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
          {role} dashboard
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
          Overview
        </h1>

        <p className="mt-2 text-sm text-[#788278]">
          Live statistics calculated from marketplace records.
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

      {role === "buyer" && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total purchases"
            value={data?.totalPurchases}
          />
          <MetricCard
            label="Total spent"
            value={data?.amountSpent}
            suffix=" BDT"
          />
          <MetricCard
            label="Downloadable products"
            value={data?.downloadableProducts}
          />
          <MetricCard
            label="Reviews submitted"
            value={data?.totalReviews}
          />
        </div>
      )}

      {role === "seller" && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total products"
            value={productSummary.total}
          />
          <MetricCard
            label="Approved products"
            value={productSummary.approved}
          />
          <MetricCard
            label="Pending products"
            value={productSummary.pending}
          />
          <MetricCard
            label="Rejected products"
            value={productSummary.rejected}
          />
          <MetricCard
            label="Gross sales"
            value={sales.gross}
            suffix=" BDT"
          />
          <MetricCard
            label="Platform commission"
            value={sales.commission}
            suffix=" BDT"
          />
          <MetricCard
            label="Estimated net earnings"
            value={sales.net}
            suffix=" BDT"
          />
          <MetricCard
            label="Average product rating"
            value={Number(productSummary.averageRating ?? 0).toFixed(1)}
            suffix=" / 5"
          />
        </div>
      )}

      {role === "admin" && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Total users" value={data?.users} />
          <MetricCard label="Sellers" value={data?.sellers} />
          <MetricCard label="Buyers" value={data?.buyers} />
          <MetricCard label="Total products" value={data?.products} />
          <MetricCard
            label="Pending product approvals"
            value={data?.pendingProducts}
          />
          <MetricCard
            label="Pending seller applications"
            value={data?.pendingSellerApplications}
          />
          <MetricCard label="Total orders" value={data?.orders} />
          <MetricCard
            label="Verified gross revenue"
            value={data?.grossRevenue}
            suffix=" BDT"
          />
        </div>
      )}

      {role === "admin" && data && (
        <div className="grid gap-4 xl:grid-cols-2">
          <MetricChart
            title="Monthly verified revenue (BDT)"
            points={monthly}
            valueKey="revenue"
          />
          <MetricChart
            title="Monthly paid orders"
            points={monthly}
            valueKey="orders"
          />
          <MetricChart
            title="Monthly user registrations"
            points={registrations}
            valueKey="registrations"
          />
          <MetricChart
            title="Approved product categories"
            points={categories}
            valueKey="products"
          />
        </div>
      )}

      {role === "seller" && data && (
        <div className="grid gap-4 xl:grid-cols-2">
          <MetricChart
            title="Monthly gross sales (BDT)"
            points={monthly}
            valueKey="gross"
          />
          <MetricChart
            title="Monthly net earnings (BDT)"
            points={monthly}
            valueKey="net"
          />

          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">
                Best-selling products
              </CardTitle>
            </CardHeader>

            <CardContent className="grid gap-3">
              {Array.isArray(data.bestSellers) &&
              data.bestSellers.length ? (
                data.bestSellers.map((item) => (
                  <div
                    key={String(item._id)}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0eb] pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">{String(item.name)}</p>
                      <p className="text-xs text-[#879187]">
                        Rating {Number(item.ratingAverage ?? 0).toFixed(1)} / 5
                      </p>
                    </div>

                    <Badge variant="secondary">
                      {number(item.totalSales)} sales
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#879187]">
                  Approved products will appear here after the first sale.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {role === "buyer" && data && (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Recent purchases
              </CardTitle>
            </CardHeader>

            <CardContent className="grid gap-3">
              {Array.isArray(data.recentOrders) &&
              data.recentOrders.length ? (
                data.recentOrders.slice(0, 5).map((order) => (
                  <div
                    key={String(order.orderId)}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0eb] pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">
                        {String(order.orderId)}
                      </p>
                      <p className="text-xs text-[#879187]">
                        {order.createdAt
                          ? new Date(
                              String(order.createdAt)
                            ).toLocaleDateString()
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          order.status === "paid" ? "default" : "secondary"
                        }
                      >
                        {String(order.status)}
                      </Badge>

                      <strong>{number(order.subtotal)} BDT</strong>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#879187]">
                  Your recent purchases will appear here.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Recently accessed downloads
              </CardTitle>
            </CardHeader>

            <CardContent className="grid gap-3">
              {Array.isArray(data.recentDownloads) &&
              data.recentDownloads.length ? (
                data.recentDownloads.map((item, index) => (
                  <div
                    key={`${String(item.orderId)}-${index}`}
                    className="flex items-center justify-between gap-3 border-b border-[#edf0eb] pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">{String(item.name)}</p>
                      <p className="text-xs text-[#879187]">
                        {item.lastDownloadedAt
                          ? new Date(
                              String(item.lastDownloadedAt)
                            ).toLocaleString()
                          : ""}
                      </p>
                    </div>

                    <Badge variant="secondary">Downloaded</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#879187]">
                  Your accessed downloads will appear here after downloading
                  a purchased file.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Workspace shortcuts</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-wrap gap-3">
          {role === "buyer" ? (
            <>
              <Button asChild>
                <Link href="/explore">Explore products</Link>
              </Button>

              <Button variant="outline" asChild>
                <Link href="/dashboard/buyer/purchases">
                  My purchases
                </Link>
              </Button>
            </>
          ) : role === "seller" ? (
            <>
              <Button asChild>
                <Link href="/dashboard/seller/products/add">
                  Add a product
                </Link>
              </Button>

              <Button variant="outline" asChild>
                <Link href="/dashboard/seller/earnings">
                  View earnings
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild>
                <Link href="/dashboard/admin/products">
                  Review products
                </Link>
              </Button>

              <Button variant="outline" asChild>
                <Link href="/dashboard/admin/sellers">
                  Seller applications
                </Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-[#8a948b]">
        {data
          ? "Data loaded from the Express API and MongoDB."
          : "Loading verified database statistics…"}
      </p>
    </div>
  );
}

export function ResourcePage({
  title,
  endpoint,
}: {
  title: string;
  endpoint: string;
}) {
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ data: unknown }>(endpoint)
      .then((result) => setData(result.data))
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Could not load data."
        )
      );
  }, [endpoint]);

  return (
    <div className="grid gap-5">
      <div>
        <Badge variant="secondary">Dashboard</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tighter">
          {title}
        </h1>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <Card>
        <CardContent className="p-5">
          <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap wrap-break-word text-xs text-[#526052]">
            {data === null ? "Loading…" : JSON.stringify(data, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
