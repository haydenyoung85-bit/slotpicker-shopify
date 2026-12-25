import { MerchantDashboard } from "@/components/MerchantDashboard";

export async function EmbeddedAppHome({
  shop,
  idToken,
}: {
  shop: string;
  idToken?: string;
}) {
  const demo = !process.env.SHOPIFY_API_KEY || shop === "demo";
  const resolvedShop = demo ? "sweet-crust-bakery.myshopify.com" : shop;

  return (
    <MerchantDashboard
      shop={resolvedShop}
      demo={demo}
      initialIdToken={demo ? undefined : idToken}
    />
  );
}
