import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SlotPicker: Pickup & Delivery",
  description:
    "Local pickup and delivery scheduling for Shopify bakeries, florists, restaurants, and meal-prep shops.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const apiKey = process.env.SHOPIFY_API_KEY || process.env.NEXT_PUBLIC_SHOPIFY_API_KEY || "";

  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
