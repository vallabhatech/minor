"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileUp, Menu, Search } from "lucide-react";
import { NAV_ITEMS } from "@/components/layout/Sidebar";
import { Badge } from "@/components/ui/Badge";

interface TopBarProps {
  mobileOpen: boolean;
  onOpenMobile: () => void;
}

export function TopBar({ mobileOpen, onOpenMobile }: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    ) ?? NAV_ITEMS[0];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/library?q=${encodeURIComponent(trimmed)}` : "/library");
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white/95 px-4 backdrop-blur-xs sm:gap-3 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-sidebar"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-medium text-gray-400 sm:inline">
            ResearchIQ
          </span>
          <span className="hidden text-gray-300 sm:inline" aria-hidden="true">
            /
          </span>
          <span className="truncate font-semibold text-gray-900">
            {currentNav.label}
          </span>
          <Badge tone="neutral" className="hidden md:inline-flex">
            Demo Workspace
          </Badge>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <form onSubmit={handleQuickSearch} className="hidden md:block">
          <label htmlFor="global-paper-search" className="sr-only">
            Search papers across library
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
            />
            <input
              id="global-paper-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search demo papers, DOI..."
              className="h-8 w-48 rounded-lg border border-gray-200 bg-gray-50/70 pl-8 pr-3 text-xs text-gray-900 placeholder:text-gray-400 transition-all focus:w-64 focus:border-[#9e1b32] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9e1b32]/15"
            />
          </div>
        </form>

        <Link
          href="/upload"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9e1b32] px-3 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-[#811428] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32] focus-visible:ring-offset-2"
        >
          <FileUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Upload PDF</span>
        </Link>
      </div>
    </header>
  );
}
