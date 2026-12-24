import { SiteFooter, SiteHeader } from "@/components/SiteHeader";

export default function SupportPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-semibold">Support & setup</h1>
        <p className="mt-3 text-[#6d7175]">
          Need help? Email{" "}
          <a className="text-[#008060]" href="mailto:support@deployvet.com">
            support@deployvet.com
          </a>
          .
        </p>

        <h2 className="mt-8 text-xl font-semibold">Theme Editor installation</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#6d7175]">
          <li>Install SlotPicker and open the app in Shopify Admin.</li>
          <li>Configure pickup hours, delivery ZIPs, and blackout dates, then click Save.</li>
          <li>Go to Online Store → Themes → Customize.</li>
          <li>Open the cart template, or the page where shoppers review their order.</li>
          <li>Click Add block / Add section and choose Apps → SlotPicker.</li>
          <li>Set the SlotPicker API base URL to your deployed app URL.</li>
          <li>Save the theme, add a product to the cart, and choose a slot.</li>
          <li>Confirm the cart attributes appear before checkout.</li>
        </ol>

        <h2 className="mt-8 text-xl font-semibold">FAQ</h2>
        <div className="mt-3 space-y-4 text-sm leading-6 text-[#6d7175]">
          <p>
            <strong className="text-[#202223]">Does SlotPicker work with Online Store 2.0?</strong>
            <br />
            Yes. The widget is a Theme App Extension app block. ScriptTags are not used.
          </p>
          <p>
            <strong className="text-[#202223]">Can I try it without a store?</strong>
            <br />
            Yes. Open the live admin demo to preview Sweet Crust Bakery sample data.
          </p>
          <p>
            <strong className="text-[#202223]">How do I change plans?</strong>
            <br />
            Use Billing → Manage Plan in Shopify. Plans are handled by Shopify Managed Pricing.
          </p>
          <p>
            <strong className="text-[#202223]">What happens if a slot is full?</strong>
            <br />
            On the Growth plan, maxed-out slots show as Full and cannot be selected.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
