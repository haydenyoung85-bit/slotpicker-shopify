import { ComparisonNav, SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Support & setup | SlotPicker",
  description:
    "Install SlotPicker on a Shopify cart, set pickup hours and delivery ZIPs, and confirm the date and time save onto the order. 14-day free trial, then $9.99/mo or $19.99/mo.",
  path: "/support",
});

export default function SupportPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <ComparisonNav current="/support" />
        <h1 className="sp-display mt-8 text-3xl">Support & setup</h1>
        <p className="mt-3 text-[#6b645c]">
          Need help? Email{" "}
          <a className="text-[#1f6b4a]" href="mailto:support@deployvet.com">
            support@deployvet.com
          </a>
          .
        </p>

        <h2 className="mt-8 text-xl font-semibold">Theme Editor installation</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#6b645c]">
          <li>Install SlotPicker and open the app in Shopify Admin.</li>
          <li>Configure pickup hours, delivery ZIPs, and blackout dates, then click Save.</li>
          <li>In the SlotPicker admin, click Install / repair storefront widget.</li>
          <li>If Shopify requires a theme app embed, click Enable app embed and save the theme.</li>
          <li>Optionally add the SlotPicker cart block on the cart template.</li>
          <li>Add a product to the cart, choose a pickup or delivery day and time. The choice saves automatically.</li>
          <li>Confirm the summary bar and cart attributes appear before checkout.</li>
        </ol>

        <h2 className="mt-8 text-xl font-semibold">FAQ</h2>
        <div className="mt-3 space-y-4 text-sm leading-6 text-[#6b645c]">
          <p>
            <strong className="text-[#1c1915]">Does SlotPicker work with Online Store 2.0?</strong>
            <br />
            Yes. SlotPicker ships a Theme App Extension app embed and cart block. After install, the
            admin can also register the storefront widget script when the shop allows it.
          </p>
          <p>
            <strong className="text-[#1c1915]">Can I try it without a store?</strong>
            <br />
            Yes. Open the live admin demo to preview Sweet Crust Bakery sample data.
          </p>
          <p>
            <strong className="text-[#1c1915]">How do I change plans?</strong>
            <br />
            Use Billing → Manage Plan in Shopify. Plans are handled by Shopify Managed Pricing.
          </p>
          <p>
            <strong className="text-[#1c1915]">What happens if a slot is full?</strong>
            <br />
            On the Growth plan, maxed-out slots show as Full and cannot be selected.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
