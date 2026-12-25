import { EmbeddedAppHome } from "@/components/EmbeddedAppHome";

export const dynamic = "force-dynamic";

export default async function EmbeddedAppPage({
  searchParams,
}: {
  searchParams: Promise<{ shop?: string; host?: string; id_token?: string }>;
}) {
  const params = await searchParams;
  const shop = params.shop || "demo";
  return <EmbeddedAppHome shop={shop} idToken={params.id_token} />;
}
