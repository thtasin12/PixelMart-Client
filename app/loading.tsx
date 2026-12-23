export default function Loading() {
  return (
    <div className="pm-shell grid min-h-[55vh] place-items-center py-16" aria-live="polite" aria-busy="true">
      <div className="w-full max-w-sm space-y-4">
        <div className="h-3 w-28 animate-pulse rounded-full bg-[#e2e8dc]" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-[#e9eee5]" />
        <div className="h-4 w-4/5 animate-pulse rounded-full bg-[#edf1e9]" />
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-[#edf1e9]" />
        <p className="pt-2 text-center text-xs text-[#899388]">Loading PixelMart…</p>
      </div>
    </div>
  );
}
