import Script from "next/script";
import { MerchantDashboard } from "@/components/MerchantDashboard";
import { OAuthBounce } from "@/components/OAuthBounce";
import { getAccessToken } from "@/lib/storage";

export async function EmbeddedAppHome({ shop }: { shop: string }) {
  const demo = !process.env.SHOPIFY_API_KEY || shop === "demo";
  const apiKey = process.env.SHOPIFY_API_KEY || process.env.NEXT_PUBLIC_SHOPIFY_API_KEY || "";
  const resolvedShop = demo ? "sweet-crust-bakery.myshopify.com" : shop;

  if (!demo) {
    const token = await getAccessToken(resolvedShop);
    if (!token) {
      return <OAuthBounce shop={resolvedShop} />;
    }
  }

  return (
    <>
      {!demo && apiKey ? (
        <>
          <meta name="shopify-api-key" content={apiKey} />
          <Script
            src="https://cdn.shopify.com/shopifycloud/app-bridge.js"
            strategy="afterInteractive"
          />
        </>
      ) : null}
      <MerchantDashboard shop={resolvedShop} demo={demo} />
    </>
  );
}
