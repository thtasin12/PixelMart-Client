"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
export function CartNavLink() {
  const { count } = useCart()

  return <Link
    href="/cart"
    className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-[#e2e8de] bg-white px-3 text-[13px] font-semibold text-[#59635b] hover:text-[#171a19]"
    aria-label={`Shopping cart, ${count} items`}
  >
    <ShoppingBag
      className="h-4 w-4"
    />
    Cart {count > 0 && <span
      className="grid min-w-5 place-items-center rounded-full bg-[#c7f36b] px-1.5 py-0.5 text-[10px] font-bold text-[#202923]"
    >
      {count}
    </span>
    }
  </Link>
}
