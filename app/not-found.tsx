import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div
      className="pm-shell grid min-h-[65vh] place-items-center py-16 text-center"
    >
      <div>
        <p
          className="text-xs font-bold uppercase tracking-[.2em] text-[#7b9068]"
        >
          404 · Page not found
        </p>
        <h1
          className="mt-4 text-5xl font-semibold tracking-[-.06em]"
        >
          This page wandered off.
        </h1>
        <p
          className="mt-4 text-sm text-[#7c867d]"
        >
          The link may be outdated, or the page may have moved.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#171a19] px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft
            className="h-4 w-4"
          />
          Back to home
        </Link>
      </div>
    </div>
  )
}
