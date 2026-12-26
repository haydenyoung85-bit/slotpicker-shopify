import { Suspense } from "react";
import Link from "next/link";
import { WaitlistForm } from "@/components/WaitlistForm";
import type { BusinessType } from "@/lib/waitlist";

export function WaitlistCta({
  sourcePage,
  compact = false,
  defaultBusinessType,
}: {
  sourcePage: string;
  compact?: boolean;
  defaultBusinessType?: BusinessType;
}) {
  return (
    <section
      id={compact ? undefined : "waitlist"}
      className={compact ? "sp-card mt-12 p-5 sm:p-6" : "bg-[#fffdf9] py-16"}
    >
      <div
        className={
          compact
            ? "grid gap-5"
            : "sp-container grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start"
        }
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1f6b4a]">Early access</p>
          <h2 className={`sp-display mt-2 text-[#1c1915] ${compact ? "text-2xl" : ""}`}>
            {compact ? "Reserve your founding spot" : "Reserve your founding spot"}
          </h2>
          <p className="sp-copy mt-3">
            Shopify Partner verification is wrapping up. Early-access shops get first-wave install
            links and hands-on setup help. Every plan starts with a 14-day free trial, then Starter
            is $9.99/mo or Growth is $19.99/mo.
          </p>
          <div className="mt-4">
            <Link href="/demo" className="sp-btn-secondary">
              Try live demo
            </Link>
          </div>
        </div>
        <div className="min-w-0">
          <Suspense fallback={<p className="text-sm text-[#5e574f]">Loading the waitlist form…</p>}>
            <WaitlistForm
              sourcePage={sourcePage}
              compact={compact}
              defaultBusinessType={defaultBusinessType}
            />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
