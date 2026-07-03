import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = cva("inline-flex items-center justify-center rounded-xl text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:pointer-events-none disabled:opacity-50", {
  variants: { variant: { default: "bg-emerald-600 text-white hover:bg-emerald-700", outline: "border border-slate-300 bg-white hover:bg-slate-50", ghost: "hover:bg-slate-100", danger: "bg-red-600 text-white hover:bg-red-700" }, size: { default: "h-11 px-5", sm: "h-9 px-3", lg: "h-13 px-7 text-base" } },
  defaultVariants: { variant: "default", size: "default" }
});
export function Button({ className, variant, size, asChild, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof variants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(variants({ variant, size }), className)} {...props} />;
}
