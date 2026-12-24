import Script from "next/script";
import { MerchantDashboard } from "@/components/MerchantDashboard";

export default async function EmbeddedAppPage({
  searchParams,
}: {
  searchParams: Promise<{ shop?: string; host?: string }>;
}) {
  const params = await searchParams;
  const shop = params.shop || "demo";
  const demo = !process.env.SHOPIFY_API_KEY || shop === "demo";
  const apiKey = process.env.SHOPIFY_API_KEY || process.env.NEXT_PUBLIC_SHOPIFY_API_KEY || "";

  return (
    <>
      {!demo && apiKey ? (
        <>
          <meta name="shopify-api-key" content={apiKey} />
          <Script src="https://cdn.shopify.com/shopifycloud/app-bridge.js" strategy="afterInteractive" />
        </>
      ) : null}
      <MerchantDashboard shop={demo ? "sweet-crust-bakery.myshopify.com" : shop} demo={demo} />
    </>
  );
}
