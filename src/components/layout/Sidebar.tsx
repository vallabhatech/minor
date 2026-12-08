"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Columns2,
  FileText,
  FileUp,
  LayoutDashboard,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useResearch } from "@/context/research-context";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "core" | "synthesis" | "system";
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, group: "core" },
  { href: "/library", label: "Paper Library", icon: BookOpen, group: "core" },
  { href: "/upload", label: "PDF Upload", icon: FileUp, group: "core" },
  { href: "/workspace", label: "Paper Workspace", icon: FileText, group: "core" },
  { href: "/assistant", label: "AI Assistant", icon: Sparkles, group: "synthesis" },
  { href: "/compare", label: "Paper Comparison", icon: Columns2, group: "synthesis" },
  { href: "/explorer", label: "Knowledge Explorer", icon: Network, group: "synthesis" },
  { href: "/review", label: "Literature Review", icon: BookOpen, group: "synthesis" },
  { href: "/settings", label: "Settings", icon: Settings, group: "system" },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function ResearchIQLogo({ compact }: { compact: boolean }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-2xs">
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="2.5"
            width="14"
            height="15"
            rx="2"
            stroke="#111827"
            strokeWidth="1.5"
          />
          <path d="M6.5 7H13.5" stroke="#111827" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M6.5 10H11.5" stroke="#6B7280" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M6.5 13H10" stroke="#6B7280" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M13 2.5V8.5L14.5 7.3L16 8.5V2.5" fill="#9E1B32" />
        </svg>
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-gray-900">
            Research<span className="text-[#9e1b32]">IQ</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-wide text-gray-500">
            Scholarly Workbench
          </span>
        </span>
      ) : null}
    </Link>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { papers, settings } = useResearch();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const groups: Array<{ key: NavItem["group"]; heading: string }> = [
    { key: "core", heading: "Workspace" },
    { key: "synthesis", heading: "Analysis & Synthesis" },
    { key: "system", heading: "Preferences" },
  ];

  const renderNavContent = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col bg-white">
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-gray-200 px-3.5",
          isCompact ? "justify-center" : "justify-between",
        )}
      >
        <ResearchIQLogo compact={isCompact} />
        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : !isCompact ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="hidden rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 lg:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {isCompact && !isMobileDrawer ? (
        <div className="flex justify-center border-b border-gray-100 py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <nav
        aria-label="Primary navigation"
        className="thin-scrollbar flex-1 overflow-y-auto px-2.5 py-3 space-y-4"
      >
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group.key);
          return (
            <div key={group.key}>
              {!isCompact ? (
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  {group.heading}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={isMobileDrawer ? onCloseMobile : undefined}
                        aria-current={active ? "page" : undefined}
                        title={isCompact ? item.label : undefined}
                        className={cn(
                          "group relative flex items-center rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                          isCompact ? "justify-center px-0" : "gap-2.5",
                          active
                            ? "bg-[#fdf2f4] text-[#9e1b32]"
                            : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900",
                        )}
                      >
                        {active && !isCompact ? (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#9e1b32]"
                          />
                        ) : null}
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            active
                              ? "text-[#9e1b32]"
                              : "text-gray-400 group-hover:text-gray-700",
                          )}
                        />
                        {!isCompact ? (
                          <span className="truncate">{item.label}</span>
                        ) : (
                          <span className="sr-only">{item.label}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-gray-200 p-3">
        {!isCompact ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50/80 p-2.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-gray-700">
              <span>Sample Corpus</span>
              <span className="tabular-nums text-[#9e1b32]">
                {papers.length} papers
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2 border-t border-gray-200/80 pt-2">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#9e1b32] text-[11px] font-semibold text-white"
              >
                {settings.researcherName
                  .split(" ")
                  .filter(Boolean)
                  .slice(-2)
                  .map((part) => part[0])
                  .join("")}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-gray-900">
                  {settings.researcherName}
                </p>
                <p className="truncate text-[11px] text-gray-500">
                  {settings.institution}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center" title={settings.researcherName}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9e1b32] text-xs font-semibold text-white">
              {settings.researcherName
                .split(" ")
                .filter(Boolean)
                .slice(-2)
                .map((part) => part[0])
                .join("")}
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent compact sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className={cn(
          "hidden shrink-0 border-r border-gray-200 bg-white transition-[width] duration-200 lg:block",
          collapsed ? "w-16" : "w-[236px]",
        )}
      >
        <div className="sticky top-0 h-screen">
          {renderNavContent(collapsed, false)}
        </div>
      </aside>

      {/* Mobile & tablet collapsible drawer */}
      {mobileOpen ? (
        <div
          id="mobile-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-gray-900/30 backdrop-blur-[1px]"
          />
          <div className="relative z-10 h-full w-64 max-w-[82vw] border-r border-gray-200 bg-white shadow-xl">
            {renderNavContent(false, true)}
          </div>
        </div>
      ) : null}
    </>
  );
}
