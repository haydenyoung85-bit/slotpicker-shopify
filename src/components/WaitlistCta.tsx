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
      <div className={compact ? "grid gap-5" : "mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start"}>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1f6b4a]">Early access</p>
          <h2 className={`sp-display mt-2 text-[#1c1915] ${compact ? "text-2xl" : "text-3xl"}`}>
            {compact
              ? "Join the early-access list"
              : "App Store installs are paused. Get on the list."}
          </h2>
          <p className="mt-3 max-w-2xl text-[#6b645c]">
            Shopify is finishing Partner identity verification, so public installs are locked for
            now. Leave a work email and we will write when SlotPicker is available to install.
            Meanwhile you can try the live demo. Every plan still starts with a 14-day free trial,
            then Starter is $9.99/mo or Growth is $19.99/mo.
          </p>
          <div className="mt-4">
            <Link href="/demo" className="sp-btn-secondary">
              Try the live demo
            </Link>
          </div>
        </div>
        <div className="min-w-0">
          <Suspense fallback={<p className="text-sm text-[#6b645c]">Loading the waitlist form…</p>}>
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
