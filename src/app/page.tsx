import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EmbeddedAppHome } from "@/components/EmbeddedAppHome";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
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
    id: "starter",
    name: "Starter",
    price: "$9.99/mo",
    cta: "Reserve Starter",
    popular: false,
    bullets: [
      "Up to 300 orders/mo",
      "Pickup and local delivery slots",
      "ZIP radius checks",
      "Prep time and same-day cutoff",
      "Automatic Shopify order tags",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: "$19.99/mo",
    cta: "Reserve Growth",
    popular: true,
    bullets: [
      "Unlimited orders",
      "Multiple pickup locations",
      "Per-slot capacity caps",
      "Custom lead times",
      "Priority support",
    ],
  },
];

const features = [
  {
    title: "Pickup or delivery, then a time",
    copy: "Shoppers use the Store Pickup / Local Delivery icon toggle, tap a day on the 7-day horizontal date strip, or open the More dates calendar.",
    icon: "toggle",
  },
  {
    title: "Instant auto-save",
    copy: "The choice saves as soon as they pick. No extra Save button. The cart keeps the method, date, time, and location or ZIP.",
    icon: "save",
  },
  {
    title: "Live admin preview",
    copy: "See the cart widget while you set hours, ZIPs, and colors. Upcoming orders group by day and slot, with pickup and delivery marked.",
    icon: "preview",
  },
  {
    title: "Storefront script under 10KB",
    copy: "The cart picker stays light. Prep time, same-day cutoff, blackout dates, and ZIP checks stay in the same small widget.",
    icon: "script",
  },
];

function FeatureIcon({ name }: { name: string }) {
  const common = {
    className: "sp-feature-icon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "toggle") {
    return (
      <svg {...common}>
        <rect x="3" y="7" width="18" height="10" rx="5" />
        <circle cx="9" cy="12" r="2.4" />
      </svg>
    );
  }
  if (name === "save") {
    return (
      <svg {...common}>
        <path d="M5 12.5 9.2 17 19 7" />
      </svg>
    );
  }
  if (name === "preview") {
    return (
      <svg {...common}>
        <rect x="3.5" y="5" width="17" height="14" rx="2" />
        <path d="M3.5 9h17" />
        <path d="M8 13h4" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M8 7h11v10H8z" />
      <path d="M5 9v10h11" />
    </svg>
  );
}

export const dynamic = "force-dynamic";

function MarketingHome() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main>
        <section className="sp-container grid gap-8 py-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:py-10">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1f6b4a]">For bakeries, florists, and local kitchens</p>
            <h1 className="sp-display sp-hero-title mt-3 text-[#1c1915]">
              Let shoppers pick a pickup or delivery time before they pay.
            </h1>
            <p className="sp-copy mt-4">
              SlotPicker sits on the Shopify cart. Customers choose Store Pickup or Local Delivery,
              tap a day, then a time. The choice auto-saves and shows up on the order.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/#waitlist" className="sp-btn">
                Join early access
              </Link>
              <Link href="/demo" className="sp-btn-secondary">
                Try live demo
              </Link>
            </div>
            <p className="mt-4 max-w-[56ch] text-sm text-[#5e574f]">
              14-day free trial on every plan. Starter is $9.99/mo after that. Growth is $19.99/mo.
            </p>
          </div>
          <div className="sp-hero-cart min-w-0">
            <header>
              <strong>Sweet Crust Bakery · Cart (2)</strong>
            </header>
            <div className="sp-hero-line">
              <span>Saturday rye loaf</span>
              <span>$8.00</span>
            </div>
            <div className="sp-hero-line">
              <span>Lemon olive oil cake</span>
              <span>$32.00</span>
            </div>
            <StorefrontPreview compact initialZip="74501" />
            <a className="sp-btn mt-2 w-full" href="#waitlist">
              Checkout · $40.00
            </a>
          </div>
        </section>

        <section className="bg-[#fffdf9] py-16">
          <div className="sp-container grid gap-8 md:grid-cols-2">
            {features.map((feature) => (
              <div key={feature.title} className="min-w-0">
                <FeatureIcon name={feature.icon} />
                <h2 className="sp-display mt-3 text-[1.45rem] leading-8">{feature.title}</h2>
                <p className="sp-copy mt-2">{feature.copy}</p>
              </div>
            ))}
            <div className="sp-order-card md:col-span-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="sp-display text-[1.45rem] leading-8">How it lands in Shopify Orders</h2>
                <span className="sp-proof-pill">&lt;10KB script · Zero theme slowdown</span>
              </div>
              <p className="sp-copy mt-2">
                The cart choice writes onto the order as a note attribute and a tag the bench can
                filter.
              </p>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <div className="rounded-xl border border-[#e4ddd3] bg-[#fffdf9] px-3 py-2">
                  <dt className="text-[#5e574f]">Note attribute</dt>
                  <dd className="sp-tabular mt-1 font-semibold">Pickup: Sun Dec 27 · 10:00 AM</dd>
                </div>
                <div className="rounded-xl border border-[#e4ddd3] bg-[#fffdf9] px-3 py-2">
                  <dt className="text-[#5e574f]">Order tag</dt>
                  <dd className="mt-1 font-semibold">Tag: slotpicker-pickup</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section id="pricing" className="py-16">
          <div className="sp-container">
            <h2 className="sp-display sp-h2 text-center">Simple pricing</h2>
            <p className="sp-copy mx-auto mt-2 text-center">
              14-day free trial on every plan. Then Starter at $9.99/mo or Growth at $19.99/mo.
            </p>
            <div className="sp-pricing-grid mt-8">
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`sp-card sp-plan-marketing${plan.popular ? " is-popular" : ""}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    {plan.popular ? <span className="sp-badge">Most popular</span> : null}
                  </div>
                  <p className="sp-price mt-2 text-3xl font-semibold text-[#1f6b4a]">{plan.price}</p>
                  <p className="mt-1 text-sm font-medium text-[#1c1915]">14-day free trial</p>
                  <ul>
                    {plan.bullets.map((bullet) => (
                      <li key={bullet}>
                        <span aria-hidden="true" className="text-[#1f6b4a]">
                          ✓
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/?plan=${plan.id}#waitlist`} className="sp-btn">
                    {plan.cta}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <WaitlistCta sourcePage="/" />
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
