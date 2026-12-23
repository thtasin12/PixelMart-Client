"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ProductRow = {
  _id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  regularPrice: number;
  discountPrice?: number | null;
  totalSales: number;
  ratingAverage: number;
  status: string;
  rejectionReason?: string;
  createdAt: string;
};

export function SellerProductManager() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [editing, setEditing] = useState("");
  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const result = await apiFetch<{ data: ProductRow[] }>(
      "/products/seller/mine"
    );

    setRows(result.data);
  }, []);

  useEffect(() => {
    void load().catch((e) =>
      setError(
        e instanceof Error
          ? e.message
          : "Could not load your products."
      )
    );
  }, [load]);

  function begin(row: ProductRow) {
    setEditing(row._id);
    setName(row.name);
    setShortDescription(row.shortDescription);
    setRegularPrice(String(row.regularPrice));
  }

  async function save(event: FormEvent) {
    event.preventDefault();

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await apiFetch(`/products/${editing}`, {
        method: "PATCH",
        body: JSON.stringify({
          name,
          shortDescription,
          regularPrice: Number(regularPrice),
        }),
      });

      setEditing("");
      setNotice(
        "Product updated and returned to Pending for admin re-approval."
      );

      await load();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not update product."
      );
    } finally {
      setBusy(false);
    }
  }

  async function archive(id: string) {
    if (
      !window.confirm(
        "Archive this listing? It will no longer appear in public search."
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await apiFetch(`/products/${id}`, {
        method: "DELETE",
      });

      await load();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not archive product."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
            Seller workspace
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
          </h1>

          <p className="mt-2 text-sm text-[#788278]">
            Only your own product listings are shown here.
          </p>
        </div>

        <Button asChild>
          <Link href="/dashboard/seller/products/add">
            Add product
          </Link>
        </Button>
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
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold">{row.name}</h2>

                <p className="mt-1 text-xs text-[#879187]">
                  {row.category} · created{" "}
                  {new Date(row.createdAt).toLocaleDateString()}
                </p>
              </div>

              <Badge
                variant={
                  row.status === "approved"
                    ? "default"
                    : row.status === "rejected"
                      ? "destructive"
                      : "secondary"
                }
              >
                {row.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div>
                <p className="text-xs text-[#879187]">Price</p>
                <p className="mt-1 font-semibold">
                  ৳ {row.regularPrice.toLocaleString("en-BD")}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#879187]">Sales</p>
                <p className="mt-1 font-semibold">{row.totalSales}</p>
              </div>

              <div>
                <p className="text-xs text-[#879187]">Average rating</p>
                <p className="mt-1 font-semibold">
                  {Number(row.ratingAverage ?? 0).toFixed(1)} / 5
                </p>
              </div>

              <div>
                <p className="text-xs text-[#879187]">Visibility</p>
                <p className="mt-1 font-semibold">
                  {row.status === "approved" ? "Public" : "Not public"}
                </p>
              </div>
            </div>

            {row.status === "rejected" && row.rejectionReason && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                Admin feedback: {row.rejectionReason}
              </p>
            )}

            {editing === row._id ? (
              <form
                onSubmit={save}
                className="grid gap-3 rounded-xl bg-[#f7f9f5] p-4"
              >
                <div className="grid gap-2">
                  <Label>Product name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={3}
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Short description</Label>
                  <Textarea
                    value={shortDescription}
                    onChange={(e) =>
                      setShortDescription(e.target.value)
                    }
                    required
                    minLength={10}
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Regular price</Label>
                  <Input
                    type="number"
                    min="0"
                    value={regularPrice}
                    onChange={(e) =>
                      setRegularPrice(e.target.value)
                    }
                    required
                  />
                </div>

                <p className="text-xs text-[#879187]">
                  Important changes return the product to Pending for Admin
                  review.
                </p>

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
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => begin(row)}
                >
                  Edit details
                </Button>

                <Button size="sm" variant="outline" asChild>
                  <Link
                    href={`/products/${row.slug}`}
                    target="_blank"
                  >
                    View public page
                  </Link>
                </Button>

                {row.status !== "archived" && (
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busy}
                    onClick={() => void archive(row._id)}
                  >
                    Archive
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {!rows.length && (
        <Card>
          <CardContent className="p-10 text-center">
            <p className="font-semibold">No products yet</p>

            <p className="mt-2 text-sm text-[#879187]">
              Create your first listing and submit it for admin approval.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

type Sale = {
  orderId: string;
  paidAt: string;
  name: string;
  quantity: number;
  unitPrice: number;
  commission: number;
  netAmount: number;
};

export function SellerSalesManager() {
  const [rows, setRows] = useState<Sale[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ data: Sale[] }>("/orders/seller")
      .then((r) => setRows(r.data))
      .catch((e) =>
        setError(
          e instanceof Error ? e.message : "Could not load sales."
        )
      );
  }, []);

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
          Seller workspace
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
          Sales
        </h1>

        <p className="mt-2 text-sm text-[#788278]">
          Only successful paid order items belonging to your products appear
          here.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-175 text-left text-sm">
            <thead>
              <tr className="border-b bg-[#f8faf6] text-xs uppercase tracking-wide text-[#879187]">
                <th className="p-4">Order</th>
                <th className="p-4">Product</th>
                <th className="p-4">Paid date</th>
                <th className="p-4">Gross</th>
                <th className="p-4">Commission (10%)</th>
                <th className="p-4">Net (90%)</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={`${r.orderId}-${i}`}
                  className="border-b border-[#edf0eb]"
                >
                  <td className="p-4 font-medium">{r.orderId}</td>
                  <td className="p-4">{r.name}</td>
                  <td className="p-4">
                    {r.paidAt
                      ? new Date(r.paidAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="p-4">
                    ৳ {Number(r.unitPrice).toLocaleString("en-BD")}
                  </td>
                  <td className="p-4">
                    ৳ {Number(r.commission).toLocaleString("en-BD")}
                  </td>
                  <td className="p-4 font-semibold">
                    ৳ {Number(r.netAmount).toLocaleString("en-BD")}
                  </td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-10 text-center text-[#879187]"
                  >
                    No verified sales yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

export function SellerEarningsManager() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ data: Record<string, unknown> }>("/dashboard/overview")
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(
          e instanceof Error ? e.message : "Could not load earnings."
        )
      );
  }, []);

  const sales = (data?.sales ?? {}) as Record<string, unknown>;

  const monthly = Array.isArray(data?.monthly)
    ? (data.monthly as Array<{
        _id: string;
        gross: number;
        commission?: number;
        net: number;
      }>)
    : [];

  const max = Math.max(1, ...monthly.map((x) => Number(x.net ?? 0)));

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
          Seller workspace
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
          Earnings
        </h1>

        <p className="mt-2 text-sm text-[#788278]">
          Calculated from verified paid order items. Platform commission is
          10%.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Gross sales", sales.gross],
          ["Platform commission", sales.commission],
          ["Estimated net earnings", sales.net],
        ].map(([label, value]) => (
          <Card key={String(label)}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-[#788278]">
                {String(label)}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-2xl font-semibold">
                ৳ {Number(value ?? 0).toLocaleString("en-BD")}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Monthly earnings
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-3">
          {monthly.length ? (
            monthly.map((item) => (
              <div
                key={item._id}
                className="grid grid-cols-[76px_1fr_auto] items-center gap-3 text-xs"
              >
                <span className="text-[#788278]">{item._id}</span>

                <div className="h-2 rounded-full bg-[#edf1e9]">
                  <div
                    className="h-2 rounded-full bg-[#a5cf69]"
                    style={{
                      width: `${Math.max(
                        2,
                        (Number(item.net ?? 0) / max) * 100
                      )}%`,
                    }}
                  />
                </div>

                <strong>
                  ৳ {Number(item.net ?? 0).toLocaleString("en-BD")}
                </strong>
              </div>
            ))
          ) : (
            <p className="text-sm text-[#879187]">
              Monthly earnings will appear after verified sales.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}