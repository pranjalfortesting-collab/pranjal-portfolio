"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  download?: boolean;
}

export function MagneticButton({
  href,
  onClick,
  children,
  variant = "primary",
  className,
  type = "button",
  disabled = false,
  download = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const { reducedMotion } = useTheme();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  const baseStyles = cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer select-none",
    variant === "primary" &&
      "bg-[var(--accent)] text-[var(--accent-fg)] hover:brightness-110 shadow-sm",
    variant === "secondary" &&
      "border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)] hover:border-[var(--accent)]",
    variant === "ghost" &&
      "text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-elevated)]",
    disabled && "opacity-50 pointer-events-none",
    className
  );

  const style = reducedMotion
    ? undefined
    : { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` };

  if (href) {
    return (
      <div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={style}
        className="inline-block"
      >
        {download || href.startsWith("http") ? (
          <a href={href} className={baseStyles} download={download}>
            {children}
          </a>
        ) : (
          <Link href={href} className={baseStyles}>
            {children}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      className="inline-block"
    >
      <button type={type} onClick={onClick} disabled={disabled} className={baseStyles}>
        {children}
      </button>
    </div>
  );
}
