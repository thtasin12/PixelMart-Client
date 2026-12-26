"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  LayoutDashboard,
  MessageSquareQuote,
  Package,
  PackagePlus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const nav: Record<string, NavItem[]> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "My purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "My reviews", href: "/dashboard/buyer/reviews", icon: Star },
    { label: "My Profile", href: "/dashboard/buyer/profile", icon: UserRound }
  ],

  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "Add product", href: "/dashboard/seller/products/add", icon: PackagePlus },
    { label: "My products", href: "/dashboard/seller/products", icon: Package },
    { label: "Sales", href: "/dashboard/seller/sales", icon: ShoppingCart },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
    { label: "My Profile", href: "/dashboard/seller/profile", icon: UserRound }
  ],

  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Seller applications", href: "/dashboard/admin/sellers", icon: Store },
    { label: "Products", href: "/dashboard/admin/products", icon: Package },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: MessageSquareQuote },
    { label: "My Profile", href: "/dashboard/admin/profile", icon: UserRound },
    { label: "Account Security", href: "/dashboard/admin/security", icon: ShieldCheck }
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

          <nav className="grid gap-1" aria-label={`${role} dashboard navigation`}>
            {(nav[role] ?? nav.buyer).map((item) => {
              const Icon = item.icon;
              const isActive = path === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#eef4e6] text-[#4f6840]"
                      : "text-[#69746a] hover:bg-[#f5f7f2]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}