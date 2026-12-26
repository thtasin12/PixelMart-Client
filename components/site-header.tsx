
import Link from "next/link"
import { Command, Menu } from "lucide-react"
import { AuthNav } from "@/components/auth-nav"
import { CartNavLink } from "@/components/cart-nav-link"
import { SellerNavLink } from "@/components/seller-nav-link"
import { ThemeToggle } from "@/components/theme-toggle"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/90 bg-background/90 backdrop-blur-xl">
      <div className="pm-shell flex h-19 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="PixelMart home"
        >
          <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-[#171a19] text-[#c7f36b]">
            <Command className="h-5 w-5" />
          </span>

          <span className="text-[19px] font-bold tracking-[-.06em]">
            pixel
            <span className="font-medium">mart</span>
            <span className="ml-0.5 text-[#88b84b]">.</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-8 md:flex"
          aria-label="Main navigation"
        >
          <Link
            href="/explore"
            className="text-[13px] font-medium text-muted-foreground transition hover:text-foreground"
          >
            Explore products
          </Link>
          <SellerNavLink className="text-[13px] font-medium text-muted-foreground transition hover:text-foreground" />
          <Link
            href="/about"
            className="text-[13px] font-medium text-muted-foreground transition hover:text-foreground"
          >
            About
          </Link>
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle />
          <CartNavLink />
          <AuthNav />
        </div>

        <details className="relative sm:hidden">
          <summary
            className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-xl border border-border bg-card"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </summary>

          <div className="absolute right-0 top-12 z-50 grid w-60 gap-1 rounded-2xl border border-border bg-card p-3 shadow-xl">
            <Link
              href="/explore"
              className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"
            >
              Explore products
            </Link>
            <SellerNavLink className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted" />
            <Link
              href="/about"
              className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"
            >
              About
            </Link>

            <div className="my-2 border-t border-border" />

            <div className="flex items-center gap-2 px-2 py-1">
              <ThemeToggle />
              <span className="text-xs text-muted-foreground">
                Appearance
              </span>
            </div>

            <CartNavLink />
            <AuthNav mobile />
          </div>
        </details>
      </div>
    </header>
  )
}
