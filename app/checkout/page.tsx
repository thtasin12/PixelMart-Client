import { CheckoutForm } from "@/components/checkout-form";

type PageProps = {
  searchParams: Promise<{
    productId?: string
    productIds?: string
  }>
}
export default async function CheckoutPage({ searchParams }: PageProps) {
  const params = await searchParams
  const productIds = params.productIds ?? params.productId ?? ""
  return <CheckoutForm 
  initialProductIds={productIds} 
  />
}
