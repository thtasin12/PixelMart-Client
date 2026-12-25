import Link from "next/link";
import { MarketplaceHomeSections } from "@/components/marketplace-home-sections";
import { AIProductFinder } from "@/components/ai-product-finder";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Boxes, Code2, Command, Download, Layers3, Search, ShieldCheck, Sparkles, WandSparkles } from "lucide-react";

const categories = [
  { label: "UI kits", slug: "ui-kits", count: "Interface systems", icon: Layers3 },
  { label: "Templates", slug: "website-templates", count: "Websites & apps", icon: Boxes },
  { label: "Source code", slug: "source-code", count: "Developer assets", icon: Code2 },
  { label: "Graphics", slug: "graphics", count: "Visual resources", icon: WandSparkles },
];

export default function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-[#e7eae5] bg-[#f7f8f5]">
        <div className="pm-grid-bg pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px]" />
        <div className="pm-shell grid min-h-[650px] items-center gap-12 py-16 lg:grid-cols-[1.02fr_.98fr] lg:py-20">
          <div className="max-w-[650px]">
            <div className="hero-eyebrow mb-7 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold tracking-wide shadow-sm">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#91c83c]" />
              THE CREATOR-LED DIGITAL MARKETPLACE
            </div>
            <h1 className="pm-display max-w-[660px] text-[clamp(3.6rem,7vw,6.15rem)] font-semibold text-[#171a19]">
              Good ideas deserve <span className="relative inline-block">great tools.<span className="absolute -bottom-1 left-1 right-0 -z-10 h-4 -rotate-1 rounded-sm bg-[#c7f36b]" /></span>
            </h1>
            <p className="mt-7 max-w-[510px] text-base leading-8 text-[#68716a] sm:text-lg">Discover considered digital products made by independent creators. Less hunting, more making.</p>
            <form action="/explore" className="mt-9 flex max-w-[560px] items-center rounded-2xl border border-[#dfe5dc] bg-white p-2 shadow-[0_14px_42px_rgba(25,34,24,.08)] focus-within:border-[#a8ce69]">
              <Search className="ml-3 h-5 w-5 shrink-0 text-[#869087]" />
              <input name="q" aria-label="Search digital products" placeholder="Search UI kits, templates, code..." className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-[#171a19] outline-none placeholder:text-[#9aa29b]" />
              <button type="submit" className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[#171a19] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#303832]">Search <ArrowUpRight className="h-4 w-4" /></button>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#7a847b]">
              <span className="font-semibold uppercase tracking-[.12em]">Explore by</span>
              <Link href="/explore?category=ui-kits" className="hover:text-[#171a19]">UI kits</Link>
              <Link href="/explore?category=website-templates" className="hover:text-[#171a19]">Templates</Link>
              <Link href="/explore?category=source-code" className="hover:text-[#171a19]">Source code</Link>
              <Link href="/explore?category=graphics" className="hover:text-[#171a19]">Graphics</Link>
            </div>
            <div className="mt-12 flex items-center gap-4 border-t border-[#e2e7df] pt-6">
              <div className="flex -space-x-2">
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7f8f5] bg-[#e7c7b2] text-[10px] font-bold text-[#624b3c]">UI</span>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7f8f5] bg-[#d5def5] text-[10px] font-bold text-[#46557d]">DEV</span>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7f8f5] bg-[#d7e7b8] text-[10px] font-bold text-[#4e6530]">ART</span>
              </div>
              <p className="text-xs leading-5 text-[#7a847b]">Built for people who make things<br /><span className="font-semibold text-[#454e47]">A better starting point for every project.</span></p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[570px]">
            <div className="absolute -right-8 top-10 h-48 w-48 rounded-full bg-[#dff3b9] blur-3xl" />
            <div className="absolute -bottom-8 left-0 h-52 w-52 rounded-full bg-[#d9e4fb] blur-3xl" />
            <div className="pm-soft-shadow relative rotate-[1.5deg] rounded-[30px] border border-white/80 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[#edf0eb] pb-4">
                <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#171a19] text-[#c7f36b]"><Command className="h-4 w-4" /></span><span className="text-sm font-semibold tracking-tight">Creator workspace</span></div>
                <span className="rounded-full bg-[#f1f7e8] px-3 py-1 text-[10px] font-semibold text-[#668b34]">CURATED PICKS</span>
              </div>
              <div className="grid grid-cols-[1.12fr_.88fr] gap-3 pt-4">
                <div className="relative min-h-[245px] overflow-hidden rounded-2xl bg-[#202a38] p-4 text-white">
                  <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border-[22px] border-[#8ba8ff]/30" />
                  <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#101722] to-transparent" />
                  <span className="relative rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] uppercase tracking-[.18em]">Interface system</span>
                  <div className="absolute inset-x-4 bottom-4 z-10">
                    <div className="mb-3 flex gap-1.5"><span className="h-2 w-2 rounded-full bg-[#c7f36b]" /><span className="h-2 w-2 rounded-full bg-[#9eb6ff]" /><span className="h-2 w-2 rounded-full bg-[#f2b5d2]" /></div>
                    <p className="text-xl font-semibold tracking-tight">Build with clarity.</p><p className="mt-1 text-[10px] text-white/60">A visual system for ambitious products</p>
                  </div>
                </div>
                <div className="grid gap-3">
                  <div className="relative min-h-[116px] overflow-hidden rounded-2xl bg-[#e9eddf] p-4">
                    <div className="absolute -right-2 -top-4 h-24 w-24 rotate-12 rounded-[22px] border-[10px] border-[#a5bd82] bg-[#cfdfb5]" />
                    <span className="relative text-[9px] font-bold uppercase tracking-[.15em] text-[#5f7550]">Web template</span><div className="absolute bottom-4 left-4 right-4"><div className="h-2 w-16 rounded bg-[#607850]/35" /><div className="mt-2 h-2 w-24 rounded bg-[#607850]/20" /></div>
                  </div>
                  <div className="relative min-h-[116px] overflow-hidden rounded-2xl bg-[#f3e6e9] p-4">
                    <div className="absolute -right-3 -bottom-8 h-28 w-28 rounded-full border-[18px] border-[#d49aaa]/60" />
                    <span className="relative text-[9px] font-bold uppercase tracking-[.15em] text-[#986b79]">Digital graphics</span><div className="absolute bottom-4 left-4 flex gap-1"><span className="h-5 w-5 rounded-md bg-[#c57f98]" /><span className="h-5 w-5 rounded-md bg-[#e2b7a7]" /><span className="h-5 w-5 rounded-md bg-[#b5afda]" /></div>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#f5f7f2] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#535e54]"><BadgeCheck className="h-4 w-4 text-[#719a42]" /> Creator-first marketplace</div>
                <span className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#8a948b]">Made to make</span>
              </div>
            </div>
            <div className="pm-card-shadow absolute -left-7 top-[42%] hidden -rotate-6 items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#eef6df] text-[#75994a]"><Download className="h-4 w-4" /></span><span><span className="block text-xs font-semibold">Ready when you are</span><span className="block text-[10px] text-[#8b948c]">Instant digital access</span></span>
            </div>
          </div>
        </div>
      </section>

      <section className="pm-shell py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">A good place to begin</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Find your kind of resource.</h2></div>
          <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-[#52634d] hover:text-[#171a19]">Explore the marketplace <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(({ label, slug, count, icon: Icon }, index) => (
            <Link key={label} href={`/explore?category=${slug}`} className="group flex items-center gap-4 rounded-2xl border border-[#e5e9e2] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#cfdfb9] hover:shadow-lg">
              <span className={`grid h-12 w-12 place-items-center rounded-xl ${index % 2 ? "bg-[#f4edf1] text-[#9b7182]" : "bg-[#eff5e7] text-[#6e8d4b]"}`}><Icon className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold tracking-tight">{label}</span><span className="mt-1 block text-xs text-[#8a948b]">{count}</span></span><ArrowUpRight className="h-4 w-4 text-[#a2aca2] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#53634e]" />
            </Link>
          ))}
        </div>
      </section>

      <MarketplaceHomeSections />
      <AIProductFinder />

      <section className="border-y border-[#e6eae3] bg-white">
        <div className="pm-shell grid gap-12 py-20 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">Why PixelMart</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">More confidence.<br />Less busywork.</h2><p className="mt-5 max-w-sm text-sm leading-7 text-[#788178]">A thoughtful marketplace experience for people who build, design, teach, and create.</p></div>
          <div className="grid gap-7 sm:grid-cols-2">
            <div className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eff5e7] text-[#6e8d4b]"><ShieldCheck className="h-5 w-5" /></span><div><h3 className="font-semibold">Secure by design</h3><p className="mt-1 text-sm leading-6 text-[#818b82]">Protected checkout and access-controlled downloads.</p></div></div>
            <div className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f2edf5] text-[#8c6d9f]"><Sparkles className="h-5 w-5" /></span><div><h3 className="font-semibold">Discover with intent</h3><p className="mt-1 text-sm leading-6 text-[#818b82]">Search and recommendations that help you find the right fit.</p></div></div>
            <div className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f8f0e8] text-[#a17b53]"><Download className="h-5 w-5" /></span><div><h3 className="font-semibold">Instant access</h3><p className="mt-1 text-sm leading-6 text-[#818b82]">Get your purchased files without waiting on a creator.</p></div></div>
            <div className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eaf1f5] text-[#5f8094]"><BadgeCheck className="h-5 w-5" /></span><div><h3 className="font-semibold">Creator-friendly</h3><p className="mt-1 text-sm leading-6 text-[#818b82]">Clear product information and transparent seller tools.</p></div></div>
          </div>
        </div>
      </section>


      <section className="pm-shell py-20">
        <div className="creator-cta-panel relative overflow-hidden rounded-[28px] px-7 py-12 sm:px-12 sm:py-14">

          {/* Decorative circle */}
          <div className="creator-cta-orb absolute -right-12 -top-20 h-72 w-72 rounded-full border-[42px]" />

          <div className="relative max-w-2xl">

            <p className="creator-cta-label text-xs font-bold uppercase tracking-[.2em]">
              For independent creators
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-[-.05em] sm:text-5xl">
              Make something useful.
              <br />
              Let the right people find it.
            </h2>

            <p className="creator-cta-description mt-5 max-w-lg text-sm leading-7">
              Bring your digital products to a marketplace built around quality,
              clarity, and independent work.
            </p>

            <Link
              href="/become-a-seller"
              className="creator-cta-button mt-8 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
            >
              Become a seller
              <ArrowUpRight className="h-4 w-4" />
            </Link>

          </div>
        </div>
      </section>

    </>
  );
}
