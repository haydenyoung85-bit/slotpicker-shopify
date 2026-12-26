import Link from "next/link";
import { ComparisonNav, SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";
import { WaitlistCta } from "@/components/WaitlistCta";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Shopify Florist Pickup & Delivery Date Picker | SlotPicker",
  description:
    "Florist pickup and local delivery dates on the Shopify cart. Black out Valentine's Day. 14-day free trial, then from $9.99/mo.",
  path: "/shopify-florist-delivery",
});

const rows = [
  [
    "Walk-in pickup and a local delivery route on the same shop",
    "Pickup/Delivery icon toggle on the cart. Pickup uses your pickup hours and locations. Local Delivery uses ZIP checks, so a shopper outside the area is not offered a delivery slot",
  ],
  ["Most bouquets are for the next few days", "7-day horizontal date strip"],
  ["A wedding or an anniversary booked weeks ahead", "More dates calendar, one tap from the strip"],
  [
    "Valentine's Day and Mother's Day, when you stop taking new deliveries",
    "Blackout dates for the days you are closed or sold out",
  ],
  [
    "One morning window gets every delivery",
    "Slot capacity caps on Growth. A full slot shows as Full and cannot be selected",
  ],
  [
    "Arrangements need lead time, and same-day orders stop at a set hour",
    "Prep time and a same-day cutoff, one setting for the whole store",
  ],
  [
    "Shoppers pick a day and never press Save",
    "Instant auto-save of method, date, time, and pickup location or delivery ZIP",
  ],
  [
    "You want to see the cart widget before you change the theme",
    "Live admin preview while you adjust hours and the widget",
  ],
  ["A heavy script on a photo-heavy flower catalog", "Storefront script under 10KB"],
  [
    "The driver list and the counter list for Saturday",
    "Upcoming orders grouped by day and slot, with pickup and delivery marked, plus order tags",
  ],
  ["A second pickup counter", "Multiple pickup locations on Growth"],
  [
    "Price for a small shop",
    "14-day free trial, then Starter $9.99/mo (up to 300 orders) or Growth $19.99/mo (unlimited orders)",
  ],
];

const faqs = [
  {
    q: "Can I block Valentine's Day and Mother's Day, and cap how many deliveries go out in one window?",
    a: "Yes for blackout dates on both paid plans. Add the dates you are closed or sold out, and those days are not offered. Slot capacity caps are on Growth. A slot that hits its cap shows as Full and cannot be selected. Starter does not include slot caps.",
  },
  {
    q: "Can I give custom arrangements a longer prep time than ready-made bouquets?",
    a: "Not per product. SlotPicker uses one store-level prep time and one same-day cutoff. If some arrangements need 48 hours, set the store prep time to that longer lead time, or keep product-level rules somewhere else. Ready-made bouquets will follow the same lead time.",
  },
  {
    q: "Will every order have a date if the customer uses Shop Pay?",
    a: "Not by itself. SlotPicker is a cart picker. It saves the method, date, time, and location or ZIP from the cart onto the order. It does not add checkout validation, so an accelerated checkout that skips the cart can skip the picker too. If every order must carry a date even then, you need a checkout check in addition to the cart picker.",
  },
  {
    q: "What does it cost?",
    a: "Every plan includes a 14-day free trial. After the trial, Starter is $9.99/mo for up to 300 pickup or delivery orders a month, including ZIP checks, prep time, same-day cutoff, blackout dates, and order tags. Growth is $19.99/mo for unlimited orders, multiple pickup locations, slot capacity caps, and priority support.",
  },
];

export default function ShopifyFloristDeliveryPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-sm font-semibold text-[#1f6b4a]">For florists</p>
        <h1 className="sp-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
          Valentine&apos;s orders pile onto one delivery window while the cooler is already full
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-[#6b645c]">
          A florist&apos;s cart that only takes a note will accept &quot;Saturday morning,
          please&quot; on a day you stopped taking deliveries on Thursday. SlotPicker puts Store
          Pickup or Local Delivery, a day, and a time on the cart. The choice saves itself onto the
          order. Black out the dates you cannot take, and on Growth a full slot shows as Full and
          cannot be selected. 14-day free trial on every plan. Starter is $9.99/mo for up to 300
          pickup or delivery orders a month. Growth is $19.99/mo for unlimited orders.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the live demo
          </Link>
          <Link href="/#pricing" className="sp-btn-secondary">
            See pricing
          </Link>
        </div>
        <ComparisonNav current="/shopify-florist-delivery" />
        <WaitlistCta sourcePage="/shopify-florist-delivery" compact defaultBusinessType="Florist" />

        <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start">
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd3]">
                  <th className="py-3 pr-4">Florist situation</th>
                  <th className="py-3">How SlotPicker handles it</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([situation, handling]) => (
                  <tr key={situation} className="border-b border-[#e4ddd3] align-top">
                    <td className="py-3 pr-4 font-medium">{situation}</td>
                    <td className="py-3 text-[#1c1915]">{handling}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              Valentine&apos;s Day and Mother&apos;s Day land on the same few windows
            </h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              The week of February 14, delivery requests bunch into the morning windows because that
              is when people want flowers at a desk or a door. If every order can still choose 9 to
              11, the van leaves overloaded and the afternoon sits empty. Mother&apos;s Day does the
              same thing a few months later.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Black out the dates you will not deliver or hand over. On Growth, set a capacity on
              each slot. When that slot reaches the cap, it shows as Full and the next shopper has to
              pick another time. Starter includes blackout dates, prep time, the same-day cutoff, ZIP
              checks, and order tags. Slot caps are a Growth feature.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">A same-day request after the cooler is spoken for</h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Someone orders at 3 p.m. for delivery tonight, for an arrangement that needed to be
              built that morning. Or the address is outside the ZIPs you drive. Either one turns into
              a refund or a call you did not want to make.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Set one store-level prep time and a same-day cutoff so later slots drop off once the
              cutoff passes. ZIP checks keep delivery times away from addresses you do not serve. If
              sympathy work can go out the same day and a custom piece needs two days, SlotPicker
              still uses the stricter prep time for the whole store. It does not set a separate
              cutoff per product.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">
              Pickup orders that get packed for the van, and delivery orders waiting at the counter
            </h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              When the method lives in an order note, a pickup bouquet can end up on the delivery
              route, and a delivery can sit at the counter because nobody saw &quot;deliver&quot; in
              the note. The customer finds out before you do.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              The Pickup/Delivery icon toggle makes the shopper choose Store Pickup or Local Delivery
              before the day and time. That choice saves with the slot. In admin, upcoming orders
              group by day and slot, with pickup and delivery marked, so the counter list and the
              driver list are split before the morning starts.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              This is a cart choice. SlotPicker does not add checkout validation. A shopper who pays
              with Shop Pay or Apple Pay from a button that skips the cart can skip the picker too.
            </p>
          </article>
        </section>

        <section className="mt-16">
          <h2 className="sp-display text-3xl">Florist questions</h2>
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
          <h2 className="sp-display text-3xl">See the cart picker, then start the trial</h2>
          <p className="mt-3 max-w-2xl text-[#6b645c]">
            See the cart picker, then install and use the 14-day free trial. Paid plans start at
            $9.99/mo.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/demo" className="sp-btn">
              Try the live demo
            </Link>
            <Link href="/#pricing" className="sp-btn-secondary">
              Homepage pricing
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#6b645c]">
            Also see the{" "}
            <Link
              href="/shopify-bakery-pickup"
              className="text-[#1f6b4a] underline-offset-2 hover:underline"
            >
              bakery pickup and delivery date picker
            </Link>{" "}
            and{" "}
            <Link
              href="/shopify-meal-prep-delivery"
              className="text-[#1f6b4a] underline-offset-2 hover:underline"
            >
              meal prep pickup and delivery windows
            </Link>
            .
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
