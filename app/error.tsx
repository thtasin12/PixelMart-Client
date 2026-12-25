"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("PixelMart route error", error);
  }, [error]);

  return (
    <div className="pm-shell grid min-h-[65vh] place-items-center py-16 text-center">
      <div className="max-w-md">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#7b9068]">
          Something went off track
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tighter">
          That didn’t load as expected.
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#7c867d]">
          Your work is not lost. Try again, or return to the PixelMart home page.
        </p>

        <div className="mt-7 flex justify-center gap-3">
          <button
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#171a19] px-4 py-3 text-sm font-semibold text-white"
          >
            <RefreshCcw className="h-4 w-4" />
            Try again
          </button>

          <Link
            href="/"
            className="rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm font-semibold"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  )
}