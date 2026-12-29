import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Shopify Local Pickup Date Picker for Your Cart | SlotPicker",
  description:
    "Add a Shopify local pickup date picker to your cart. Customers choose an open day and time, and their choice saves to the order. From $9.99/mo.",
  path: "/shopify-local-pickup-date-picker",
});

const needRows = [
  ["Pick up later this week", "7-day horizontal date strip with the upcoming days"],
  ["Pick up for an event next month", "More dates calendar"],
  ["Switch from pickup to local delivery", "Pickup/Delivery icon toggle"],
  ["Change the day before paying", "Tap another day. The new choice saves on its own"],
];

const faqs = [
  {
    q: "Can I add a local pickup date picker to Shopify without editing theme code?",
    a: "Yes, on an Online Store 2.0 theme. Configure your pickup hours and blackout dates in SlotPicker, then enable the app embed in the theme editor. You can also add the optional cart block to your cart template.",
  },
  {
    q: "Can customers choose a pickup date more than seven days away?",
    a: "Yes. The 7-day strip shows the nearest days. More dates opens a calendar for later dates.",
  },
  {
    q: "Does the picker work if a customer checks out with Shop Pay from a product page?",
    a: "It may not. SlotPicker sits on the cart and does not add checkout validation. Shop Pay, Apple Pay, and other accelerated checkout buttons that skip the cart can also skip the date picker. Check incoming orders for any that arrive without a date.",
  },
  {
    q: "How much does SlotPicker cost?",
    a: "Starter is $9.99/mo for up to 300 orders. Growth is $19.99/mo for unlimited orders and adds slot caps, so a full time slot shows as Full, plus multiple pickup locations. Both plans start with a 14-day free trial.",
  },
];

export default function ShopifyLocalPickupDatePickerPage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="sp-container py-14">
        <p className="text-sm font-semibold text-[#0F294A]">Local pickup date picker</p>
        <h1 className="sp-display mt-3 max-w-3xl sp-hero-title">
          Let customers pick a local pickup date right in your Shopify cart
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-[#475569]">
          SlotPicker adds a pickup date picker to your Shopify cart, so customers choose from the
          days you&apos;re actually open. Starter is $9.99/mo for up to 300 orders, after a 14-day
          free trial.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the SlotPicker demo
          </Link>
        </div>

        <section className="mt-16 grid gap-4">
          <p className="max-w-3xl text-[#475569]">
            Two of your pickup orders say &quot;tomorrow&quot; and &quot;this weekend.&quot; The
            third has no pickup note at all. Now you&apos;re emailing customers to ask which day they
            meant, and your staff is holding the bags until someone answers.
          </p>
          <p className="max-w-3xl text-[#475569]">
            A Shopify local pickup date picker replaces that guesswork with a specific day and time.
            The customer picks it in the cart, and you read it on the order.
          </p>
        </section>

        <section className="mt-16">
          <h2 className="sp-display sp-h2">How the pickup date picker works</h2>
          <ol className="mt-6 grid max-w-3xl list-decimal gap-4 pl-5 text-[#475569]">
            <li>
              <strong className="text-[#0F172A]">Set your pickup days and hours.</strong> Enter the
              hours your counter is open for pickups. Add blackout dates for holidays, vacations, or
              any day you don&apos;t want to hand off orders.
            </li>
            <li>
              <strong className="text-[#0F172A]">The customer chooses a day.</strong> The cart shows
              a horizontal strip of seven days. If the customer needs a later date, More dates opens
              a calendar.
            </li>
            <li>
              <strong className="text-[#0F172A]">The customer chooses a time and checks out.</strong>{" "}
              The selection saves instantly, and the pickup date and time are written onto the
              Shopify order.
            </li>
          </ol>
          <div className="mt-8 min-w-0 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE3EC]">
                  <th className="py-3 pr-4">What the customer needs</th>
                  <th className="py-3">What they see in the cart</th>
                </tr>
              </thead>
              <tbody>
                {needRows.map(([need, shown]) => (
                  <tr key={need} className="border-b border-[#DCE3EC] align-top">
                    <td className="py-3 pr-4 font-medium">{need}</td>
                    <td className="py-3 text-[#0F172A]">{shown}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 max-w-3xl text-[#475569]">
            Before turning it on, check the live admin preview to see how the picker will look to
            customers. The storefront script is under 10KB. Setup uses the Theme App Extension on
            Online Store 2.0 themes; the{" "}
            <Link href="/support" className="text-[#0F294A] underline-offset-2 hover:underline">
              setup guide
            </Link>{" "}
            walks through it.
          </p>
        </section>

        <section className="mt-16 grid gap-10">
          <h2 className="sp-display sp-h2">
            Pickup orders that go wrong before they reach your counter
          </h2>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              The customer wrote &quot;Friday,&quot; but you&apos;re closed Fridays
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              An order notes box lets people type any day they like. Then you have to ask for a
              different one. With SlotPicker, you set the pickup days ahead of time, and blackout
              dates take closed days off the customer&apos;s choices. If you close for a long
              weekend, add those dates before the orders come in.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Someone wants to collect the order for a birthday three weeks out
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              Some pickups are for a party, a reunion, or a trip home. The customer knows the date
              now and wants to order now. The 7-day strip handles everyday orders, and More dates
              lets the customer scroll ahead on a calendar. If the order needs time to prepare, set
              one prep time for your whole store so customers can&apos;t choose a day that&apos;s too
              soon.
            </p>
          </article>
          <article>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              The date was chosen, but it never made it to the order
            </h3>
            <p className="mt-3 max-w-3xl text-[#475569]">
              If a picker has a separate Save button, customers can pick a date and forget to press
              it. SlotPicker saves the method, date, and time as soon as the customer chooses. You
              can confirm a test order in Shopify by checking the note attribute on the order.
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
          <h2 className="sp-display sp-h2">More on pickup and delivery dates</h2>
          <ul className="mt-6 grid max-w-3xl list-disc gap-3 pl-5 text-[#475569]">
            <li>
              Compare SlotPicker with{" "}
              <Link
                href="/bird-alternative"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                Bird Pickup & Delivery
              </Link>{" "}
              if you&apos;re weighing a cart picker against a larger pickup app.
            </li>
            <li>
              See how a{" "}
              <Link
                href="/shopify-bakery-pickup"
                className="text-[#0F294A] underline-offset-2 hover:underline"
              >
                Shopify bakery pickup and delivery
              </Link>{" "}
              schedule handles same-day orders.
            </li>
            <li>
              If you&apos;re comparing pickup apps, read about SlotPicker as a{" "}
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
          <h2 className="sp-display sp-h2">See the pickup date picker before you set it up</h2>
          <p className="mt-3 max-w-2xl text-[#475569]">
            Open the live demo to look at the admin settings and the cart preview with sample bakery
            data.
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
