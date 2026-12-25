"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { apiFetch } from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

type AdminView =
  | "users"
  | "sellers"
  | "products"
  | "orders"
  | "payments"
  | "reviews"

type Row = Record<string, unknown> & {
  _id?: string
  id?: string
  orderId?: string
  status?: string
  kind?: string
}

const config: Record<
  AdminView,
  { title: string; description: string; endpoint: string }
> = {
  users: {
    title: "User management",
    description: "Manage user access and the three platform roles.",
    endpoint: "/admin/users",
  },
  sellers: {
    title: "Seller applications",
    description:
      "Review creator applications before granting Seller access.",
    endpoint: "/admin/seller-applications",
  },
  products: {
    title: "Product moderation",
    description:
      "Approve safe, complete listings and explain every rejection.",
    endpoint: "/admin/products",
  },
  orders: {
    title: "Order management",
    description:
      "Monitor order status and buyer/order information. Payment status is gateway-verified only.",
    endpoint: "/admin/orders",
  },
  payments: {
    title: "Payment management",
    description:
      "Review Stripe transaction references and server validation status.",
    endpoint: "/admin/payments",
  },
  reviews: {
    title: "Review moderation",
    description:
      "Remove reviews that violate marketplace rules with an audit reason.",
    endpoint: "/admin/reviews",
  },
}

const paymentColumnMeta: Record<
  string,
  { label: string; headerClass?: string; cellClass?: string }
> = {
  stripeSessionId: {
    label: "Stripe Session ID",
    headerClass: "min-w-[220px]",
    cellClass: "min-w-[220px] break-all font-mono text-xs",
  },
  stripePaymentIntentId: {
    label: "Payment Intent ID",
    headerClass: "min-w-[210px]",
    cellClass: "min-w-[210px] break-all font-mono text-xs",
  },
  orderId: {
    label: "Order ID",
    headerClass: "min-w-[160px]",
    cellClass: "min-w-[160px] whitespace-nowrap font-mono text-xs",
  },
  "buyer.email": {
    label: "Buyer Email",
    headerClass: "min-w-[200px]",
    cellClass: "min-w-[200px] whitespace-nowrap",
  },
  paymentProvider: {
    label: "Provider",
    headerClass: "min-w-[110px]",
    cellClass: "min-w-[110px] whitespace-nowrap capitalize",
  },
  subtotal: {
    label: "Subtotal",
    headerClass: "min-w-[115px]",
    cellClass: "min-w-[115px] whitespace-nowrap font-medium",
  },
  currency: {
    label: "Currency",
    headerClass: "min-w-[95px]",
    cellClass: "min-w-[95px] whitespace-nowrap",
  },
  status: {
    label: "Status",
    headerClass: "min-w-[110px]",
    cellClass: "min-w-[110px] whitespace-nowrap",
  },
  paymentReviewStatus: {
    label: "Review Status",
    headerClass: "min-w-[135px]",
    cellClass: "min-w-[135px] whitespace-nowrap",
  },
  "validationDetails.status": {
    label: "Validation Status",
    headerClass: "min-w-[145px]",
    cellClass: "min-w-[145px] whitespace-nowrap",
  },
  "validationDetails.validatedOn": {
    label: "Validated On",
    headerClass: "min-w-[180px]",
    cellClass: "min-w-[180px] whitespace-nowrap",
  },
  "validationDetails.riskLevel": {
    label: "Risk Level",
    headerClass: "min-w-[115px]",
    cellClass: "min-w-[115px] whitespace-nowrap",
  },
  paidAt: {
    label: "Paid At",
    headerClass: "min-w-[180px]",
    cellClass: "min-w-[180px] whitespace-nowrap",
  },
}

function text(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—"
  }

  if (typeof value === "object") {
    return JSON.stringify(value)
  }

  return String(value)
}

function money(value: unknown, currency = "BDT"): string {
  const amount = Number(value)

  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(amount)
    : "—"
}

function statusVariant(
  status: unknown,
): "default" | "secondary" | "destructive" | "outline" {
  if (
    status === "approved" ||
    status === "paid" ||
    status === "active"
  ) {
    return "default"
  }

  if (
    status === "rejected" ||
    status === "failed" ||
    status === "blocked" ||
    status === "cancelled"
  ) {
    return "destructive"
  }

  if (status === "pending") {
    return "secondary"
  }

  return "outline"
}

export function AdminManagement({
  view,
}: {
  view: AdminView
}) {
  const meta = config[view]

  const [rows, setRows] = useState<Row[]>([])
  const [busy, setBusy] = useState(true)
  const [workingId, setWorkingId] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const load = useCallback(async () => {
    setBusy(true)
    setError("")

    try {
      const params = new URLSearchParams()

      if (search.trim()) {
        params.set("q", search.trim())
      }

      if (statusFilter) {
        params.set("status", statusFilter)
      }

      if (view === "users") {
        params.set("page", String(page))
        params.set("limit", "20")
      }

      const endpoint =
        (["orders", "payments"].includes(view) || view === "users") &&
        params.size
          ? `${meta.endpoint}?${params.toString()}`
          : meta.endpoint

      const response = await apiFetch<{
        data: Row[]
        pagination?: { totalPages: number }
      }>(endpoint)

      setRows(Array.isArray(response.data) ? response.data : [])
      setTotalPages(response.pagination?.totalPages ?? 1)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load records.",
      )
    } finally {
      setBusy(false)
    }
  }, [meta.endpoint, search, statusFilter, view, page])

  useEffect(() => {
    void load()
  }, [load])

  async function runAction(row: Row, action: string) {
    const id = text(row._id ?? row.id)

    if (!id || id === "—") {
      return
    }

    let path = ""
    let method = "PATCH"
    let body: Record<string, unknown> = {}

    if (view === "products" && action === "approve") {
      path = `/admin/products/${id}/moderate`
      body = { action: "approve" }
    } else if (view === "products" && action === "reject") {
      const reason = window.prompt(
        "Enter the rejection reason (required):",
      )

      if (!reason?.trim()) {
        return
      }

      path = `/admin/products/${id}/moderate`
      body = {
        action: "reject",
        reason: reason.trim(),
      }
    } else if (view === "products" && action === "archive") {
      path = `/admin/products/${id}/moderate`
      body = { action: "archive" }
    } else if (view === "products" && action === "delete") {
      path = `/admin/products/${id}`
      method = "DELETE"
    } else if (
      view === "sellers" &&
      (action === "approve" || action === "reject")
    ) {
      const reason =
        action === "reject"
          ? window.prompt("Enter the rejection reason (required):")
          : ""

      if (action === "reject" && !reason?.trim()) {
        return
      }

      path = `/admin/seller-applications/${id}`
      body = {
        action,
        ...(reason ? { reason: reason.trim() } : {}),
      }
    } else if (view === "users" && action.startsWith("role:")) {
      path = `/admin/users/${id}/role`
      body = { role: action.slice(5) }
    } else if (
      view === "users" &&
      (action === "block" || action === "unblock")
    ) {
      path = `/admin/users/${id}/status`
      body = {
        accountStatus: action === "block" ? "blocked" : "active",
      }
    } else if (view === "reviews" && action === "remove") {
      const reason = window.prompt(
        "Moderation reason (at least 5 characters):",
      )

      if (!reason?.trim() || reason.trim().length < 5) {
        return
      }

      path = `/admin/reviews/${id}`
      method = "DELETE"
      body = { reason: reason.trim() }
    } else {
      return
    }

    setWorkingId(id)
    setError("")
    setNotice("")

    try {
      await apiFetch(path, {
        method,
        body: JSON.stringify(body),
      })

      setNotice("The action was completed successfully.")
      await load()
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The action could not be completed.",
      )
    } finally {
      setWorkingId("")
    }
  }

  const columns = useMemo(() => {
    if (view === "users") {
      return ["name", "email", "role", "accountStatus", "createdAt"]
    }

    if (view === "sellers") {
      return [
        "storeName",
        "storeDescription",
        "userId",
        "status",
        "createdAt",
      ]
    }

    if (view === "products") {
      return [
        "name",
        "sellerName",
        "category",
        "regularPrice",
        "totalSales",
        "status",
        "createdAt",
      ]
    }

    if (view === "orders") {
      return [
        "orderId",
        "buyer.name",
        "buyer.email",
        "subtotal",
        "currency",
        "status",
        "createdAt",
      ]
    }

    if (view === "payments") {
      return [
        "stripeSessionId",
        "stripePaymentIntentId",
        "orderId",
        "buyer.email",
        "paymentProvider",
        "subtotal",
        "currency",
        "status",
        "paymentReviewStatus",
        "validationDetails.status",
        "validationDetails.validatedOn",
        "validationDetails.riskLevel",
        "paidAt",
      ]
    }

    return [
      "metadata.reviewerName",
      "metadata.productName",
      "rating",
      "comment",
      "createdAt",
    ]
  }, [view])

  const isPayments = view === "payments"
  const hasActions = ["users", "sellers", "products", "reviews"].includes(view)

  const getCell = (row: Row, key: string) => {
    const value = key
      .split(".")
      .reduce<unknown>(
        (current, part) =>
          current && typeof current === "object"
            ? (current as Record<string, unknown>)[part]
            : undefined,
        row,
      )

    if (key === "regularPrice" || key === "subtotal") {
      return money(
        value,
        text(row.currency) === "—" ? "BDT" : text(row.currency),
      )
    }

    if (key.toLowerCase().includes("status") || key === "role") {
      return (
        <Badge
          variant={statusVariant(value)}
          className="whitespace-nowrap"
        >
          {text(value)}
        </Badge>
      )
    }

    if (key === "comment" || key === "storeDescription") {
      return (
        <span className="line-clamp-2 max-w-60">
          {text(value)}
        </span>
      )
    }

    if (
      key === "createdAt" ||
      key === "paidAt" ||
      key === "validationDetails.validatedOn"
    ) {
      return value ? new Date(String(value)).toLocaleString() : "—"
    }

    if (isPayments) {
      return text(value)
    }

    return (
      <span className="line-clamp-2 max-w-55">
        {text(value)}
      </span>
    )
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
            Admin workspace
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
            {meta.title}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#788278]">
            {meta.description}
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void load()}
          disabled={busy}
        >
          Refresh records
        </Button>
      </div>

      {["orders", "payments"].includes(view) && (
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1"
            placeholder={
              view === "orders"
                ? "Search order ID or buyer email…"
                : "Search transaction ID…"
            }
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 shrink-0 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm sm:w-52"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>

            {view === "payments" && (
              <option value="manual_review">Manual review</option>
            )}
          </select>
        </div>
      )}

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
          className="rounded-xl bg-[#eef5e6] p-3 text-sm text-[#52684a]"
        >
          {notice}
        </p>
      )}

      <Card className="min-w-0 overflow-hidden">
        <CardContent className="min-w-0 p-0">
          <div className="w-full overflow-x-auto">
            <table
              className={`w-full border-collapse text-left text-sm ${
                isPayments ? "min-w-[1980px]" : "min-w-212.5"
              }`}
            >
              <thead>
                <tr className="border-b border-[#e8ece5] bg-[#f8faf6]">
                  {columns.map((column) => (
                    <th
                      key={column}
                      className={`whitespace-nowrap px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#84917f] ${
                        isPayments
                          ? paymentColumnMeta[column]?.headerClass ?? ""
                          : ""
                      }`}
                    >
                      {isPayments
                        ? paymentColumnMeta[column]?.label ?? column
                        : column.replace("metadata.", "")}
                    </th>
                  ))}

                  {hasActions && (
                    <th className="whitespace-nowrap px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>
                {rows.map((row) => {
                  const id = text(row._id ?? row.id)
                  const pending = row.status === "pending"
                  const blocked = row.accountStatus === "blocked"

                  return (
                    <tr
                      key={id}
                      className="border-b border-[#edf0eb] align-top last:border-0 hover:bg-[#fcfdfb]"
                    >
                      {columns.map((column) => (
                        <td
                          key={column}
                          className={`px-4 py-4 text-[#5e695f] ${
                            isPayments
                              ? paymentColumnMeta[column]?.cellClass ??
                                "whitespace-nowrap"
                              : "max-w-65"
                          }`}
                        >
                          {getCell(row, column)}
                        </td>
                      ))}

                      {hasActions && (
                        <td className="px-4 py-3">
                          <div className="flex min-w-45 flex-wrap gap-2">
                            {view === "users" && (
                              <>
                                <select
                                  aria-label={`Change role for ${text(row.email)}`}
                                  value={text(row.role)}
                                  disabled={workingId === id}
                                  onChange={(event) =>
                                    void runAction(
                                      row,
                                      `role:${event.target.value}`,
                                    )
                                  }
                                  className="h-9 cursor-pointer rounded-lg border border-[#dfe5dc] bg-white px-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <option value="buyer">Buyer</option>
                                  <option value="seller">Seller</option>
                                  <option value="admin">Admin</option>
                                </select>

                                <Button
                                  size="sm"
                                  variant={
                                    blocked ? "secondary" : "destructive"
                                  }
                                  disabled={workingId === id}
                                  onClick={() =>
                                    void runAction(
                                      row,
                                      blocked ? "unblock" : "block",
                                    )
                                  }
                                >
                                  {blocked ? "Unblock" : "Block"}
                                </Button>
                              </>
                            )}

                            {view === "sellers" && pending && (
                              <>
                                <Button
                                  size="sm"
                                  disabled={workingId === id}
                                  onClick={() =>
                                    void runAction(row, "approve")
                                  }
                                >
                                  Approve
                                </Button>

                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={workingId === id}
                                  onClick={() =>
                                    void runAction(row, "reject")
                                  }
                                >
                                  Reject
                                </Button>
                              </>
                            )}

                            {view === "products" &&
                              row.status !== "archived" && (
                                <>
                                  {row.status !== "approved" && (
                                    <Button
                                      size="sm"
                                      disabled={workingId === id}
                                      onClick={() =>
                                        void runAction(row, "approve")
                                      }
                                    >
                                      Approve
                                    </Button>
                                  )}

                                  {row.status !== "rejected" && (
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      disabled={workingId === id}
                                      onClick={() =>
                                        void runAction(row, "reject")
                                      }
                                    >
                                      Reject
                                    </Button>
                                  )}

                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={workingId === id}
                                    onClick={() =>
                                      void runAction(row, "archive")
                                    }
                                  >
                                    Archive
                                  </Button>

                                  {Number(row.totalSales ?? 0) === 0 && (
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      disabled={workingId === id}
                                      onClick={() =>
                                        void runAction(row, "delete")
                                      }
                                    >
                                      Delete
                                    </Button>
                                  )}
                                </>
                              )}

                            {view === "reviews" && (
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={workingId === id}
                                onClick={() =>
                                  void runAction(row, "remove")
                                }
                              >
                                Remove
                              </Button>
                            )}

                            {workingId === id && (
                              <span className="self-center text-xs text-[#879187]">
                                Saving…
                              </span>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}

                {!busy && rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={columns.length + (hasActions ? 1 : 0)}
                      className="px-5 py-12 text-center text-sm text-[#879187]"
                    >
                      No records found.
                    </td>
                  </tr>
                )}

                {busy && (
                  <tr>
                    <td
                      colSpan={columns.length + (hasActions ? 1 : 0)}
                      className="px-5 py-12 text-center text-sm text-[#879187]"
                    >
                      Loading records…
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0eb] px-4 py-3">
            <span className="text-xs text-[#879187]">
              Showing {rows.length} record(s). Actions are validated again
              by the Express API.
            </span>

            {view === "users" && totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1 || busy}
                  onClick={() => setPage((value) => value - 1)}
                >
                  Previous
                </Button>

                <span className="text-xs text-[#788278]">
                  Page {page} of {totalPages}
                </span>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages || busy}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}