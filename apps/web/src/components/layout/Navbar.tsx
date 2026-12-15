"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  Cpu,
  FlaskConical,
  FolderGit2,
  Home,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/skills", label: "Skills 3D", icon: Cpu },
  { href: "/ai", label: "Ask AI", icon: Sparkles },
  { href: "/recruiter", label: "Recruiter", icon: Briefcase },
  { href: "/terminal", label: "Terminal", icon: Terminal },
  { href: "/labs", label: "Labs", icon: FlaskConical },
  { href: "/blog", label: "Blog", icon: BookOpen },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg-glass)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-display text-sm font-semibold tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/15 font-mono text-xs text-[var(--accent)]">
            PS
          </span>
          <span>PRANJAL</span>
          <span className="hidden font-mono text-xs text-[var(--fg-muted)] xl:inline">/DEV</span>
        </Link>

        {/* Prominent Desktop Tab Strip */}
        <nav
          className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)]/80 p-1 lg:flex"
          aria-label="Primary Page Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all",
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm font-semibold"
                    : "text-[var(--fg)]/80 hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] p-2 text-[var(--fg)] hover:border-[var(--accent)] cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle pages menu"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--fg)] lg:hidden cursor-pointer"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span>Pages</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Always-Visible Horizontal Page Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border)] bg-[var(--bg)]/90 px-4 py-2 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-semibold"
                  : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-xs font-medium text-[var(--fg)]"
                >
                  <Icon className="h-4 w-4 text-[var(--accent)]" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-xs font-medium text-[var(--fg-muted)]"
            >
              Admin Console
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
