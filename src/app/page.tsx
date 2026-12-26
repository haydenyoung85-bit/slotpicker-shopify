import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EmbeddedAppHome } from "@/components/EmbeddedAppHome";
import { ComparisonNav, SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";
import { WaitlistCta } from "@/components/WaitlistCta";
import {
  firstParam,
  isEmbeddedAdminLaunch,
  isInstallLaunch,
  shopFromValue,
} from "@/lib/embed";
import { marketingMetadata } from "@/lib/site";

export const metadata: Metadata = marketingMetadata({
  title: "SlotPicker: Pickup & Delivery Date Picker for Shopify",
  description:
    "Cart date picker for Shopify bakeries, florists, and local kitchens. 7-day strip, More dates calendar, Pickup/Delivery toggle, instant auto-save. 14-day free trial, then $9.99/mo or $19.99/mo.",
  path: "/",
});

const plans = [
  {
    name: "Starter",
    price: "$9.99/mo",
    detail:
      "Up to 300 pickup or delivery orders/mo, ZIP checks, prep time, same-day cutoff, blackout dates, and order tags.",
  },
  {
    name: "Growth",
    price: "$19.99/mo",
    detail: "Unlimited orders, multiple pickup locations, slot capacity caps, and priority support.",
  },
];

const features = [
  [
    "Pickup or delivery, then a time",
    "Shoppers use the Store Pickup / Local Delivery icon toggle, tap a day on the 7-day horizontal date strip, or open the More dates calendar.",
  ],
  [
    "Instant auto-save",
    "The choice saves as soon as they pick. No extra Save button. The cart keeps the method, date, time, and location or ZIP.",
  ],
  [
    "Live admin preview",
    "See the cart widget while you set hours, ZIPs, and colors. Upcoming orders group by day and slot, with pickup and delivery marked.",
  ],
  [
    "Storefront script under 10KB",
    "The cart picker stays light. Prep time, same-day cutoff, blackout dates, and ZIP checks stay in the same small widget.",
  ],
];

export const dynamic = "force-dynamic";

function MarketingHome() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1f6b4a]">For bakeries, florists, and local kitchens</p>
            <h1 className="sp-display mt-3 text-4xl leading-tight text-[#1c1915] sm:text-5xl">
              Let shoppers pick a pickup or delivery time before they pay.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-[#6b645c]">
              SlotPicker sits on the Shopify cart. Customers choose Store Pickup or Local Delivery
              with the icon toggle, tap a day on the 7-day strip or open More dates, then pick a
              time. The choice auto-saves and shows up on the order.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/#waitlist" className="sp-btn">
                Join the early-access list
              </Link>
              <Link href="/demo" className="sp-btn-secondary">
                Try the admin demo
              </Link>
            </div>
            <p className="mt-4 text-sm text-[#6b645c]">
              App Store installs are paused while Shopify finishes Partner verification. 14-day free
              trial on every plan. Starter is $9.99/mo after that. Growth is $19.99/mo.
            </p>
            <ComparisonNav current="/" />
          </div>
          <div className="sp-hero-cart min-w-0">
            <header>
              <strong>Sweet Crust Bakery</strong>
              <span>Cart · 2 items</span>
            </header>
            <div className="sp-hero-line">
              <span>Saturday rye loaf</span>
              <span>$8.00</span>
            </div>
            <div className="sp-hero-line">
              <span>Lemon olive oil cake</span>
              <span>$32.00</span>
            </div>
            <StorefrontPreview />
            <button className="sp-btn mt-2 w-full" type="button">
              Checkout
            </button>
          </div>
        </section>

        <section className="bg-[#fffdf9] py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2">
            {features.map(([title, copy]) => (
              <div key={title}>
                <h2 className="sp-display text-2xl">{title}</h2>
                <p className="mt-2 text-[#6b645c]">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <WaitlistCta sourcePage="/" />

        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="sp-display text-3xl">Simple pricing</h2>
          <p className="mt-2 text-[#6b645c]">
            14-day free trial on every plan. Then Starter at $9.99/mo or Growth at $19.99/mo.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <div key={plan.name} className="sp-card p-5">
                <h3 className="font-semibold">{plan.name}</h3>
                <p className="mt-2 text-2xl font-semibold text-[#1f6b4a]">{plan.price}</p>
                <p className="mt-1 text-sm font-medium text-[#1c1915]">14-day free trial</p>
                <p className="mt-3 text-sm text-[#6b645c]">{plan.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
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
