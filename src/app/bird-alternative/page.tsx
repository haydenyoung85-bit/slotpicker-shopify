import Link from "next/link";
import { ComparisonNav, SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";
import { WaitlistCta } from "@/components/WaitlistCta";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Bird Pickup & Delivery Alternative for Shopify | SlotPicker",
  description:
    "Compare Bird Pickup & Delivery with SlotPicker, a Shopify cart date picker for local pickup and delivery. 14-day free trial, then from $9.99/mo.",
  path: "/bird-alternative",
});

const rows = [
  [
    "Best fit",
    "Stores that want pickup, delivery, and shipping dates across cart, checkout, and POS, plus rates and courier tools",
    "Bakeries, florists, and local kitchens that mainly need a pickup or delivery date and time on the cart",
  ],
  [
    "Entry plan",
    "Free plan: 10 orders a month, 1 store location",
    "14-day free trial on every plan, then a paid plan",
  ],
  [
    "First paid plan",
    "Essential: $19.99/mo, 250 orders a month, 1 store location",
    "Starter: $9.99/mo, up to 300 pickup or delivery orders a month",
  ],
  [
    "Next plan up",
    "Growth: $49.99/mo, 1,000 orders a month, 1–4 store locations",
    "Growth: $19.99/mo, unlimited orders, multiple pickup locations, slot capacity caps",
  ],
  [
    "Top listed plan",
    "Scale: $99.99/mo, 2,500 orders a month, 1–20 store locations",
    "Growth is the top SlotPicker plan",
  ],
  [
    "Where shoppers pick a time",
    "Cart, checkout, and POS, per the Bird listing",
    "Cart. SlotPicker does not add checkout validation",
  ],
  [
    "Date and time on the cart",
    "Calendar date picker and time slots",
    "7-day horizontal date strip, More dates calendar, then a time",
  ],
  [
    "Pickup vs delivery",
    "Pickup, local delivery, click and collect, and shipping",
    "Store Pickup or Local Delivery, switched with an icon toggle",
  ],
  [
    "Prep time, cutoff, blackout dates",
    "Yes. Product-level preparation times are listed on Bird Growth",
    "Prep time, same-day cutoff, and blackout dates. One store-level prep time, not a cutoff per product",
  ],
  [
    "Delivery area",
    "ZIP code validation is listed on Essential. Rates by ZIP code or distance",
    "ZIP checks, so shoppers outside the delivery area are not offered a slot. Not a delivery-rate engine",
  ],
  [
    "Saving the choice",
    "Depends on Bird's widget placement",
    "Instant auto-save. No separate Save button",
  ],
  [
    "Admin",
    "Order management and tagging listed on Essential",
    "Live admin preview while you set the widget. Upcoming orders grouped by day and slot",
  ],
  ["Storefront weight", "Not stated on the listing checked", "Storefront script under 10KB"],
];

const faqs = [
  {
    q: "Is SlotPicker a full replacement for Bird?",
    a: "No. If you need checkout or POS scheduling, delivery rates by ZIP or distance, shipping dates, subscription dates, or courier tools, Bird's listing covers those. SlotPicker is a cart picker for store pickup and local delivery. It does not add checkout validation, and it does not set a different cutoff per product.",
  },
  {
    q: "What does Bird cost compared with SlotPicker?",
    a: "On Bird's Shopify App Store listing checked 2026-12-25: a Free plan with 10 orders a month, Essential at $19.99/mo for 250 orders, Growth at $49.99/mo for 1,000 orders, and Scale at $99.99/mo for 2,500 orders. SlotPicker: 14-day free trial, then Starter at $9.99/mo for up to 300 pickup or delivery orders a month, or Growth at $19.99/mo for unlimited orders.",
  },
  {
    q: "Can customers still skip the date if they use Shop Pay or Apple Pay?",
    a: "Yes, if that button skips the cart. SlotPicker lives on the cart and saves the choice to the order from there. It is not a checkout validation rule. If every order must have a date even when the cart is skipped, you need a checkout check in addition to a cart picker.",
  },
  {
    q: "How do I move from Bird to SlotPicker?",
    a: "Install SlotPicker, set pickup hours, delivery ZIPs, prep time, the same-day cutoff, and blackout dates, then enable the Online Store 2.0 app embed. Place a test order and confirm the method, date, time, and location or ZIP are on the order. Remove Bird only after that test order looks right. SlotPicker will not carry over Bird's rate rules or route tools.",
  },
];

export default function BirdAlternativePage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-sm font-semibold text-[#1f6b4a]">Bird alternative</p>
        <h1 className="sp-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
          A Bird alternative for shops that just need a pickup or delivery time
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-[#6b645c]">
          Bird Pickup & Delivery is a wide app: cart, checkout, POS, delivery rates, and courier
          tools. SlotPicker is the smaller cart picker. Shoppers choose Store Pickup or Local
          Delivery, tap a day, then a time, and the choice saves itself onto the order. Every plan
          starts with a 14-day free trial. After that, Starter is $9.99/mo for up to 300 pickup or
          delivery orders a month, and Growth is $19.99/mo for unlimited orders.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the live demo
          </Link>
          <Link href="/shopify-bakery-pickup" className="sp-btn-secondary">
            Bakery and florist pickup
          </Link>
        </div>
        <ComparisonNav current="/bird-alternative" />
        <WaitlistCta sourcePage="/bird-alternative" compact />

        <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start">
          <div className="min-w-0 overflow-x-auto">
            <p className="mb-4 text-sm text-[#6b645c]">
              Bird figures below are from Bird&apos;s live Shopify App Store listing and Bird&apos;s
              pricing guide, both checked 2026-12-25.
            </p>
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd3]">
                  <th className="py-3 pr-4"> </th>
                  <th className="py-3 pr-4">Bird Pickup & Delivery</th>
                  <th className="py-3">SlotPicker</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, bird, slotpicker]) => (
                  <tr key={label} className="border-b border-[#e4ddd3] align-top">
                    <td className="py-3 pr-4 font-medium">{label}</td>
                    <td className="py-3 pr-4 text-[#6b645c]">{bird}</td>
                    <td className="py-3 text-[#1c1915]">{slotpicker}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[#6b645c]">
              <li>
                Shopify App Store listing, Bird Pickup & Delivery Date by BirdChime:{" "}
                <a
                  className="text-[#1f6b4a] underline-offset-2 hover:underline"
                  href="https://apps.shopify.com/store-pickup-and-delivery-date"
                >
                  apps.shopify.com/store-pickup-and-delivery-date
                </a>{" "}
                — plan names, monthly prices, order limits, locations, and the feature lists on each
                plan. The listing also describes cart, checkout, and POS, delivery rates by ZIP code
                or distance, and multi-location pickup.
              </li>
              <li>
                Bird pricing guide, updated December 22, 2026:{" "}
                <a
                  className="text-[#1f6b4a] underline-offset-2 hover:underline"
                  href="https://help.birdchime.com/en/article/complete-guide-to-our-pricing-plans-qh4zgn"
                >
                  help.birdchime.com pricing guide
                </a>{" "}
                — same monthly prices and order limits. Yearly prices on that guide are one cent
                lower than the yearly prices on the App Store listing (Essential $215.88 vs $215.89).
                This page quotes monthly prices only. The guide also says an order counts toward
                Bird&apos;s monthly limit when a fulfillment method is selected through Bird, even if
                no date or time was chosen.
              </li>
            </ul>
            <p className="mt-4 text-sm text-[#6b645c]">
              Pricing and features change. Check Bird&apos;s current listing before you switch.
            </p>
          </div>
          <div className="sp-hero-cart">
            <header>
              <strong>Try the cart picker</strong>
              <span>Live demo</span>
            </header>
            <StorefrontPreview />
          </div>
        </section>

        <section className="mt-16 grid gap-10">
          <article>
            <h2 className="sp-display text-3xl">
              Paying for a delivery suite when the cart only needed a time
            </h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              A lot of local shops install a pickup app for one job: stop customers from typing
              &quot;Saturday afternoon??&quot; in the order notes. Bird can do that, and it can also
              do rates by ZIP or distance, POS scheduling, shipping dates, and courier connections.
              If you use those tools, Bird is built for that work.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              If you do not, the bill still follows Bird&apos;s plan ladder. On the listing checked
              2026-12-25, Essential is $19.99/mo for 250 orders and one location, and Growth is
              $49.99/mo for 1,000 orders. SlotPicker&apos;s paid plans are $9.99/mo for up to 300
              pickup or delivery orders, or $19.99/mo for unlimited orders. That gap only matters if
              the extra Bird tools are sitting unused.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">The Free plan runs out at 10 orders</h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Bird&apos;s Free plan includes 10 orders a month and 1 store location. Bird&apos;s
              pricing guide says an order counts when a fulfillment method is selected through Bird,
              and that choosing a date or time is not required for it to count. A shop that takes
              more than a handful of pickup or delivery orders in a month will leave that plan
              quickly.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              SlotPicker does not use a capped free plan. Every plan has a 14-day free trial, so you
              can set hours, place a test order, and see the date and time on the order before you
              pay. After the trial, you are on Starter or Growth.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">Customers pick a day, then forget to save it</h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              A picker that needs a separate Save step leaves orders with no time attached, and the
              shop finds out when the customer calls. SlotPicker saves as soon as the shopper picks.
              The cart keeps the method, the date, the time, and the pickup location or delivery ZIP,
              and those details show on the order.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              The shopper flow is short. They use the Pickup/Delivery icon toggle, tap a day on the
              7-day strip or open More dates, then tap a time. In admin, the live preview shows the
              widget while you change hours, so you can see the cart view before you publish it.
            </p>
          </article>
        </section>

        <section className="mt-16">
          <h2 className="sp-display text-3xl">Questions shops ask before they switch</h2>
          <div className="mt-6 grid gap-6">
            {faqs.map((faq) => (
              <div key={faq.q} className="border-b border-[#e4ddd3] pb-6">
                <h3 className="font-semibold text-[#1c1915]">{faq.q}</h3>
                <p className="mt-2 max-w-3xl text-[#6b645c]">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sp-card mt-16 p-6 sm:p-8">
          <h2 className="sp-display text-3xl">See the cart picker on a sample bakery cart</h2>
          <p className="mt-3 max-w-2xl text-[#6b645c]">
            See the cart picker with sample bakery orders. 14-day free trial on every plan, then
            $9.99/mo or $19.99/mo.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/demo" className="sp-btn">
              Try the live demo
            </Link>
            <Link href="/zapiet-alternative" className="sp-btn-secondary">
              Compare with Zapiet
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
