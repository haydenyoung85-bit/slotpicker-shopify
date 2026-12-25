"use client";

import { useEffect } from "react";

export function OAuthBounce({ shop }: { shop: string }) {
  useEffect(() => {
    const target = `${window.location.origin}/api/auth?shop=${encodeURIComponent(shop)}`;
    if (window.top && window.top !== window.self) {
      window.top.location.href = target;
      return;
    }
    // Full navigation is required so the OAuth route can leave the Admin iframe.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = target;
  }, [shop]);

  return (
    <div className="p-8 text-sm text-[#6d7175]">
      Redirecting to Shopify to finish installing SlotPicker…
    </div>
  );
}
