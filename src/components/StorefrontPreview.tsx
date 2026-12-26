"use client";

import { useEffect, useMemo, useState } from "react";
import type { ShopConfig, TimeSlot } from "@/lib/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function isoFromDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseIso(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function todayIso() {
  return isoFromDate(new Date());
}

function addDays(iso: string, days: number) {
  const date = parseIso(iso);
  date.setDate(date.getDate() + days);
  return isoFromDate(date);
}

function prettyDate(iso: string) {
  const date = parseIso(iso);
  return `${DAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

type PublicishConfig = Pick<
  ShopConfig,
  | "pickupEnabled"
  | "deliveryEnabled"
  | "locations"
  | "maxAdvanceDays"
  | "appearance"
  | "allowedZips"
> & {
  zipValidation?: boolean;
  locations: Array<{ id: string; name: string; address: string }>;
};

export function StorefrontPreview({
  shop = "sweet-crust-bakery.myshopify.com",
  heading,
  accent,
  required,
  config,
  zipValidation,
}: {
  shop?: string;
  heading?: string;
  accent?: string;
  required?: boolean;
  config?: PublicishConfig | ShopConfig;
  zipValidation?: boolean;
}) {
  const [remote, setRemote] = useState<PublicishConfig | null>(null);
  const live = config ?? remote;
  const appearance = live?.appearance;
  const accentColor = accent || appearance?.accentColor || "#1f6b4a";
  const title = heading || appearance?.heading || "Choose pickup or local delivery";
  const zipNeed =
    zipValidation ??
    (live && "zipValidation" in live ? Boolean(live.zipValidation) : Boolean(live?.allowedZips));

  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState("");
  const [label, setLabel] = useState("");
  const [locationId, setLocationId] = useState(live?.locations[0]?.id || "");
  const [zip, setZip] = useState("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState("");

  useEffect(() => {
    if (config) return;
    let cancelled = false;
    fetch(`/api/storefront/config?shop=${encodeURIComponent(shop)}`)
      .then((response) => response.json())
      .then((payload) => {
        if (!cancelled) setRemote(payload as PublicishConfig);
      })
      .catch(() => {
        if (!cancelled) setMessage("Unable to load times.");
      });
    return () => {
      cancelled = true;
    };
  }, [config, shop]);

  const activeMethod =
    live && method === "pickup" && !live.pickupEnabled && live.deliveryEnabled
      ? "delivery"
      : live && method === "delivery" && !live.deliveryEnabled && live.pickupEnabled
        ? "pickup"
        : method;
  const activeLocationId = locationId || live?.locations[0]?.id || "";

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    (async () => {
      if (activeMethod === "delivery" && zipNeed && !zip) {
        setSlots([]);
        setMessage("Enter a delivery ZIP code to see times.");
        setMessageKind("");
        return;
      }
      const response = await fetch("/api/storefront/preview-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shop,
          method: activeMethod,
          date,
          locationId: activeLocationId,
          zip,
          config: live,
        }),
      });
      const data = await response.json();
      if (cancelled) return;
      setSlots(data.slots || []);
      if (data.reason) {
        setMessage(data.reason);
        setMessageKind("error");
      } else if (time) {
        setMessage("Saved to cart.");
        setMessageKind("success");
      } else if (activeMethod === "delivery" && zipNeed && zip) {
        setMessage("ZIP is in the delivery area.");
        setMessageKind("success");
      } else {
        setMessage("");
        setMessageKind("");
      }
    })().catch(() => {
      if (!cancelled) {
        setMessage("Unable to load times.");
        setMessageKind("error");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeLocationId, activeMethod, date, live, shop, time, zip, zipNeed]);

  const dates = useMemo(() => {
    const max = addDays(todayIso(), live?.maxAdvanceDays || 14);
    return Array.from({ length: 7 }, (_, index) => addDays(todayIso(), index)).filter(
      (value) => value <= max,
    );
  }, [live?.maxAdvanceDays]);

  const location = live?.locations.find((item) => item.id === activeLocationId);
  const maxDate = addDays(todayIso(), live?.maxAdvanceDays || 14);

  function chooseSlot(slot: TimeSlot) {
    if (slot.full) return;
    setTime(slot.time);
    setLabel(slot.label);
    setMessage("Saved to cart.");
    setMessageKind("success");
  }

  if (!live) {
    return <div className="slotpicker">Loading pickup times…</div>;
  }

  return (
    <div className="slotpicker" style={{ ["--sp-accent" as string]: accentColor }}>
      <h3>{title}</h3>
      <div
        className="slotpicker-toggle"
        style={{ gridTemplateColumns: live.pickupEnabled && live.deliveryEnabled ? "1fr 1fr" : "1fr" }}
      >
        {live.pickupEnabled ? (
          <button
            type="button"
            className={activeMethod === "pickup" ? "is-active" : ""}
            onClick={() => {
              setMethod("pickup");
              setTime("");
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M4 3h8l1 3v1a2 2 0 0 1-1 1.7V13H4V8.7A2 2 0 0 1 3 7V6l1-3zm1.2 1L4.6 6h6.8L10.8 4H5.2zM5 9v3h6V9H5z"
              />
            </svg>
            <span>{appearance?.pickupLabel || "Store Pickup"}</span>
          </button>
        ) : null}
        {live.deliveryEnabled ? (
          <button
            type="button"
            className={activeMethod === "delivery" ? "is-active" : ""}
            onClick={() => {
              setMethod("delivery");
              setTime("");
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M1 4h8v7H1V4zm8 2h2.2L13 8.2V11H9V6zM3.5 12.5A1.2 1.2 0 1 0 3.5 10a1.2 1.2 0 0 0 0 2.5zm8 0A1.2 1.2 0 1 0 11.5 10a1.2 1.2 0 0 0 0 2.5z"
              />
            </svg>
            <span>{appearance?.deliveryLabel || "Local Delivery"}</span>
          </button>
        ) : null}
      </div>

      {activeMethod === "pickup" && live.locations.length > 1 ? (
        <>
          <label className="slotpicker-label">{appearance?.locationLabel || "Pickup location"}</label>
          <select
            value={activeLocationId}
            onChange={(event) => {
              setLocationId(event.target.value);
              setTime("");
            }}
          >
            {live.locations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </>
      ) : null}

      {activeMethod === "delivery" ? (
        <>
          <label className="slotpicker-label">{appearance?.zipLabel || "Delivery ZIP code"}</label>
          <input
            inputMode="numeric"
            placeholder="74501"
            value={zip}
            onChange={(event) => {
              setZip(event.target.value);
              setTime("");
            }}
          />
        </>
      ) : null}

      <div className="slotpicker-label">{appearance?.dateLabel || "Date"}</div>
      <div className="slotpicker-dates">
        {dates.map((iso, index) => {
          const parsed = parseIso(iso);
          return (
            <button
              key={iso}
              type="button"
              className={date === iso ? "is-active" : ""}
              onClick={() => {
                setDate(iso);
                setTime("");
              }}
            >
              <span>{index === 0 ? "Today" : DAYS[parsed.getDay()]}</span>
              <strong>
                {index === 0
                  ? `${DAYS[parsed.getDay()]} ${parsed.getDate()}`
                  : `${MONTHS[parsed.getMonth()]} ${parsed.getDate()}`}
              </strong>
            </button>
          );
        })}
      </div>
      <div className="slotpicker-more-wrap">
        <label className={`slotpicker-more${date > addDays(todayIso(), 6) ? " is-active" : ""}`}>
          More dates
          <input
            className="slotpicker-native"
            type="date"
            min={todayIso()}
            max={maxDate}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setTime("");
            }}
          />
        </label>
      </div>

      {activeMethod === "pickup" && location?.address ? (
        <p className="slotpicker-note">Pickup at {location.address}</p>
      ) : null}
      {activeMethod === "delivery" && zip && messageKind === "success" ? (
        <p className="slotpicker-note">Delivering to {zip}</p>
      ) : null}

      <div className="slotpicker-slots">
        {slots.map((slot) => (
          <button
            key={slot.time}
            type="button"
            disabled={slot.full}
            className={`${time === slot.time ? "is-active" : ""} ${slot.full ? "is-full" : ""}`}
            onClick={() => chooseSlot(slot)}
          >
            {slot.full ? `${slot.label} · Full` : slot.label}
          </button>
        ))}
      </div>

      {time ? (
        <div className="slotpicker-summary">
          <i>✓</i>
          <span>
            {(activeMethod === "delivery"
              ? appearance?.deliveryLabel || "Local Delivery"
              : appearance?.pickupLabel || "Store Pickup") +
              " · " +
              prettyDate(date) +
              " · " +
              (label || time)}
          </span>
        </div>
      ) : null}
      {message ? <div className={`slotpicker-msg ${messageKind}`}>{message}</div> : null}
      {(required || appearance?.required) && !time ? (
        <p className="slotpicker-note">A time is required before checkout.</p>
      ) : null}
    </div>
  );
}
