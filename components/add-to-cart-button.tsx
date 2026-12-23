"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

export function AddToCartButton({ productId }: { productId: string }) {
  const { add, items } = useCart()
  const [added, setAdded] = useState(false)
  const exists = items.includes(productId)
  return <Button 
  type="button" 
  variant="outline" className="w-full" 
  onClick={() => { add(productId); setAdded(true); }}>
    {added || exists ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
    {added || exists ? "Added to cart" : "Add to cart"}
  </Button>
}
