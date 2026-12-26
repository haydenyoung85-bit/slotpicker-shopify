"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SKIP_PREFIXES = ["/api", "/app", "/_next", "/internal"];

export function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname || SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return;
    if (typeof navigator !== "undefined" && /bot|spider|crawl|headless/i.test(navigator.userAgent)) {
      return;
    }

    void fetch("/api/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || "",
        utmSource: searchParams.get("utm_source") ?? "",
      }),
      keepalive: true,
    });
  }, [pathname, searchParams]);

  return null;
}
