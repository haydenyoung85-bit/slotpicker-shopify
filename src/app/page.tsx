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

export const dynamic = "force-dynamic";

function MarketingHome() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-[#1f6b4a]">For bakeries, florists, and local kitchens</p>
            <h1 className="sp-display mt-3 text-4xl leading-tight text-[#1c1915] sm:text-5xl">
              Let shoppers pick a pickup or delivery time before they pay.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-[#6b645c]">
              SlotPicker sits on the Shopify cart. Customers choose Store Pickup or Local Delivery,
              tap a day, then a time. The choice saves itself and shows up on the order.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/demo" className="sp-btn">
                Try the admin demo
              </Link>
              <Link href="/zapiet-alternative" className="sp-btn-secondary">
                Compare with Zapiet
              </Link>
            </div>
            <p className="mt-4 text-sm text-[#6b645c]">
              14-day free trial on every plan. Starter is $9.99/mo after that.
            </p>
          </div>
          <div className="sp-hero-cart">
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
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-3">
            {[
              ["Tap a day, then a time", "A 7-day strip keeps the common choice close. Further-out dates stay one tap away."],
              ["Saves as soon as they pick", "No extra Save button. The cart keeps the method, date, time, and location or ZIP."],
              ["A schedule you can scan", "Upcoming orders group by day and slot, with pickup and delivery marked clearly."],
            ].map(([title, copy]) => (
              <div key={title}>
                <h2 className="sp-display text-2xl">{title}</h2>
                <p className="mt-2 text-[#6b645c]">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="sp-display text-3xl">Simple pricing</h2>
          <p className="mt-2 text-[#6b645c]">
            14-day free trial on every plan — no forever-free cap.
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
