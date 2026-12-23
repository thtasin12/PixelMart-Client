import { Suspense } from "react";
import { ProductCatalog } from "@/components/product-catalog";

export default function ExplorePage() {
    return <section
        className="pm-shell min-h-[65vh] py-14"
    >
        <p
            className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]"
        >
            The marketplace
        </p>
        <h1
            className="mt-3 text-4xl font-semibold tracking-tighter sm:text-5xl"
        >
            Explore digital products
        </h1>
        <p
            className="mt-4 max-w-xl text-sm leading-7 text-[#788278]"
        >
            Search, compare, and discover resources from independent creators.
        </p>
        <div
            className="mt-8"
        >
            <Suspense
                fallback={
                    <div
                        className="h-96 animate-pulse rounded-2xl bg-[#e9ede5]"
                    />
                }
            >
                <ProductCatalog />
            </Suspense>
        </div>
    </section>
}
