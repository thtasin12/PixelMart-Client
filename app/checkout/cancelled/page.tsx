import { Suspense } from "react";
import { PaymentResult } from "@/components/payment-result";

type PageProps = {
  searchParams: Promise<{
    orderId?: string
  }>
}
export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense
      fallback={
        <section
          className="pm-shell min-h-[65vh] py-14"
        >
          <div
            className="h-72 animate-pulse rounded-2xl bg-[#e9ede5]"
          />
        </section>
      }>
      <PaymentResult
        orderId={
          params.orderId ?? ""
        }
        requested="cancelled"
      />
    </Suspense>
  )
}
