"use client";

import { useEffect } from "react";

type SlotPickerWindow = Window & {
  SlotPickerWidget?: { mount: (root?: ParentNode) => void };
};

export default function CartPreviewPage() {
  useEffect(() => {
    const slotWindow = window as SlotPickerWindow;
    if (slotWindow.SlotPickerWidget) {
      slotWindow.SlotPickerWidget.mount(document);
      return;
    }
    const script = document.createElement("script");
    script.src = "/widget/slotpicker.js";
    script.async = true;
    script.onload = () => slotWindow.SlotPickerWidget?.mount(document);
    document.body.appendChild(script);
  }, []);

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <div className="sp-hero-cart">
        <header>
          <strong>Sweet Crust Bakery</strong>
          <span>Cart</span>
        </header>
        <div className="sp-hero-line">
          <span>Saturday rye loaf</span>
          <span>$8.00</span>
        </div>
        <div
          data-slotpicker
          data-shop="sweet-crust-bakery.myshopify.com"
          data-api-base=""
        />
        <button className="sp-btn mt-2 w-full" name="checkout" type="button">
          Checkout · $40.00
        </button>
      </div>
    </main>
  );
}
