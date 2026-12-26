import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Waitlist stats | SlotPicker",
  robots: { index: false, follow: false },
};

export default function InternalStatsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
