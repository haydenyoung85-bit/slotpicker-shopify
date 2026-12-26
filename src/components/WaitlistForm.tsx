"use client";

import { FormEvent, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { BUSINESS_TYPES, type BusinessType } from "@/lib/waitlist";

type WaitlistFormProps = {
  sourcePage?: string;
  compact?: boolean;
  defaultBusinessType?: BusinessType;
};

export function WaitlistForm({
  sourcePage,
  compact = false,
  defaultBusinessType = "Bakery",
}: WaitlistFormProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>(defaultBusinessType);
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "duplicate" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  const attribution = useMemo(
    () => ({
      sourcePage: sourcePage || pathname || "/",
      utmSource: searchParams.get("utm_source") ?? "",
      utmCampaign: searchParams.get("utm_campaign") ?? "",
    }),
    [pathname, searchParams, sourcePage],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          storeUrl,
          businessType,
          company,
          ...attribution,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        alreadyOnList?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Could not join the list. Try again.");
        return;
      }

      setStatus(data.alreadyOnList ? "duplicate" : "success");
      setMessage(
        data.message ||
          (data.alreadyOnList
            ? "You're already on the early-access list!"
            : "You're on the early-access list."),
      );
    } catch {
      setStatus("error");
      setMessage("Could not join the list. Try again.");
    }
  }

  if (status === "success" || status === "duplicate") {
    return (
      <div className="rounded-[14px] border border-[#cfe3d6] bg-[#f6fbf8] px-4 py-4 text-[#0c5132]">
        <p className="font-semibold">{message}</p>
        <p className="mt-1 text-sm text-[#3d6b54]">
          You can still try the live demo while App Store installs are paused.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-3"}>
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-[#1c1915]">Work email</span>
          <input
            className="sp-input"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@bakery.com"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-[#1c1915]">Business type</span>
          <select
            className="sp-select"
            name="businessType"
            value={businessType}
            onChange={(event) => setBusinessType(event.target.value as BusinessType)}
          >
            {BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-[#1c1915]">
          Shopify store or agency URL <span className="font-normal text-[#6b645c]">(optional)</span>
        </span>
        <input
          className="sp-input"
          type="text"
          name="storeUrl"
          inputMode="url"
          autoComplete="url"
          value={storeUrl}
          onChange={(event) => setStoreUrl(event.target.value)}
          placeholder="your-shop.myshopify.com"
        />
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Company
          <input
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </label>
      </div>
      <input type="hidden" name="sourcePage" value={attribution.sourcePage} />
      <input type="hidden" name="utmSource" value={attribution.utmSource} />
      <input type="hidden" name="utmCampaign" value={attribution.utmCampaign} />
      <div className="flex flex-wrap items-center gap-3">
        <button className="sp-btn" type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Joining..." : "Join the early-access list"}
        </button>
        <p className="text-sm text-[#6b645c]">We only use this to email you when installs reopen.</p>
      </div>
      {status === "error" ? <p className="text-sm text-[#8e1f0b]">{message}</p> : null}
    </form>
  );
}
