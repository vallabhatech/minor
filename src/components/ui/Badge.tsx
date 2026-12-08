import React from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "crimson" | "emerald" | "amber" | "slate";

const toneMap: Record<BadgeTone, string> = {
  neutral: "bg-gray-100 text-gray-700 border-gray-200",
  crimson: "bg-[#fdf2f4] text-[#9e1b32] border-[#f3c6ce]",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  tone = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        toneMap[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
