import * as React from "react";
import { cn } from "@/lib/utils";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => <textarea ref={ref} className={cn("flex min-h-24 w-full rounded-xl border border-[#dfe5dc] bg-white px-3.5 py-3 text-sm outline-none placeholder:text-[#9aa29b] focus-visible:border-[#9abc6b] focus-visible:ring-2 focus-visible:ring-[#c7f36b]/30 disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />);
Textarea.displayName = "Textarea";
