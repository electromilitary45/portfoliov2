"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type UtmParams = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
};

function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  const key = "portfolio_visitor_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  const key = "portfolio_session_id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}

function getUtmParams(): UtmParams {
  const key = "portfolio_utm";
  const stored = sessionStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored) as UtmParams;
    } catch {
      /* fall through */
    }
  }

  const params = new URLSearchParams(window.location.search);
  const utm = {
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
  };

  if (utm.utm_source || utm.utm_medium || utm.utm_campaign) {
    sessionStorage.setItem(key, JSON.stringify(utm));
  }

  return utm;
}

function getDeviceHint(): "mobile" | "tablet" | "desktop" {
  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

function isAdminSession(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((cookie) => cookie.trim().startsWith("sb-"));
}

function shouldSkip(path: string): boolean {
  return (
    path.startsWith("/admin") ||
    path.startsWith("/_") ||
    isAdminSession()
  );
}

function sendBeaconJson(url: string, payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    const blob = new Blob([body], { type: "application/json" });
    navigator.sendBeacon(url, blob);
    return;
  }
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

function trackPageView(path: string) {
  const utm = getUtmParams();
  sendBeaconJson("/api/analytics/track", {
    path,
    referrer: document.referrer || "",
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
    device: getDeviceHint(),
    is_bot: Boolean(navigator.webdriver),
    ...utm,
  });
}

function trackEvent(
  path: string,
  eventType: string,
  eventValue?: number,
  meta?: Record<string, unknown>,
) {
  sendBeaconJson("/api/analytics/event", {
    path,
    event_type: eventType,
    event_value: eventValue ?? null,
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
    is_bot: Boolean(navigator.webdriver),
    meta: meta ?? {},
  });
}

function useEngagementTracking(pathname: string, enabled: boolean) {
  const activeMs = useRef(0);
  const lastTick = useRef<number | null>(null);
  const sentScroll = useRef<Set<number>>(new Set());
  const flushed = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    activeMs.current = 0;
    lastTick.current = performance.now();
    sentScroll.current = new Set();
    flushed.current = false;

    function tick() {
      if (document.visibilityState === "visible" && lastTick.current != null) {
        const now = performance.now();
        activeMs.current += now - lastTick.current;
        lastTick.current = now;
      }
    }

    function onVisibility() {
      if (document.visibilityState === "hidden") {
        tick();
        lastTick.current = null;
        flushEngagement();
      } else {
        lastTick.current = performance.now();
        flushed.current = false;
      }
    }

    function flushEngagement() {
      if (flushed.current) return;
      tick();
      const seconds = Math.round(activeMs.current / 1000);
      if (seconds > 0) {
        trackEvent(pathname, "engagement_time", seconds);
      }
      flushed.current = true;
    }

    function onScroll() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        if (!sentScroll.current.has(100)) {
          sentScroll.current.add(100);
          trackEvent(pathname, "scroll_depth", 100);
        }
        return;
      }
      const pct = Math.min(
        100,
        Math.round((window.scrollY / scrollable) * 100),
      );
      for (const threshold of [25, 50, 75, 100]) {
        if (pct >= threshold && !sentScroll.current.has(threshold)) {
          sentScroll.current.add(threshold);
          trackEvent(pathname, "scroll_depth", threshold);
        }
      }
    }

    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      let url: URL;
      try {
        url = new URL(href, window.location.origin);
      } catch {
        return;
      }

      const isExternal = url.origin !== window.location.origin;
      const isBlank = anchor.target === "_blank";
      if (!isExternal && !isBlank) return;

      trackEvent(pathname, "outbound_click", undefined, {
        url: url.href.slice(0, 500),
        host: url.host.slice(0, 120),
      });
    }

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flushEngagement);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    onScroll();

    return () => {
      flushEngagement();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flushEngagement);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname, enabled]);
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastPath = useRef("");
  const initialised = useRef(false);
  const trackingEnabled = !shouldSkip(pathname);

  useEngagementTracking(pathname, trackingEnabled);

  useEffect(() => {
    if (!initialised.current) {
      initialised.current = true;
      if (shouldSkip(pathname)) return;
      const id = setTimeout(() => {
        lastPath.current = pathname;
        trackPageView(pathname);
      }, 500);
      return () => clearTimeout(id);
    }

    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    if (shouldSkip(pathname)) return;
    trackPageView(pathname);
  }, [pathname]);

  return null;
}
