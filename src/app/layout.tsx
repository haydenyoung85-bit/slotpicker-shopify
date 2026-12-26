import type { Metadata } from "next";
import { Suspense } from "react";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SlotPicker: Pickup & Delivery",
    absolute: "SlotPicker: Pickup & Delivery",
  },
  description:
    "Local pickup and delivery scheduling for Shopify bakeries, florists, restaurants, and meal-prep shops. 14-day free trial, then Starter $9.99/mo or Growth $19.99/mo.",
  openGraph: {
    title: "SlotPicker: Pickup & Delivery",
    description:
      "Local pickup and delivery scheduling for Shopify bakeries, florists, restaurants, and meal-prep shops. 14-day free trial, then Starter $9.99/mo or Growth $19.99/mo.",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "SlotPicker: Pickup & Delivery",
    description:
      "Local pickup and delivery scheduling for Shopify bakeries, florists, restaurants, and meal-prep shops. 14-day free trial, then Starter $9.99/mo or Growth $19.99/mo.",
  },
  verification: {
    google: "g0f8C9L4Q5FgH6vweN7a04W4dB33eNSi1xeQ7WuUAig",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const apiKey = process.env.SHOPIFY_API_KEY || process.env.NEXT_PUBLIC_SHOPIFY_API_KEY || "";

  return (
    <html lang="en" className={`${sourceSans.variable} ${fraunces.variable} h-full antialiased`}>
      <head>
        {apiKey ? (
          <>
            <meta name="shopify-api-key" content={apiKey} />
            <Script
              src="https://cdn.shopify.com/shopifycloud/app-bridge.js"
              strategy="beforeInteractive"
            />
          </>
        ) : null}
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
