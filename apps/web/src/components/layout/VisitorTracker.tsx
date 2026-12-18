"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { API_BASE } from "@/lib/api";

function getVisitorId(): string {
  try {
    const existing = window.localStorage.getItem("ps_vid");
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem("ps_vid", created);
    return created;
  } catch {
    return "anon";
  }
}

export function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string>("");

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    const visitorId = getVisitorId();
    const referrer = typeof document !== "undefined" ? document.referrer : "";

    fetch(`${API_BASE}/analytics/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        event_type: "page_view",
        route: pathname,
        metadata_json: {
          visitor_id: visitorId,
          referrer: referrer ? referrer.slice(0, 200) : "direct",
        },
      }),
    }).catch(() => {
      // Non-blocking analytics
    });
  }, [pathname]);

  return null;
}
