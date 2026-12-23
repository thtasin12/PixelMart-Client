import * as React from "react";
import { cn } from "@/lib/utils";
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => (
  <input type={type} ref={ref} className={cn("flex h-11 w-full rounded-xl border border-[#dfe5dc] bg-white px-3.5 py-2 text-sm text-[#171a19] shadow-sm outline-none placeholder:text-[#9aa29b] focus-visible:border-[#9abc6b] focus-visible:ring-2 focus-visible:ring-[#c7f36b]/30 disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />
));
Input.displayName = "Input";
