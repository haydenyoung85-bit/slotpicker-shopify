"use client";

import { FormEvent, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { BUSINESS_TYPES, type BusinessType } from "@/lib/waitlist";

type WaitlistFormProps = {
  sourcePage?: string;
  compact?: boolean;
  defaultBusinessType?: BusinessType;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WaitlistForm({
  sourcePage,
  compact = false,
  defaultBusinessType = "Bakery",
}: WaitlistFormProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan");
  const reservedPlan = plan === "growth" ? "Growth" : plan === "starter" ? "Starter" : "";
  const [email, setEmail] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>(defaultBusinessType);
  const [company, setCompany] = useState("");
  const [emailError, setEmailError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "duplicate" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  const attribution = useMemo(
    () => ({
      sourcePage: sourcePage || pathname || "/",
      utmSource: searchParams.get("utm_source") ?? "",
      utmCampaign: reservedPlan
        ? `plan-${reservedPlan.toLowerCase()}`
        : (searchParams.get("utm_campaign") ?? ""),
    }),
    [pathname, reservedPlan, searchParams, sourcePage],
  );

  function validateEmail(value: string) {
    if (!value.trim()) return "Enter a work email.";
    if (!EMAIL_PATTERN.test(value.trim())) return "Enter a valid work email.";
    return "";
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError);
    if (nextEmailError) {
      setStatus("idle");
      return;
    }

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
      <div
        className="rounded-[14px] border border-[#cfe3d6] bg-[#e9f3ee] px-4 py-4 text-[#165138]"
        aria-live="polite"
      >
        <p className="font-semibold">{message}</p>
        <p className="mt-1 text-sm text-[#1f6b4a]">
          You can still try the live demo while first-wave installs roll out.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3" noValidate>
      {reservedPlan ? (
        <p className="rounded-full bg-[#e9f3ee] px-3 py-2 text-sm font-semibold text-[#165138]">
          Reserving {reservedPlan} · 14-day free trial
        </p>
      ) : null}
      <div className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-3"}>
        <div className="grid gap-1 text-sm">
          <label className="font-medium text-[#1c1915]" htmlFor="waitlist-email">
            Work email
          </label>
          <input
            id="waitlist-email"
            className="sp-input"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "waitlist-email-error" : undefined}
            onChange={(event) => {
              setEmail(event.target.value);
              if (emailError) setEmailError(validateEmail(event.target.value));
            }}
            onBlur={() => setEmailError(validateEmail(email))}
            placeholder="you@bakery.com"
          />
          {emailError ? (
            <p id="waitlist-email-error" className="text-sm text-[#8e1f0b]" aria-live="polite">
              {emailError}
            </p>
          ) : null}
        </div>
        <div className="grid gap-1 text-sm">
          <label className="font-medium text-[#1c1915]" htmlFor="waitlist-business-type">
            Business type
          </label>
          <select
            id="waitlist-business-type"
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
        </div>
      </div>
      <div className="grid gap-1 text-sm">
        <label className="font-medium text-[#1c1915]" htmlFor="waitlist-store-url">
          Shopify store or agency URL <span className="font-normal text-[#5e574f]">(optional)</span>
        </label>
        <input
          id="waitlist-store-url"
          className="sp-input"
          type="text"
          name="storeUrl"
          inputMode="url"
          autoComplete="url"
          value={storeUrl}
          onChange={(event) => setStoreUrl(event.target.value)}
          placeholder="your-shop.myshopify.com"
        />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="waitlist-company">
          Company
          <input
            id="waitlist-company"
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
          {status === "submitting" ? "Joining..." : "Join early access"}
        </button>
        <p className="text-sm text-[#5e574f]">We only use this to send your install link.</p>
      </div>
      {status === "error" ? (
        <p className="text-sm text-[#8e1f0b]" aria-live="polite">
          {message}
        </p>
      ) : null}
    </form>
  );
}
