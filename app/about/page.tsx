import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Download,
  Eye,
  FileArchive,
  Layers3,
  LayoutTemplate,
  MessageSquareText,
  Palette,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Upload,
} from "lucide-react";
import { SellerNavLink } from "@/components/seller-nav-link";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how PixelMart connects independent creators and buyers through a curated, review-backed digital product marketplace.",
};

const marketplaceFlow = [
  {
    step: "01",
    label: "Creators apply",
    detail:
      "Independent makers submit a store profile for Admin review before listing products.",
    icon: Store,
    tint: "bg-[#eff5e7] text-[#52684a]",
  },
  {
    step: "02",
    label: "Listings are reviewed",
    detail:
      "Products pass through moderation so descriptions, files, and pricing are clear before going live.",
    icon: ClipboardCheck,
    tint: "bg-[#f2edf5] text-[#8c6d9f]",
  },
  {
    step: "03",
    label: "Buyers download directly",
    detail:
      "Completed orders unlock digital files inside the Buyer Dashboard alongside review tools.",
    icon: Download,
    tint: "bg-[#eaf1f5] text-[#5f8094]",
  },
];

const discoveryCategories = [
  {
    title: "UI Kits & Design Systems",
    slug: "ui-kits",
    description:
      "Reusable components, layouts, and interface foundations designed to help teams move from wireframes to polished screens without starting from zero.",
    span: "lg:col-span-7",
    icon: Layers3,
    accent: "bg-[#eff5e7] text-[#52684a]",
    preview: "ui",
  },
  {
    title: "Website Templates",
    slug: "website-templates",
    description:
      "Structured page templates and multi-section layouts ready to adapt for portfolios, product launches, and client work.",
    span: "lg:col-span-5",
    icon: LayoutTemplate,
    accent: "bg-[#f8f0e8] text-[#a17b53]",
    preview: "template",
  },
  {
    title: "Source Code",
    slug: "source-code",
    description:
      "Starter projects, utilities, and developer building blocks with clear file metadata before you add them to your cart.",
    span: "lg:col-span-5",
    icon: Code2,
    accent: "bg-[#eaf1f5] text-[#5f8094]",
    preview: "code",
  },
  {
    title: "Graphics & Visual Assets",
    slug: "graphics",
    description:
      "Illustrations, visual packs, and creative assets crafted to give decks, storefronts, and digital products a sharper look.",
    span: "lg:col-span-7",
    icon: Palette,
    accent: "bg-[#f4edf1] text-[#9b7182]",
    preview: "graphics",
  },
] as const;

const principles = [
  {
    number: "01",
    title: "Quality before volume",
    description:
      "Every new product enters the catalog in a pending state and waits for Admin moderation before appearing on the storefront. Incomplete or unapproved work stays out of search results.",
    tag: "Moderation",
  },
  {
    number: "02",
    title: "Clarity on every listing",
    description:
      "Product pages surface descriptions, preview imagery, category, file type, file size, pricing, and ratings from buyers who have engaged with the catalog.",
    tag: "Transparency",
  },
  {
    number: "03",
    title: "Straightforward creator economics",
    description:
      "Order totals, discounts, platform commission (10%), and creator net earnings are calculated consistently on the server so sellers see clear numbers for every completed sale.",
    tag: "Fairness",
  },
  {
    number: "04",
    title: "Accountable review decisions",
    description:
      "Seller applications, rejected product listings, and moderated reviews carry explicit statuses and written reasons—giving creators actionable feedback instead of silent changes.",
    tag: "Governance",
  },
];

function CategoryPreview({ type }: { type: "ui" | "template" | "code" | "graphics" }) {
  if (type === "ui") {
    return (
      <div
        aria-hidden="true"
        className="mt-8 grid grid-cols-3 gap-2.5 rounded-2xl border border-[#e5eae1] bg-[#f7f8f5] p-3.5"
      >
        <div className="col-span-2 grid gap-2 rounded-xl border border-[#e4e9e1] bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="h-2.5 w-16 rounded-full bg-[#171a19]" />
            <span className="h-5 w-12 rounded-full bg-[#c7f36b]" />
          </div>
          <div className="h-2 w-full rounded bg-[#edf1e9]" />
          <div className="h-2 w-4/5 rounded bg-[#edf1e9]" />
          <div className="mt-1 flex gap-1.5">
            <span className="h-7 flex-1 rounded-lg bg-[#f1f4ee]" />
            <span className="h-7 w-16 rounded-lg bg-[#171a19]" />
          </div>
        </div>
        <div className="grid gap-2">
          <div className="rounded-xl border border-[#e4e9e1] bg-white p-2.5">
            <span className="block h-2 w-8 rounded bg-[#91c83c]" />
            <span className="mt-2 block h-2 w-full rounded bg-[#edf1e9]" />
          </div>
          <div className="rounded-xl border border-[#e4e9e1] bg-[#eef4e6] p-2.5">
            <span className="block h-2 w-10 rounded bg-[#52684a]/60" />
            <span className="mt-2 block h-5 w-5 rounded-md bg-[#c7f36b]" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "template") {
    return (
      <div
        aria-hidden="true"
        className="mt-8 rounded-2xl border border-[#e5eae1] bg-[#f8f0e8]/60 p-3.5"
      >
        <div className="rounded-xl border border-[#e5eae1] bg-white p-3">
          <div className="flex items-center gap-1.5 pb-2.5">
            <span className="h-2 w-2 rounded-full bg-[#e2b7a7]" />
            <span className="h-2 w-2 rounded-full bg-[#e7c7b2]" />
            <span className="h-2 w-2 rounded-full bg-[#c7f36b]" />
          </div>
          <div className="grid grid-cols-[1.2fr_.8fr] gap-2">
            <div className="h-14 rounded-lg bg-[#f5f7f2]" />
            <div className="grid gap-2">
              <div className="h-6 rounded-lg bg-[#e9eddf]" />
              <div className="h-6 rounded-lg bg-[#f8f0e8]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "code") {
    return (
      <div
        aria-hidden="true"
        className="mt-8 rounded-2xl border border-[#e5eae1] bg-[#171a19] p-4 font-mono text-[11px] leading-6 text-[#d6ded4]"
      >
        <p className="text-[#c7f36b]">{"export const kit = {"}</p>
        <p className="pl-4">
          <span className="text-white/60">type:</span>{" "}
          <span className="text-[#d7e7b8]">&quot;starter&quot;</span>,
        </p>
        <p className="pl-4">
          <span className="text-white/60">ready:</span>{" "}
          <span className="text-[#c7f36b]">true</span>,
        </p>
        <p className="text-[#c7f36b]">{"}"}</p>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-8 grid grid-cols-4 gap-2.5 rounded-2xl border border-[#e5eae1] bg-[#f4edf1]/60 p-3.5"
    >
      <div className="relative h-20 overflow-hidden rounded-xl bg-[#c7f36b]">
        <div className="absolute -bottom-5 -right-5 h-14 w-14 rounded-full bg-[#171a19]/15" />
      </div>
      <div className="relative h-20 overflow-hidden rounded-xl bg-[#d5def5]">
        <div className="absolute left-3 top-3 h-7 w-7 rotate-12 rounded-lg bg-[#46557d]/25" />
      </div>
      <div className="relative h-20 overflow-hidden rounded-xl bg-[#f2b5d2]">
        <div className="absolute inset-x-3 bottom-3 h-6 rounded-full bg-[#986b79]/25" />
      </div>
      <div className="relative h-20 overflow-hidden rounded-xl bg-[#171a19]">
        <div className="absolute right-3 top-3 h-6 w-6 rounded-full border-2 border-[#c7f36b]" />
        <div className="absolute bottom-3 left-3 h-2 w-8 rounded bg-white/40" />
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="overflow-x-clip">
      {/* 1. Hero */}
      <section className="relative isolate overflow-hidden border-b border-[#e7eae5] bg-[#f7f8f5]">
        <div className="pm-grid-bg pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px]" />

        <div className="pm-shell grid items-center gap-12 py-16 lg:grid-cols-[1.08fr_.92fr] lg:py-24">
          <div className="max-w-2xl">
            <div className="hero-eyebrow mb-7 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-[.16em] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#91c83c]" />
              About PixelMart
            </div>

            <h1 className="pm-display text-[clamp(2.85rem,5.8vw,4.95rem)] font-semibold text-[#171a19]">
              A quieter place for{" "}
              <span className="relative inline-block">
                digital craft.
                <span className="absolute -bottom-1 left-0 right-0 -z-10 h-3.5 -rotate-[0.6deg] rounded-sm bg-[#c7f36b]" />
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#59635b] sm:text-lg">
              PixelMart is a multi-vendor digital product marketplace designed
              around thoughtful discovery, reviewed creator stores, and
              straightforward access to the tools you buy.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-[#171a19] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#303832]"
              >
                Explore marketplace
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <SellerNavLink
                className="inline-flex items-center gap-2 rounded-xl border border-[#dfe5dc] bg-white px-5 py-3 text-sm font-semibold text-[#171a19] transition hover:border-[#a8ce69] hover:bg-[#eef4e6]"
                suffix=" ↗"
              />
            </div>
          </div>

          {/* Editorial workflow card */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#dff3b9]/80 blur-3xl" />
            <div className="pm-soft-shadow relative rounded-[28px] border border-[#e4e9e1] bg-white p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#edf0eb] pb-4">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
                  How PixelMart operates
                </p>
                <span className="rounded-full bg-[#eef4e6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#4f6840]">
                  Multi-vendor
                </span>
              </div>

              <div className="mt-5 grid gap-4">
                {marketplaceFlow.map(({ step, label, detail, icon: Icon, tint }) => (
                  <div
                    key={step}
                    className="flex items-start gap-4 rounded-2xl border border-[#edf0eb] bg-[#f7f8f5] p-4"
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tint}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold text-[#171a19]">
                          {label}
                        </h2>
                        <span className="font-mono text-xs text-[#8a948b]">
                          {step}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[#68716a]">
                        {detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Story */}
      <section className="border-b border-[#e6eae3] bg-white">
        <div className="pm-shell grid gap-12 py-20 lg:grid-cols-[.85fr_1.15fr] lg:items-start lg:py-24">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
              Our story
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#171a19] sm:text-4xl">
              Why PixelMart exists.
            </h2>

            <blockquote className="mt-7 border-l-2 border-[#a8db3e] pl-5 text-base font-medium leading-7 text-[#39433a]">
              Useful digital work should be easy to evaluate, clear to purchase,
              and respectful of the independent creators who made it.
            </blockquote>
          </div>

          <div className="grid gap-6 text-[15px] leading-8 text-[#59635b]">
            <p>
              Finding a dependable UI kit, website template, code starter, or
              visual asset often means sorting through cluttered feeds, vague
              product pages, and guesswork about what is actually included. For
              independent creators, publishing work well can feel just as hard
              when storefronts offer little clarity around approvals, pricing,
              or feedback.
            </p>

            <p>
              PixelMart was designed to bring calm structure to both sides of
              that exchange. Buyers get a focused catalog with category filters,
              previews, ratings, and an AI Product Finder to narrow down the
              right fit. Creators get a dedicated application and publishing
              workflow where stores are approved by an Admin before listings go
              live.
            </p>

            <p>
              Every part of the platform—from pending product moderation and
              server-calculated order totals to purchase history and download
              access inside the Buyer Dashboard—aims to make sharing and buying
              digital products feel predictable and transparent.
            </p>

            <div className="mt-4 grid gap-4 border-t border-[#e7ebe4] pt-7 sm:grid-cols-3">
              <div>
                <p className="text-sm font-semibold text-[#171a19]">
                  Curated catalog
                </p>
                <p className="mt-1 text-xs leading-5 text-[#788278]">
                  Listings are reviewed before publication.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#171a19]">
                  Three clear roles
                </p>
                <p className="mt-1 text-xs leading-5 text-[#788278]">
                  Dedicated workspaces for Buyers, Sellers, and Admins.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#171a19]">
                  Direct digital delivery
                </p>
                <p className="mt-1 text-xs leading-5 text-[#788278]">
                  Paid orders appear in your purchase library.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. What You Can Discover */}
      <section className="pm-shell py-20 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
              What you can discover
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#171a19] sm:text-4xl">
              Practical resources for people who design and build.
            </h2>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#52684a] transition hover:text-[#171a19]"
          >
            Browse all products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {discoveryCategories.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                href={`/explore?category=${item.slug}`}
                className={`group flex flex-col justify-between rounded-[24px] border border-[#e4e9e1] bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#a8ce69] hover:shadow-[0_16px_42px_rgba(27,34,27,0.08)] sm:p-7 ${item.span}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-xl ${item.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-[#9aa29b] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#171a19]" />
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#171a19]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-lg text-sm leading-6 text-[#68716a]">
                    {item.description}
                  </p>
                </div>

                <CategoryPreview type={item.preview} />
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Creators, Buyers & Review Process */}
      <section className="border-y border-[#e6eae3] bg-[#f1f4ee]">
        <div className="pm-shell py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
              Built for every role
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#171a19] sm:text-4xl">
              Clear workflows for buyers, creators, and marketplace review.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {/* For Creators */}
            <article className="flex flex-col justify-between rounded-[24px] border border-[#e4e9e1] bg-white p-7 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#eef4e6] px-3 py-1 text-xs font-bold uppercase tracking-[.12em] text-[#4f6840]">
                    <Store className="h-3.5 w-3.5" />
                    For Creators
                  </span>
                  <span className="font-mono text-xs text-[#8a948b]">
                    90 / 10 split
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-semibold tracking-tight text-[#171a19]">
                  Apply once, then manage your catalog in one workspace.
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#68716a]">
                  Accounts begin as Buyers. Interested creators submit a store
                  name, description, and optional portfolio links. After Admin
                  approval, the Seller Dashboard unlocks product uploads,
                  listing status tracking, sales records, earnings breakdowns,
                  and customer reviews.
                </p>

                <div className="mt-6 grid gap-2.5">
                  {[
                    { icon: Upload, text: "Upload digital files with preview images and metadata" },
                    { icon: Eye, text: "Track pending, approved, rejected, or archived listings" },
                    { icon: CheckCircle2, text: "Clear gross, 10% platform commission, and net sales breakdown" },
                  ].map(({ icon: Icon, text }) => (
                    <div
                      key={text}
                      className="flex items-center gap-3 rounded-xl bg-[#f7f8f5] px-3.5 py-2.5 text-xs font-medium text-[#454e47]"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#6e8d4b]" />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 border-t border-[#edf0eb] pt-5 empty:hidden">
                <SellerNavLink
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#52684a] transition hover:text-[#171a19]"
                  suffix=" ↗"
                />
              </div>
            </article>

            {/* For Buyers */}
            <article className="flex flex-col justify-between rounded-[24px] border border-[#e4e9e1] bg-white p-7 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#eaf1f5] px-3 py-1 text-xs font-bold uppercase tracking-[.12em] text-[#5f8094]">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    For Buyers
                  </span>
                  <span className="font-mono text-xs text-[#8a948b]">
                    Buyer workspace
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-semibold tracking-tight text-[#171a19]">
                  Discover with intent and keep every purchase organized.
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#68716a]">
                  Browse the marketplace by category, search keywords, or use
                  the AI Product Finder to describe what you are building. When
                  you check out through Stripe, the server calculates and
                  validates order totals before unlocking your files in your
                  Buyer Dashboard.
                </p>

                <div className="mt-6 grid gap-2.5">
                  {[
                    { icon: Search, text: "Filter listings by category and keyword search" },
                    { icon: Sparkles, text: "Explore suggestions with the AI Product Finder" },
                    { icon: FileArchive, text: "Access paid downloads and leave reviews from your dashboard" },
                  ].map(({ icon: Icon, text }) => (
                    <div
                      key={text}
                      className="flex items-center gap-3 rounded-xl bg-[#f7f8f5] px-3.5 py-2.5 text-xs font-medium text-[#454e47]"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#5f8094]" />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-[#edf0eb]">
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#52684a] transition hover:text-[#171a19]"
                >
                  Explore products
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </div>

          {/* Admin Review Strip */}
          <div className="mt-5 rounded-[24px] border border-[#e4e9e1] bg-white p-7 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#f2edf5] px-3 py-1 text-xs font-bold uppercase tracking-[.12em] text-[#8c6d9f]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Approval &amp; Review
                </span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#171a19] sm:text-2xl">
                  Human oversight behind stores, listings, and reviews.
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#edf0eb] bg-[#f7f8f5] p-4">
                  <Store className="h-4 w-4 text-[#52684a]" />
                  <p className="mt-3 text-xs font-semibold text-[#171a19]">
                    Seller applications
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#68716a]">
                    Reviewed before Seller permissions are activated.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#edf0eb] bg-[#f7f8f5] p-4">
                  <ClipboardCheck className="h-4 w-4 text-[#8c6d9f]" />
                  <p className="mt-3 text-xs font-semibold text-[#171a19]">
                    Product moderation
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#68716a]">
                    Approved, archived, or rejected with a written reason.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#edf0eb] bg-[#f7f8f5] p-4">
                  <MessageSquareText className="h-4 w-4 text-[#5f8094]" />
                  <p className="mt-3 text-xs font-semibold text-[#171a19]">
                    Review moderation
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#68716a]">
                    Removals require a documented reason and audit event.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Marketplace Principles */}
      <section className="pm-shell py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
            Marketplace principles
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#171a19] sm:text-4xl">
            How we keep the catalog useful.
          </h2>
        </div>

        <div className="mt-10 border-t border-[#e1e7df]">
          {principles.map((item) => (
            <div
              key={item.number}
              className="grid gap-4 border-b border-[#e1e7df] py-7 md:grid-cols-[80px_1fr_1.4fr_auto] md:items-baseline md:gap-8"
            >
              <span className="font-mono text-sm font-semibold text-[#84917f]">
                {item.number}
              </span>
              <h3 className="text-lg font-semibold tracking-tight text-[#171a19]">
                {item.title}
              </h3>
              <p className="text-sm leading-7 text-[#59635b]">
                {item.description}
              </p>
              <span className="w-fit rounded-full border border-[#e1e7df] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[.1em] text-[#52684a]">
                {item.tag}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Final CTA */}
      <section className="pm-shell pb-20 lg:pb-24">
        <div className="creator-cta-panel relative overflow-hidden rounded-[28px] px-7 py-12 sm:px-12 sm:py-16">
          <div className="creator-cta-orb absolute -right-12 -top-20 h-72 w-72 rounded-full border-[42px]" />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="creator-cta-label text-xs font-bold uppercase tracking-[.2em]">
                Ready to begin
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-.05em] sm:text-5xl">
                Find your next resource—or share what you built.
              </h2>
              <p className="creator-cta-description mt-5 max-w-lg text-sm leading-7">
                Browse the catalog for tools that fit your workflow, or reach
                out if you have a question about buying or selling on PixelMart.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/explore"
                className="creator-cta-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
              >
                Explore products
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
