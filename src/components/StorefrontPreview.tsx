"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    SlotPickerWidget?: { mount: (root?: ParentNode) => void };
  }
}

export function StorefrontPreview({
  shop = "sweet-crust-bakery.myshopify.com",
  heading,
  accent,
  required,
}: {
  shop?: string;
  heading?: string;
  accent?: string;
  required?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.dataset.slotpickerReady = "false";
    root.innerHTML = "";

    const mount = () => window.SlotPickerWidget?.mount(root);

    if (window.SlotPickerWidget) {
      mount();
      return;
    }

    const existing = document.querySelector("script[data-slotpicker-loader]");
    if (existing) {
      existing.addEventListener("load", mount);
      return;
    }

    const script = document.createElement("script");
    script.src = "/widget/slotpicker.js";
    script.async = true;
    script.dataset.slotpickerLoader = "true";
    script.addEventListener("load", mount);
    document.body.appendChild(script);
  }, [shop, heading, accent, required]);

  return (
    <div
      ref={ref}
      data-slotpicker
      data-shop={shop}
      data-api-base=""
      data-heading={heading}
      data-accent={accent}
      data-required={required ? "true" : "false"}
      data-demo="true"
    />
  );
}
