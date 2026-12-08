import React from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  detail: string;
  icon: React.ReactNode;
  accent?: boolean;
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  accent = false,
}: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-gray-900 tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
            accent
              ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
              : "border-gray-200 bg-gray-50 text-gray-600",
          )}
        >
          {icon}
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-500">{detail}</p>
    </Card>
  );
}
