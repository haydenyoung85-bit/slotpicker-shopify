import { MerchantDashboard } from "@/components/MerchantDashboard";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Live admin demo | SlotPicker",
  description:
    "Open the SlotPicker admin demo with Sweet Crust Bakery sample data. 14-day free trial on every plan, then Starter $9.99/mo or Growth $19.99/mo.",
  path: "/demo",
});

export default function DemoPage() {
  return <MerchantDashboard shop="sweet-crust-bakery.myshopify.com" demo />;
}
