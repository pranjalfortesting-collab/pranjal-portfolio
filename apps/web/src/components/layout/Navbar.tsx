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
  { href: "/", label: "Home", icon: Home },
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
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-display text-sm font-semibold tracking-tight"
        >
          <span className="text-3xl font-bold tracking-[-.09em]">PS<span className="text-[var(--accent)]">.</span></span>
        </Link>

        {/* Prominent Desktop Tab Strip */}
        <nav
          className="hidden items-center gap-4 xl:gap-7 lg:flex"
          aria-label="Primary Page Navigation"
        >
          {NAV_ITEMS.map((item) => {

            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-1 py-1.5 text-sm font-medium transition-all",
                  active
                    ? "text-[var(--accent)] font-semibold"
                    : "text-[var(--fg)]/80 hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                )}
              >
                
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
          <Link
            href="/#contact"
            onClick={() => {
              if (pathname === "/") {
                window.dispatchEvent(new Event("open-contact-zone"));
              }
            }}
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm hover:text-[var(--accent)]"
          >
            Let’s talk ↗
          </Link>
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
