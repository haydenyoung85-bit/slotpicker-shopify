import Link from "next/link";
import { ComparisonNav, SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";
import { WaitlistCta } from "@/components/WaitlistCta";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Shopify Meal Prep Pickup & Delivery Date Picker | SlotPicker",
  description:
    "Weekly meal prep pickup and delivery windows on the Shopify cart, with a prep cutoff and blackout days. 14-day free trial, then from $9.99/mo.",
  path: "/shopify-meal-prep-delivery",
});

const rows = [
  [
    "Customers collect at the kitchen, and others want a local drop",
    "Pickup/Delivery icon toggle. Pickup uses your pickup hours and locations. Local Delivery uses ZIP checks",
  ],
  [
    "The menu runs on a weekly cycle, often a Sunday drop and a Wednesday drop",
    "7-day horizontal date strip, so this week's windows are visible without opening a full calendar",
  ],
  ["Someone orders for a later week", "More dates calendar"],
  [
    "Orders after the prep cutoff should not get this week's drop",
    "Prep time and a same-day cutoff, set once for the store, so slots that are too soon drop off",
  ],
  ["A cook day, or a week you are closed", "Blackout dates"],
  [
    "One drop window fills past what the kitchen packed",
    "Slot capacity caps on Growth. A full slot shows as Full and cannot be selected",
  ],
  [
    "Customers choose a window and forget to save",
    "Instant auto-save of method, date, time, and pickup location or delivery ZIP",
  ],
  ["You want to check the cart widget before publishing hours", "Live admin preview"],
  ["Script weight on the storefront", "Storefront script under 10KB"],
  [
    "Packing Sunday's bags separately from Wednesday's",
    "Upcoming orders grouped by day and slot, with pickup and delivery marked, plus order tags",
  ],
  ["A second pickup spot", "Multiple pickup locations on Growth"],
  [
    "Price for a small kitchen",
    "14-day free trial, then Starter $9.99/mo (up to 300 orders) or Growth $19.99/mo (unlimited orders)",
  ],
];

const faqs = [
  {
    q: "Can I close ordering for this week's Sunday drop after my prep cutoff?",
    a: "You can stop offering windows that are too soon. Set the store prep time and the same-day cutoff, and black out days you do not drop or hand over. The cutoff is one store-level rule. It is not a separate cutoff for each menu item.",
  },
  {
    q: "Can customers pick Sunday or Wednesday, and a later week?",
    a: "Yes. The 7-day strip shows the near dates, which covers this week's drops for most orders. More dates opens the calendar for a later week. You control which days are available with your hours and blackout dates.",
  },
  {
    q: "Will a Shop Pay order from the product page still include the drop day?",
    a: "Not by itself. SlotPicker is a cart picker. It saves the method, date, time, and location or ZIP from the cart onto the order. It does not add checkout validation, so an accelerated checkout that skips the cart can skip the picker too.",
  },
  {
    q: "What does it cost?",
    a: "Every plan includes a 14-day free trial. After the trial, Starter is $9.99/mo for up to 300 pickup or delivery orders a month, including ZIP checks, prep time, same-day cutoff, blackout dates, and order tags. Growth is $19.99/mo for unlimited orders, multiple pickup locations, slot capacity caps, and priority support.",
  },
];

export default function ShopifyMealPrepDeliveryPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-sm font-semibold text-[#1f6b4a]">For meal-prep kitchens</p>
        <h1 className="sp-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
          Thursday&apos;s prep list is already printed, and a Friday order still asks for Sunday
          delivery
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-[#6b645c]">
          A weekly meal-prep kitchen cooks to a cutoff. Orders that arrive after it, or that never
          say pickup versus delivery, land on the wrong drop day. SlotPicker lets the customer choose
          Store Pickup or Local Delivery on the cart, tap a day on the 7-day strip, and pick a
          window. The choice saves itself onto the order. 14-day free trial on every plan. Starter is
          $9.99/mo for up to 300 pickup or delivery orders a month. Growth is $19.99/mo for unlimited
          orders.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the live demo
          </Link>
          <Link href="/#pricing" className="sp-btn-secondary">
            See pricing
          </Link>
        </div>
        <ComparisonNav current="/shopify-meal-prep-delivery" />
        <WaitlistCta
          sourcePage="/shopify-meal-prep-delivery"
          compact
          defaultBusinessType="Meal Prep / Kitchen"
        />

        <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start">
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd3]">
                  <th className="py-3 pr-4">Meal-prep kitchen situation</th>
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
            <h2 className="sp-display text-3xl">Late orders that slip past the prep cutoff</h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              The kitchen buys and cooks for the orders it already has. An order placed Friday night
              for Sunday delivery, after the cutoff, is food you did not plan to make. Someone then
              has to message the customer and move them to the next drop.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Set the store prep time and the same-day cutoff so windows that are too soon are no
              longer offered. Black out cook days or closed days. This is one prep time for the
              store. If a family tray needs two days and a single bowl can go out tomorrow,
              SlotPicker applies the stricter store-level prep time to both. It does not set a cutoff
              per product.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">Sunday and Wednesday drops mixed into one list</h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Two drop days a week only works if the bags are packed by day and window. When the day
              is buried in order notes, Sunday&apos;s deliveries and Wednesday&apos;s pickups get
              sorted by hand, often the night before.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              Upcoming orders in admin group by day and slot, with pickup and delivery marked. Order
              tags carry the slot onto the Shopify order, so the Sunday list and the Wednesday list
              can be pulled apart before packing starts. On Growth, a slot cap stops a drop window
              from taking more orders than you packed for. A full slot shows as Full and cannot be
              selected.
            </p>
          </article>
          <article>
            <h2 className="sp-display text-3xl">
              Customers who never say whether they are picking up or getting a delivery
            </h2>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              A meal-prep order with a day but no method is still a guess. The bag might be waiting
              at the kitchen while the customer expects a drop, or sitting on a route when they
              planned to collect it.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              The Pickup/Delivery icon toggle asks for the method on the cart, then the day, then the
              time. Pickup uses your pickup hours. Delivery uses ZIP checks, so an address outside
              the drop area is not offered a delivery slot. The method saves with the date and time.
            </p>
            <p className="mt-3 max-w-3xl text-[#6b645c]">
              SlotPicker is a cart picker. It does not add checkout validation. If a customer pays
              with an accelerated checkout button that skips the cart, they can skip the picker too.
            </p>
          </article>
        </section>

        <section className="mt-16">
          <h2 className="sp-display text-3xl">Meal-prep questions</h2>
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
          <h2 className="sp-display text-3xl">Open the demo, then start the trial</h2>
          <p className="mt-3 max-w-2xl text-[#6b645c]">
            Open the demo, then install and use the 14-day free trial. Paid plans start at $9.99/mo.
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
            and the{" "}
            <Link
              href="/shopify-florist-delivery"
              className="text-[#1f6b4a] underline-offset-2 hover:underline"
            >
              florist pickup and delivery date picker
            </Link>
            .
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
