"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ShopConfig, TimeSlot, Weekday, WeeklyHours } from "@/lib/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS: Weekday[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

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

function weekdayFromIso(iso: string): Weekday {
  return WEEKDAYS[parseIso(iso).getDay()];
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
  pickupDays?: WeeklyHours;
  deliveryDays?: WeeklyHours;
  pickupBlackouts?: string[];
  deliveryBlackouts?: string[];
};

function dayLooksOpen(
  live: PublicishConfig,
  method: "pickup" | "delivery",
  iso: string,
) {
  const hours = method === "pickup" ? live.pickupDays : live.deliveryDays;
  const blackouts = method === "pickup" ? live.pickupBlackouts : live.deliveryBlackouts;
  if (blackouts?.includes(iso)) return false;
  if (!hours) return true;
  return Boolean(hours[weekdayFromIso(iso)]?.enabled);
}

export function StorefrontPreview({
  shop = "sweet-crust-bakery.myshopify.com",
  heading,
  accent,
  required,
  config,
  zipValidation,
  preferredMethod,
  initialZip,
  compact = false,
}: {
  shop?: string;
  heading?: string;
  accent?: string;
  required?: boolean;
  config?: PublicishConfig | ShopConfig;
  zipValidation?: boolean;
  preferredMethod?: "pickup" | "delivery";
  initialZip?: string;
  compact?: boolean;
}) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const primed = useRef(false);
  const [remote, setRemote] = useState<PublicishConfig | null>(null);
  const live = config ?? remote;
  const appearance = live?.appearance;
  const accentColor = accent || appearance?.accentColor || "#0f294a";
  const title = heading || appearance?.heading || "Choose pickup or local delivery";
  const zipNeed =
    zipValidation ??
    (live && "zipValidation" in live ? Boolean(live.zipValidation) : Boolean(live?.allowedZips));

  const [method, setMethod] = useState<"pickup" | "delivery">(preferredMethod || "pickup");
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState("");
  const [label, setLabel] = useState("");
  const [locationId, setLocationId] = useState(live?.locations[0]?.id || "");
  const [zip, setZip] = useState(initialZip || (compact ? "74501" : ""));
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState("");
  const [stripCount, setStripCount] = useState(7);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const update = () => setStripCount(node.clientWidth < 430 ? 5 : 7);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [live]);

  useEffect(() => {
    if (config) return;
    let cancelled = false;
    fetch(`/api/storefront/config?shop=${encodeURIComponent(shop)}`)
      .then((response) => response.json())
      .then((payload) => {
        if (!cancelled) setRemote(payload as PublicishConfig);
      })
      .catch(() => {
        if (!cancelled) {
          setMessage("Unable to load times.");
          setMessageKind("error");
        }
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

  async function fetchSlots(nextDate: string, nextMethod = activeMethod, nextZip = zip) {
    const response = await fetch("/api/storefront/preview-slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shop,
        method: nextMethod,
        date: nextDate,
        locationId: activeLocationId,
        zip: nextZip,
        config: live,
      }),
    });
    return (await response.json()) as { slots?: TimeSlot[]; reason?: string };
  }

  useEffect(() => {
    if (!live || primed.current) return;
    if (activeMethod === "delivery" && zipNeed && !zip) return;
    let cancelled = false;
    (async () => {
      const max = live.maxAdvanceDays || 14;
      for (let offset = 0; offset <= max; offset += 1) {
        const candidate = addDays(todayIso(), offset);
        if (!dayLooksOpen(live, activeMethod, candidate)) continue;
        const data = await fetchSlots(candidate);
        if (cancelled) return;
        const openSlots = (data.slots || []).filter((slot) => !slot.full);
        if (openSlots.length === 0) continue;
        const preferred =
          openSlots.find((slot) => slot.time === "10:00") || openSlots[0];
        primed.current = true;
        setDate(candidate);
        setSlots(data.slots || []);
        setTime(preferred.time);
        setLabel(preferred.label);
        setMessage("");
        setMessageKind("");
        setReady(true);
        return;
      }
      if (!cancelled) {
        primed.current = true;
        setReady(true);
      }
    })().catch(() => {
      if (!cancelled) {
        setMessage("Unable to load times.");
        setMessageKind("error");
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
    // Prime once per method/config so the preview opens on a bookable slot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLocationId, activeMethod, live, shop, zip, zipNeed]);

  useEffect(() => {
    if (!live || !primed.current) return;
    let cancelled = false;
    (async () => {
      if (activeMethod === "delivery" && zipNeed && !zip) {
        setSlots([]);
        setMessage("Enter a delivery ZIP code to see times.");
        setMessageKind("");
        return;
      }
      const data = await fetchSlots(date);
      if (cancelled) return;
      const nextSlots = data.slots || [];
      setSlots(nextSlots);
      if (!time) {
        const openSlots = nextSlots.filter((slot) => !slot.full);
        const preferred = openSlots.find((slot) => slot.time === "10:00") || openSlots[0];
        if (preferred) {
          setTime(preferred.time);
          setLabel(preferred.label);
        }
      }
      if (data.reason) {
        setMessage(data.reason);
        setMessageKind("error");
      } else if (time || nextSlots.some((slot) => !slot.full)) {
        setMessage("");
        setMessageKind("");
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLocationId, activeMethod, date, live, shop, time, zip, zipNeed]);

  useEffect(() => {
    const active = rootRef.current?.querySelector(".slotpicker-dates button.is-active");
    if (active instanceof HTMLElement) {
      active.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
    }
  }, [date, stripCount, slots.length]);

  const dates = useMemo(() => {
    const max = addDays(todayIso(), live?.maxAdvanceDays || 14);
    return Array.from({ length: stripCount }, (_, index) => addDays(todayIso(), index)).filter(
      (value) => value <= max,
    );
  }, [live?.maxAdvanceDays, stripCount]);

  const location = live?.locations.find((item) => item.id === activeLocationId);
  const maxDate = addDays(todayIso(), live?.maxAdvanceDays || 14);
  const zipId = `${uid}-zip`;
  const locationSelectId = `${uid}-location`;
  const dateInputId = `${uid}-date`;

  function chooseSlot(slot: TimeSlot) {
    if (slot.full) return;
    setTime(slot.time);
    setLabel(slot.label);
    setMessage("");
    setMessageKind("");
  }

  if (!live) {
    return (
      <div className="slotpicker" aria-live="polite">
        Loading pickup times…
      </div>
    );
  }

  const summaryPlace =
    activeMethod === "delivery"
      ? zip
        ? `ZIP ${zip}`
        : appearance?.deliveryLabel || "Local Delivery"
      : location?.name || appearance?.pickupLabel || "Store Pickup";

  return (
    <div
      ref={rootRef}
      className={`slotpicker${compact ? " is-compact" : ""}${stripCount === 5 ? " is-narrow" : ""}`}
      style={{ ["--sp-accent" as string]: accentColor }}
    >
      <h3>{title}</h3>
      <div
        className="slotpicker-toggle"
        role="group"
        aria-label="Fulfillment method"
        style={{ gridTemplateColumns: live.pickupEnabled && live.deliveryEnabled ? "1fr 1fr" : "1fr" }}
      >
        {live.pickupEnabled ? (
          <button
            type="button"
            aria-pressed={activeMethod === "pickup"}
            className={activeMethod === "pickup" ? "is-active" : ""}
            onClick={() => {
              setMethod("pickup");
              setTime("");
              setLabel("");
              setSlots([]);
              primed.current = false;
              setReady(false);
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
            aria-pressed={activeMethod === "delivery"}
            className={activeMethod === "delivery" ? "is-active" : ""}
            onClick={() => {
              setMethod("delivery");
              setTime("");
              setLabel("");
              setSlots([]);
              if (!zip) setZip("74501");
              primed.current = false;
              setReady(false);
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
          <label className="slotpicker-label" htmlFor={locationSelectId}>
            {appearance?.locationLabel || "Pickup location"}
          </label>
          <select
            id={locationSelectId}
            value={activeLocationId}
            onChange={(event) => {
              setLocationId(event.target.value);
              setTime("");
              setLabel("");
              primed.current = false;
              setReady(false);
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
          <label className="slotpicker-label" htmlFor={zipId}>
            {appearance?.zipLabel || "Delivery ZIP code"}
          </label>
          <input
            id={zipId}
            inputMode="numeric"
            placeholder="74501"
            value={zip}
            onChange={(event) => {
              setZip(event.target.value);
              setTime("");
              setLabel("");
              primed.current = false;
              setReady(false);
            }}
          />
        </>
      ) : null}

      <div className="slotpicker-label">{appearance?.dateLabel || "Date"}</div>
      <div className="slotpicker-dates-wrap">
        <div className="slotpicker-dates" role="group" aria-label="Pickup or delivery date">
          {dates.map((iso, index) => {
            const parsed = parseIso(iso);
            return (
              <button
                key={iso}
                type="button"
                aria-pressed={date === iso}
                className={date === iso ? "is-active" : ""}
                onClick={() => {
                  setDate(iso);
                  setTime("");
                  setLabel("");
                }}
              >
                <span>{index === 0 ? "Today" : DAYS[parsed.getDay()]}</span>
                <strong>
                  {stripCount === 5
                    ? `${MONTHS[parsed.getMonth()]} ${parsed.getDate()}`
                    : index === 0
                      ? `${DAYS[parsed.getDay()]} ${parsed.getDate()}`
                      : `${MONTHS[parsed.getMonth()]} ${parsed.getDate()}`}
                </strong>
              </button>
            );
          })}
        </div>
      </div>
      <div className="slotpicker-more-wrap">
        <label
          className={`slotpicker-more${date > addDays(todayIso(), stripCount - 1) ? " is-active" : ""}`}
          htmlFor={dateInputId}
        >
          More dates
          <input
            id={dateInputId}
            className="slotpicker-native"
            type="date"
            min={todayIso()}
            max={maxDate}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setTime("");
              setLabel("");
            }}
          />
        </label>
      </div>

      {activeMethod === "pickup" && location?.address && !compact ? (
        <p className="slotpicker-note">Pickup at {location.address}</p>
      ) : null}
      {activeMethod === "delivery" && zip && messageKind === "success" ? (
        <p className="slotpicker-note">Delivering to {zip}</p>
      ) : null}

      <div className="slotpicker-label">{appearance?.timeLabel || "Time"}</div>
      <div className="slotpicker-slots" role="group" aria-label="Available times">
        {slots.map((slot) => (
          <button
            key={slot.time}
            type="button"
            disabled={slot.full}
            aria-pressed={time === slot.time}
            className={`${time === slot.time ? "is-active" : ""} ${slot.full ? "is-full" : ""}`}
            onClick={() => chooseSlot(slot)}
          >
            {slot.full ? `${slot.label} · Full` : slot.label}
          </button>
        ))}
      </div>

      {time ? (
        <div className="slotpicker-summary">
          <i aria-hidden="true">✓</i>
          <span>
            {prettyDate(date)} · {label || time} · {summaryPlace}
          </span>
        </div>
      ) : null}
      <div className={`slotpicker-msg ${messageKind}`} aria-live="polite">
        {ready ? message : ""}
      </div>
      {(required || appearance?.required) && !time && ready ? (
        <p className="slotpicker-note">A time is required before checkout.</p>
      ) : null}
    </div>
  );
}
