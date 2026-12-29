import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Shopify Delivery Time Slot Picker for Local Delivery",
  description:
    "Offer Shopify delivery time slots in your cart that match your local delivery runs. Set delivery ZIPs, blackout dates, and slot caps from $9.99/mo.",
  path: "/shopify-delivery-time-slot",
});

const stepRows = [
  [
    "Set delivery hours and ZIPs",
    "You",
    "Choose when you deliver and which ZIP codes you cover. Add a store-wide prep time and a same-day cutoff.",
  ],
  [
    "Choose Local Delivery",
    "Customer",
    "The customer uses the Pickup/Delivery icon toggle in the cart. A ZIP check keeps delivery slots from being offered outside your area.",
  ],
  [
    "Pick a date and a window",
    "Customer",
    "The customer taps a day on the 7-day strip or opens More dates, then picks a time slot. The choice saves instantly.",
  ],
  [
    "Plan the runs",
    "You",
    "Upcoming orders are grouped by day and slot in admin, with pickup and delivery marked.",
  ],
];

const weekRows = [
  ["Tuesday", "11 a.m. to 1 p.m.", "One mid-morning packing session, then one run"],
  [
    "Thursday",
    "11 a.m. to 1 p.m. and 3 p.m. to 5 p.m.",
    "Two runs, with time in between to restock",
  ],
  ["Saturday", "9 a.m. to 11 a.m.", "An early run before the store gets busy"],
  ["Sunday and Monday", "Closed", "Driver's days off"],
];

const faqs = [
  {
    q: "Can customers choose between pickup and delivery in the same cart?",
    a: "Yes. The Pickup/Delivery icon toggle on the cart switches between the two. The whole cart uses one method, one date, and one time.",
  },
  {
    q: "Is the delivery time saved to the Shopify order?",
    a: "Yes. The method, date, time, and delivery ZIP save automatically to the cart and appear on the order as a note attribute, along with an order tag.",
  },
  {
    q: "Can I set different delivery cutoffs for different products?",
    a: "No. SlotPicker uses one prep time for the store. If you need a separate cutoff for each product, or checks during Shopify checkout, you'll need a broader app. SlotPicker doesn't add checkout validation, and accelerated checkout buttons that skip the cart can bypass the picker.",
  },
  {
    q: "What's the price for delivery time slots?",
    a: "Starter is $9.99/mo for up to 300 pickup or delivery orders and includes ZIP checks, prep time, same-day cutoff, and blackout dates. Growth is $19.99/mo for unlimited orders and adds per-slot capacity caps. Both include a 14-day free trial.",
  },
];

export default function ShopifyDeliveryTimeSlotPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="sp-container py-14">
        <p className="text-sm font-semibold text-[#0F294A]">Delivery time slots</p>
        <h1 className="sp-display mt-3 max-w-3xl sp-hero-title">
          Give Shopify customers delivery time slots that match your driver runs
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-[#475569]">
          SlotPicker lets customers choose a local delivery date and time window in your cart. Set
          the windows around the hours your driver is on the road, starting at $9.99/mo.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the SlotPicker demo
          </Link>
        </div>

        <section className="mt-16 grid gap-4">
          <p className="max-w-3xl text-[#475569]">
            Your driver leaves at 11 a.m. and comes back at 2 p.m. Any order marked &quot;deliver
            afternoon&quot; could mean 12:30, or it could mean 5, and the customer who&apos;s home
            only until 1 won&apos;t know which.
          </p>
          <p className="max-w-3xl text-[#475569]">
            With Shopify delivery time slots, the customer chooses one of the windows you offer. You
            load the van knowing which stops belong to which run.
          </p>
        </section>

        <section className="mt-16">
          <h2 className="sp-display sp-h2">How delivery time slots work</h2>
          <div className="mt-8 min-w-0 overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE3EC]">
                  <th className="py-3 pr-4">Step</th>
                  <th className="py-3 pr-4">Who does it</th>
                  <th className="py-3">What happens</th>
                </tr>
              </thead>
              <tbody>
                {stepRows.map(([step, who, happens]) => (
                  <tr key={step} className="border-b border-[#DCE3EC] align-top">
                    <td className="py-3 pr-4 font-medium">{step}</td>
                    <td className="py-3 pr-4 text-[#0F172A]">{who}</td>
                    <td className="py-3 text-[#0F172A]">{happens}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-16">
          <h3 className="text-xl font-semibold text-[#0F172A]">A sample week of delivery windows</h3>
          <p className="mt-3 max-w-3xl text-[#475569]">
            Say you run deliveries yourself between other jobs. You might offer:
          </p>
          <div className="mt-6 min-w-0 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE3EC]">
                  <th className="py-3 pr-4">Day</th>
                  <th className="py-3 pr-4">Delivery windows</th>
                  <th className="py-3">Why</th>
                </tr>
              </thead>
              <tbody>
                {weekRows.map(([day, windows, why]) => (
                  <tr key={day} className="border-b border-[#DCE3EC] align-top">
                    <td className="py-3 pr-4 font-medium">{day}</td>
                    <td className="py-3 pr-4 text-[#0F172A]">{windows}</td>
                    <td className="py-3 text-[#0F172A]">{why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 max-w-3xl text-[#475569]">
            Wider windows give your driver room for traffic and parking. Narrower windows are easier
            for customers who need to be home. Start with the windows you can keep on a bad-traffic
            day, and watch the live admin preview as you change them.
          </p>
        </section>

        <section className="mt-16 grid gap-10">
          <h2 className="sp-display sp-h2">Where local delivery tends to fall apart</h2>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Too many stops in the same two hours
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              If your driver can make eight stops before lunch, the ninth order makes everyone late.
              On the Growth plan, set a slot cap. When that window fills up, customers see it marked
              Full and have to choose another time. Starter lets you close an entire day with a
              blackout date, which is useful when your driver is out.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              A delivery request from the far side of town
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              A single order outside your usual area can eat the time you&apos;d planned for every
              other stop. SlotPicker checks the customer&apos;s ZIP code and only offers delivery
              slots to ZIPs you cover. Customers outside those ZIPs can switch to pickup instead.
              SlotPicker doesn&apos;t calculate delivery rates or plan driving routes, so set your
              shipping and delivery rates separately in Shopify.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Orders placed after the van has left
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              If the same-day cutoff is too loose, an order can land after you&apos;ve packed the
              cooler and the driver has gone. Set one prep time for the whole store along with a
              same-day cutoff. That cutoff applies to every product, so if one item takes much longer
              to make, base the setting on what you can reliably deliver.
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
          <h2 className="sp-display sp-h2">Delivery examples by type of store</h2>
          <ul className="mt-6 grid max-w-3xl list-disc gap-3 pl-5 text-[#475569]">
            <li>
              See how{" "}
              <Link
                href="/shopify-florist-delivery"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                Shopify florist delivery
              </Link>{" "}
              handles Valentine&apos;s Day and Mother&apos;s Day rushes.
            </li>
            <li>
              Read about weekly{" "}
              <Link
                href="/shopify-meal-prep-delivery"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                Shopify meal prep delivery
              </Link>{" "}
              cutoffs.
            </li>
            <li>
              If you need route planning or delivery rates, see how SlotPicker compares as a{" "}
              <Link
                href="/zapiet-alternative"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                Zapiet alternative
              </Link>.

            </li>
          </ul>
        </section>

        <section className="sp-card mt-16 p-6 sm:p-8">
          <h2 className="sp-display sp-h2">See a delivery schedule before you build yours</h2>
          <p className="mt-3 max-w-2xl text-[#475569]">
            Open the demo, switch between pickup and delivery, and look at how the orders group by
            time slot.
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
