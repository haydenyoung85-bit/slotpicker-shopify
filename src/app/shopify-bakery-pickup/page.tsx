import Link from "next/link";
import { ComparisonNav, SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";
import { WaitlistCta } from "@/components/WaitlistCta";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Shopify Bakery Pickup & Delivery Date Picker | SlotPicker",
  description:
    "Let bakery and florist customers pick a pickup or delivery day and time on the Shopify cart. 14-day free trial, then Starter $9.99/mo or Growth $19.99/mo.",
  path: "/shopify-bakery-pickup",
});

const rows = [
  [
    "Saturday pickup and a weekday delivery on the same store",
    "Pickup/Delivery icon toggle. Pickup uses your pickup hours and locations. Delivery uses ZIP checks",
  ],
  ["Most orders are for the next few days", "7-day horizontal date strip for the near dates"],
  [
    "Wedding cakes and holiday flowers booked further out",
    "More dates calendar, one tap from the strip",
  ],
  [
    "Dough needs lead time, and same-day orders stop at a set hour",
    "Prep time and a same-day cutoff, set once for the store",
  ],
  ["Closed Mondays, or sold out for a holiday", "Blackout dates"],
  [
    "Customers forget to press Save",
    "Instant auto-save. The cart keeps method, date, time, and location or ZIP",
  ],
  [
    "Owner wants to see the cart widget before changing the theme",
    "Live admin preview while hours and the widget are adjusted",
  ],
  ["A heavy app script on the cart", "Storefront script under 10KB"],
  [
    "Morning bake list and afternoon delivery run",
    "Upcoming orders grouped by day and slot, with pickup and delivery marked",
  ],
  [
    "Too many orders in one slot",
    "Slot capacity caps on Growth. A full slot shows as Full and cannot be selected",
  ],
  ["Second pickup location", "Multiple pickup locations on Growth"],
  [
    "Price a small shop can keep",
    "14-day free trial, then Starter $9.99/mo (up to 300 orders) or Growth $19.99/mo (unlimited orders)",
  ],
];

const faqs = [
  {
    q: "Does this work for both pickup and local delivery?",
    a: "Yes. Customers switch with the Pickup/Delivery icon toggle. Pickup follows your pickup hours and locations. Local Delivery uses ZIP checks. Both can use prep time, a same-day cutoff, and blackout dates.",
  },
  {
    q: "Can customers order for a date more than a week away?",
    a: "Yes. The 7-day strip covers the near dates, which is what most pickup orders use. Further-out dates are in the More dates calendar.",
  },
  {
    q: "Will the date be required if a customer pays with Shop Pay from the product page?",
    a: "Not by itself. SlotPicker is a cart picker. It saves the method, date, time, and location or ZIP from the cart onto the order. It does not add checkout validation, so an accelerated checkout that skips the cart can skip the picker too.",
  },
  {
    q: "What does it cost?",
    a: "Every plan includes a 14-day free trial. After the trial, Starter is $9.99/mo for up to 300 pickup or delivery orders a month, including ZIP checks, prep time, same-day cutoff, blackout dates, and order tags. Growth is $19.99/mo for unlimited orders, multiple pickup locations, slot capacity caps, and priority support.",
  },
];

export default function ShopifyBakeryPickupPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-sm font-semibold text-[#1f6b4a]">For bakeries and florists</p>
        <h1 className="sp-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
          A pickup and delivery date picker for Shopify bakeries and florists
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-[#6b645c]">
          Customers choose Store Pickup or Local Delivery on the cart, tap a day on a 7-day strip,
          and pick a time. The choice saves itself and shows on the order, so the bench and the
          driver are working from the same day and slot. 14-day free trial on every plan. Starter is
          $9.99/mo for up to 300 pickup or delivery orders a month. Growth is $19.99/mo for unlimited
          orders.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the live demo
          </Link>
          <Link href="/support" className="sp-btn-secondary">
            Read the setup guide
          </Link>
        </div>
        <ComparisonNav current="/shopify-bakery-pickup" />
        <WaitlistCta sourcePage="/shopify-bakery-pickup" compact defaultBusinessType="Bakery" />

        <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start">
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd3]">
                  <th className="py-3 pr-4">What the shop needs</th>
                  <th className="py-3">How SlotPicker handles it</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([need, handling]) => (
                  <tr key={need} className="border-b border-[#e4ddd3] align-top">
                    <td className="py-3 pr-4 font-medium">{need}</td>
                    <td className="py-3 text-[#1c1915]">{handling}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="sp-hero-cart">
            <header>
              <strong>Sweet Crust Bakery</strong>
              <span>Cart preview</span>
            </header>
            <StorefrontPreview />
          </div>
        </section>

        <section className="mt-16 grid gap-10">
          <article>
            <h2 className="sp-display text-3xl">Order notes that say &quot;sometime Saturday&quot;</h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              A cake order with &quot;Saturday afternoon&quot; in the notes is not a schedule.
              Someone has to message the customer, guess a window, and hope the note was read before
              the bake started. On a busy weekend that back-and-forth is the job.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              SlotPicker asks for the choice on the cart. The customer picks Store Pickup or Local
              Delivery, taps a day, and taps a time. Because the choice auto-saves, there is no
              second button to miss. The order shows the method, date, time, and pickup location or
              delivery ZIP.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">
              Same-day orders that arrive after the dough is already spoken for
            </h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              A bakery can take a same-day order at 2 p.m. for a loaf that needed to be in the oven
              that morning. A florist can get a delivery request for a ZIP outside the route. Both
              become refunds or awkward calls.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Set prep time and a same-day cutoff so later slots drop off once the cutoff passes.
              Black out days you are closed or already full. ZIP checks keep delivery slots away from
              shoppers outside the area you serve. These rules are store-level. If one product needs
              48 hours and another can go out the same day, SlotPicker uses the stricter prep time
              for the store. It does not set a separate cutoff per product.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">
              A weekend list split across notes, tags, and texts
            </h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              By Friday the pickup list is in order notes, a text thread, and someone&apos;s memory.
              Florists have the same problem on Valentine&apos;s Day and Mother&apos;s Day, when
              delivery windows stack up.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              In admin, upcoming orders group by day and slot, with pickup and delivery marked. You
              set the hours once, and the live admin preview shows the storefront widget while you
              adjust it. Growth adds slot capacity caps, so a slot that is full shows as Full and
              cannot be selected, and it supports multiple pickup locations.
            </p>
          </article>
        </section>

        <section className="mt-16">
          <h2 className="sp-display text-3xl">Bakery and florist questions</h2>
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
          <h2 className="sp-display text-3xl">Try the picker with sample bakery orders</h2>
          <p className="mt-3 max-w-2xl text-[#6b645c]">
            Open the admin demo with sample bakery data, or install and use the 14-day free trial.
            Paid plans start at $9.99/mo.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/demo" className="sp-btn">
              Try the live demo
            </Link>
            <Link href="/bird-alternative" className="sp-btn-secondary">
              Compare with Bird
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#6b645c]">
            Also see the{" "}
            <Link
              href="/shopify-florist-delivery"
              className="text-[#1f6b4a] underline-offset-2 hover:underline"
            >
              florist pickup and delivery date picker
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
