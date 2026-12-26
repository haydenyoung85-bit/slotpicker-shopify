import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Terms of Service | SlotPicker",
  description:
    "Terms for SlotPicker pickup and delivery scheduling. Starter and Growth both include a 14-day free trial, then $9.99/mo or $19.99/mo.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="sp-container py-12">
        <h1 className="sp-display sp-hero-title">Terms of Service</h1>
        <p className="mt-4 text-sm text-[#475569]">Last updated: December 24, 2026</p>
        <div className="mt-6 max-w-[56ch] space-y-4 text-sm leading-6 text-[#475569]">
          <p>
            These terms govern use of SlotPicker: Pickup & Delivery. By installing the app, the
            merchant agrees to these terms and to Shopify’s applicable merchant terms.
          </p>
          <h2 className="text-lg font-semibold text-[#0F172A]">Service</h2>
          <p>
            SlotPicker provides pickup and local delivery date/time selection, merchant
            configuration, and order schedule views. Availability depends on the merchant’s
            Shopify plan, theme, and app configuration.
          </p>
          <h2 className="text-lg font-semibold text-[#0F172A]">Plans and billing</h2>
          <p>
            Paid plans are billed through Shopify Managed Pricing. Merchants can change or cancel
            a plan from Shopify Admin. Starter and Growth both include a 14-day free trial, and
            plan limits are described on the SlotPicker pricing page.
          </p>
          <h2 className="text-lg font-semibold text-[#0F172A]">Merchant responsibilities</h2>
          <p>
            Merchants are responsible for accurate hours, delivery areas, capacity, and for
            fulfilling orders placed with a selected slot. SlotPicker does not process payments
            for goods.
          </p>
          <h2 className="text-lg font-semibold text-[#0F172A]">Limitation of liability</h2>
          <p>
            The app is provided as-is. To the extent permitted by law, Deploy Vet is not liable
            for lost profits, missed pickups, or indirect damages arising from use of the app.
          </p>
          <h2 className="text-lg font-semibold text-[#0F172A]">Contact</h2>
          <p>
            <a className="text-[#0F294A]" href="mailto:support@deployvet.com">
              support@deployvet.com
            </a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
