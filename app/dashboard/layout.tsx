"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

const nav: Record<string, { label: string; href: string }[]> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer" },
    { label: "My purchases", href: "/dashboard/buyer/purchases" },
    { label: "My reviews", href: "/dashboard/buyer/reviews" },
    { label: "Profile", href: "/dashboard/buyer/profile" }
  ],

  seller: [
    { label: "Overview", href: "/dashboard/seller" },
    { label: "Add product", href: "/dashboard/seller/products/add" },
    { label: "My products", href: "/dashboard/seller/products" },
    { label: "Sales", href: "/dashboard/seller/sales" },
    { label: "Earnings", href: "/dashboard/seller/earnings" },
    { label: "Reviews", href: "/dashboard/seller/reviews" },
    { label: "Profile", href: "/dashboard/seller/profile" }
  ],

  admin: [
    { label: "Overview", href: "/dashboard/admin" },
    { label: "Users", href: "/dashboard/admin/users" },
    { label: "Seller applications", href: "/dashboard/admin/sellers" },
    { label: "Products", href: "/dashboard/admin/products" },
    { label: "Orders", href: "/dashboard/admin/orders" },
    { label: "Payments", href: "/dashboard/admin/payments" },
    { label: "Reviews", href: "/dashboard/admin/reviews" }
  ]
}

export default function DashboardLayout({
  children
}: {
  children: ReactNode
}) {
  const { user } = useAuth()
  const role = (user?.role ?? "buyer") as "buyer" | "seller" | "admin"
  const path = usePathname()

  return (
    <div className="min-h-[75vh] bg-[#f7f8f5]">
      <div className="pm-shell grid grid-cols-1 gap-6 py-8 lg:grid-cols-[230px_1fr]">
        <aside className="h-fit rounded-2xl border border-[#e4e9e1] bg-white p-4">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-[.16em] text-[#8a948b]">
            {role} workspace
          </p>

          <div className="grid gap-1">
            {(nav[role] ?? nav.buyer).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
                  path === item.href
                    ? "bg-[#eef4e6] text-[#4f6840]"
                    : "text-[#69746a] hover:bg-[#f5f7f2]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}