import Link from "next/link";
import { redirect } from "next/navigation";
import { EmbeddedAppHome } from "@/components/EmbeddedAppHome";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";
import {
  firstParam,
  isEmbeddedAdminLaunch,
  isInstallLaunch,
  shopFromValue,
} from "@/lib/embed";

const plans = [
  {
    name: "Free",
    price: "$0",
    detail: "Up to 30 pickup/delivery orders per month, 1 location, date & time picker, blackout dates.",
  },
  {
    name: "Starter",
    price: "$9.99/mo",
    detail: "Up to 300 orders/mo, ZIP validation, prep/lead time, same-day cutoff, automatic order tagging.",
  },
  {
    name: "Growth",
    price: "$19.99/mo",
    detail: "Unlimited orders, multiple pickup locations, slot capacity limits, priority support.",
  },
];

export const dynamic = "force-dynamic";

function MarketingHome() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-medium text-[#008060]">Built for local Shopify stores</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#202223]">
              Local Pickup & Delivery Scheduling for Shopify—Without the $180/mo Price Tag
            </h1>
            <p className="mt-4 text-lg text-[#6d7175]">
              SlotPicker helps bakeries, florists, restaurants, and meal-prep shops collect a
              pickup or delivery date and time on the cart, then keep the day organized in Shopify
              Admin.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/demo" className="sp-btn">
                Try Live Admin Demo
              </Link>
              <Link href="/support" className="sp-btn-secondary">
                Setup guide
              </Link>
            </div>
          </div>
          <div className="sp-card p-5">
            <p className="mb-3 text-sm text-[#6d7175]">Live widget demo · Sweet Crust Bakery</p>
            <StorefrontPreview />
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-semibold">Transparent pricing</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {plans.map((plan) => (
                <div key={plan.name} className="sp-card p-5">
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="mt-2 text-2xl font-semibold text-[#008060]">{plan.price}</p>
                  <p className="mt-3 text-sm text-[#6d7175]">{plan.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl font-semibold">A simpler alternative to legacy scheduling apps</h2>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e1e3e5]">
                  <th className="py-2">Feature</th>
                  <th>SlotPicker</th>
                  <th>Typical legacy apps</th>
                </tr>
              </thead>
              <tbody className="text-[#6d7175]">
                <tr className="border-b border-[#e1e3e5]">
                  <td className="py-3">Starting price</td>
                  <td>Free plan available</td>
                  <td>$29.99–$179.99/mo, often no free plan</td>
                </tr>
                <tr className="border-b border-[#e1e3e5]">
                  <td className="py-3">Pickup + local delivery</td>
                  <td>Included</td>
                  <td>Often split across higher tiers</td>
                </tr>
                <tr className="border-b border-[#e1e3e5]">
                  <td className="py-3">Theme integration</td>
                  <td>Online Store 2.0 app embed and cart block</td>
                  <td>Legacy scripts on older setups</td>
                </tr>
                <tr>
                  <td className="py-3">Growth plan</td>
                  <td>$19.99/mo unlimited</td>
                  <td>Commonly $79–$180/mo</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    shop?: string | string[];
    host?: string | string[];
    embedded?: string | string[];
    hmac?: string | string[];
    id_token?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const shop = shopFromValue(firstParam(params.shop));

  if (shop && isInstallLaunch(params)) {
    redirect(`/api/auth?shop=${encodeURIComponent(shop)}`);
  }

  if (shop && isEmbeddedAdminLaunch(params)) {
    return <EmbeddedAppHome shop={shop} idToken={firstParam(params.id_token)} />;
  }

  return <MarketingHome />;
}
