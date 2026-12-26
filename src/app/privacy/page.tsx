import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Privacy Policy | SlotPicker",
  description:
    "How SlotPicker collects and uses shop configuration, slot bookings, waitlist signups, and order attributes for Shopify pickup and delivery scheduling.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="sp-container py-12 text-[#1c1915]">
        <h1 className="sp-display sp-hero-title">Privacy Policy</h1>
        <p className="mt-4 text-sm text-[#5e574f]">Last updated: December 26, 2026</p>
        <div className="mt-6 max-w-[56ch] space-y-4 text-sm leading-6 text-[#5e574f]">
          <p>
            SlotPicker: Pickup & Delivery (“SlotPicker”) is provided by Deploy Vet. This policy
            explains how we collect and use data when a merchant installs the app on a Shopify
            store.
          </p>
          <h2 className="text-lg font-semibold text-[#1c1915]">Data we process</h2>
          <p>
            We store shop configuration, pickup locations, operating hours, blackout dates, widget
            appearance, OAuth access tokens, slot bookings, and monthly order counts. When a
            shopper selects a slot, the storefront widget writes cart attributes such as Delivery
            Method, Delivery Date, Delivery Time, Pickup Location, and Delivery ZIP. After
            checkout, we read those order attributes from the orders/create webhook so the
            merchant dashboard can show the schedule.
          </p>
          <p>
            If you join the early-access waitlist, we store the work email, optional Shopify store
            or agency URL, business type, the page you signed up from, and any UTM source or
            campaign on that visit. Marketing pages also record anonymous page-view counts by path
            and date. Those view counts do not include names, emails, or IP addresses.
          </p>
          <h2 className="text-lg font-semibold text-[#1c1915]">How we use data</h2>
          <p>
            Data is used only to operate pickup and delivery scheduling, enforce plan limits,
            display upcoming orders, contact waitlist signups when installs reopen, measure which
            pages bring visitors, and provide support. We do not sell merchant or customer
            data.
          </p>
          <h2 className="text-lg font-semibold text-[#1c1915]">GDPR and CCPA</h2>
          <p>
            We honor Shopify mandatory compliance webhooks: customers/data_request,
            customers/redact, and shop/redact. Customer names stored on bookings are removed when
            a redact request is received. Shop records and tokens are deleted on shop/redact or
            uninstall as applicable.
          </p>
          <h2 className="text-lg font-semibold text-[#1c1915]">Retention</h2>
          <p>
            Shop configuration and bookings are retained while the app is installed. After
            uninstall, access tokens are deleted. Remaining shop data is deleted when Shopify
            sends shop/redact, or earlier on request.
          </p>
          <h2 className="text-lg font-semibold text-[#1c1915]">Contact</h2>
          <p>
            Privacy questions:{" "}
            <a className="text-[#1f6b4a]" href="mailto:support@deployvet.com">
              support@deployvet.com
            </a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
