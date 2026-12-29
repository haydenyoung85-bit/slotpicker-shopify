import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Shopify Pickup Scheduling for Your Store | SlotPicker",
  description:
    "Plan Shopify pickup scheduling around your prep time, staff hours, and closing days. Spread counter pickups across time slots. Plans from $9.99/mo.",
  path: "/shopify-pickup-scheduling",
});

const settingRows = [
  ["Orders need time to pack", "One store-level prep time and same-day cutoff", "Starter and Growth"],
  ["Store closed for a holiday", "Blackout dates", "Starter and Growth"],
  ["Only one person on the counter at noon", "Slot caps; full slots show as Full", "Growth"],
  ["Customers collect from more than one shop", "Multiple pickup locations", "Growth"],
  [
    "Staff need a list for the day",
    "Upcoming orders grouped by day and slot",
    "Starter and Growth",
  ],
];

const faqs = [
  {
    q: "What should I decide before setting up pickup scheduling?",
    a: "Decide which hours staff can hand off orders, how much prep time a typical order needs, when you stop taking same-day orders, and which upcoming days you're closed. If you use Growth, also decide how many orders each time slot can handle.",
  },
  {
    q: "Can I change my pickup schedule after customers start ordering?",
    a: "Yes. Edit your hours and blackout dates in SlotPicker admin and check the live preview. If a change affects orders customers already placed, review those orders and contact the customers.",
  },
  {
    q: "Does SlotPicker handle both scheduled pickups and local delivery?",
    a: "Yes. The same cart widget offers Store Pickup and Local Delivery through an icon toggle. Local Delivery also checks the customer's ZIP code. The storefront script is under 10KB.",
  },
  {
    q: "Which plan do I need for pickup scheduling?",
    a: "Starter is $9.99/mo and covers up to 300 orders, with prep time, a same-day cutoff, and blackout dates. Growth is $19.99/mo with unlimited orders, slot caps, and multiple pickup locations. You can try either plan with a 14-day free trial.",
  },
];

export default function ShopifyPickupSchedulingPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="sp-container py-14">
        <p className="text-sm font-semibold text-[#0F294A]">Pickup scheduling</p>
        <h1 className="sp-display mt-3 max-w-3xl sp-hero-title">
          Schedule Shopify pickups around the people working your counter
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-[#475569]">
          SlotPicker ties your online pickup orders to your store hours, prep time, and closing
          days. Growth adds limits on how many orders each time slot can take. Plans start at
          $9.99/mo.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the SlotPicker demo
          </Link>
        </div>

        <section className="mt-16 grid gap-4">
          <p className="max-w-3xl text-[#475569]">
            It&apos;s 4:50 p.m., one person is on the register, and six customers just walked in for
            online orders. Each of them picked &quot;sometime today&quot; because your cart never
            offered anything more specific.
          </p>
          <p className="max-w-3xl text-[#475569]">
            Shopify pickup scheduling is mostly about deciding how your week should run before
            customers start ordering. Here&apos;s how to set that up and stick to it.
          </p>
        </section>

        <section className="mt-16 grid gap-10">
          <h2 className="sp-display sp-h2">Setting up a pickup schedule</h2>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Start with the hours you can hand off orders
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              Your store might be open from 8 a.m. to 6 p.m., but that doesn&apos;t mean every hour
              works for pickups. Start pickups a little after opening if staff pack orders first
              thing, and stop pickups a little before closing so the last customer doesn&apos;t keep
              you late. Enter those pickup hours in SlotPicker and use the live admin preview to see
              the cart as customers will see it.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">Work backward from your prep time</h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              Set one store-wide prep time and a same-day cutoff. For example, a butcher that
              portions orders the day before might stop same-day orders entirely and require
              overnight prep. A bike shop that just pulls accessories off a shelf could allow pickups
              later the same day.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Plan for days you&apos;re closed or short-staffed
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              Add blackout dates for holidays, inventory days, and days when half the crew is out. If
              only one particular hour is a problem, use a slot cap on Growth instead of closing the
              whole day.
            </p>
            <div className="mt-6 min-w-0 overflow-x-auto">
              <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#DCE3EC]">
                    <th className="py-3 pr-4">Situation at the store</th>
                    <th className="py-3 pr-4">SlotPicker setting</th>
                    <th className="py-3">Plan</th>
                  </tr>
                </thead>
                <tbody>
                  {settingRows.map(([situation, setting, plan]) => (
                    <tr key={situation} className="border-b border-[#DCE3EC] align-top">
                      <td className="py-3 pr-4 font-medium">{situation}</td>
                      <td className="py-3 pr-4 text-[#0F172A]">{setting}</td>
                      <td className="py-3 text-[#0F172A]">{plan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Hand the day&apos;s list to whoever opens
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              On the morning shift, open upcoming orders in SlotPicker admin. They&apos;re grouped by
              day and time slot, and each Shopify order carries a note attribute and a tag. Your
              staff can pack the early slots first without scrolling through every order in Shopify.
            </p>
          </article>
        </section>

        <section className="mt-16 grid gap-10">
          <h2 className="sp-display sp-h2">The scheduling problems that show up midweek</h2>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Online orders pile up at the same hour as walk-ins
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              Customers naturally choose the convenient times, like lunch or right after work, which
              are often your busiest walk-in hours too. Set a lower cap on those slots in Growth.
              Once a slot is full, the cart shows the customer other times, including the next days
              on the 7-day strip and later dates in More dates.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              The closing day nobody remembered to enter
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              You text the team that Monday is a holiday, but the website keeps taking orders. Put
              every known closure into SlotPicker at the start of each season. If a few orders
              already came in for that day, contact those customers directly to arrange a new pickup
              time.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Customers waiting at the counter while their order waits for the driver
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              When a customer uses the Pickup/Delivery toggle, the order records which one they
              chose. Keep pickup orders on one shelf and delivery orders in another, and pack from
              the grouped list. Watch for orders that arrive without a time. SlotPicker works on the
              cart and has no checkout validation, so a customer who uses an accelerated checkout
              button straight from a product page can skip it.
            </p>
          </article>
        </section>

        <section className="mt-16">
          <h2 className="sp-display sp-h2">FAQs</h2>
          <div className="mt-6 grid gap-6">
            {faqs.map((faq) => (
              <div key={faq.q} className="border-b border-[#DCE3EC] pb-6">
                <h3 className="font-semibold text-[#0F172A]">{faq.q}</h3>
                <p className="mt-2 max-w-3xl text-[#475569]">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="sp-display sp-h2">Related pickup setups</h2>
          <ul className="mt-6 grid max-w-3xl list-disc gap-3 pl-5 text-[#475569]">
            <li>
              If you also deliver, see how{" "}
              <Link
                href="/shopify-florist-delivery"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                Shopify florist delivery
              </Link>{" "}
              separates pickup and delivery orders.
            </li>
            <li>
              If you run a food or flower shop, see the{" "}
              <Link
                href="/shopify-bakery-pickup"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                bakery and florist pickup setup
              </Link>.

            </li>
            <li>
              Still comparing apps? Read the{" "}
              <Link
                href="/bird-alternative"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                Bird Pickup & Delivery comparison
              </Link>.

            </li>
          </ul>
        </section>

        <section className="sp-card mt-16 p-6 sm:p-8">
          <h2 className="sp-display sp-h2">Change the hours and watch the cart change</h2>
          <p className="mt-3 max-w-2xl text-[#475569]">
            The live demo uses sample bakery data. Open it to see the admin settings, the cart
            preview, and a day&apos;s orders grouped by slot.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/demo" className="sp-btn">
              Open the live demo
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
