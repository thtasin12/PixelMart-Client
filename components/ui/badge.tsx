import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold", { variants: { variant: { default: "border-transparent bg-[#eef4e6] text-[#526d3e]", secondary: "border-transparent bg-[#f1f3f0] text-[#59635b]", outline: "border-[#dfe5dc] text-[#59635b]", destructive: "border-transparent bg-red-50 text-red-700" } }, defaultVariants: { variant: "default" } });
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
export function Badge({ className, variant, ...props }: BadgeProps) { return <span className={cn(badgeVariants({ variant }), className)} {...props} />; }
