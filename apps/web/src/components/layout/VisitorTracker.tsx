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

function detectSource(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = params.get("utm_source") || params.get("ref");
    if (utm) return utm.slice(0, 60);
    const ref = document.referrer;
    if (!ref) return "direct";
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("google")) return "Google";
    if (host.includes("github")) return "GitHub";
    if (host.includes("twitter") || host.includes("x.com")) return "X / Twitter";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("pranjalshrivastava.in")) return "internal";
    return host.slice(0, 80);
  } catch {
    return "direct";
  }
}

function detectDevice(): string {
  if (typeof window === "undefined") return "Desktop";
  const w = window.innerWidth;
  if (w < 640) return "Mobile";
  if (w < 1024) return "Tablet";
  return "Desktop";
}

function postEvent(payload: Record<string, unknown>, useBeacon = false) {
  const url = `${API_BASE}/analytics/events`;
  const body = JSON.stringify(payload);
  if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    const blob = new Blob([body], { type: "application/json" });
    navigator.sendBeacon(url, blob);
    return;
  }
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body,
  }).catch(() => {
    // Non-blocking analytics
  });
}

export function VisitorTracker() {
  const pathname = usePathname();
  const activeRouteRef = useRef<string>("");
  const enteredAtRef = useRef<number>(0);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const visitorId = getVisitorId();

    const flushDuration = (useBeacon: boolean) => {
      if (!activeRouteRef.current || !enteredAtRef.current) return;
      const secs = Math.round((Date.now() - enteredAtRef.current) / 1000);
      if (secs >= 1 && secs <= 3600) {
        postEvent(
          {
            event_type: "page_duration",
            path: activeRouteRef.current,
            referrer: "",
            metadata_json: {
              visitor_id: visitorId,
              duration_seconds: secs,
            },
          },
          useBeacon
        );
      }
      enteredAtRef.current = 0;
    };

    if (activeRouteRef.current && activeRouteRef.current !== pathname) {
      flushDuration(false);
    }

    if (activeRouteRef.current !== pathname) {
      activeRouteRef.current = pathname;
      enteredAtRef.current = Date.now();
      const timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";

      const source = detectSource();
      postEvent({
        event_type: "page_view",
        path: pathname,
        referrer: source,
        metadata_json: {
          visitor_id: visitorId,
          source,
          timezone,
          device: detectDevice(),
          screen: `${window.screen.width}x${window.screen.height}`,
        },
      });
    }

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushDuration(true);
      } else if (!enteredAtRef.current) {
        enteredAtRef.current = Date.now();
      }
    };
    const onPageHide = () => flushDuration(true);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [pathname]);

  return null;
}
