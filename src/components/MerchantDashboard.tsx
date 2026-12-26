"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StorefrontPreview } from "./StorefrontPreview";
import type { Booking, PlanDefinition, PlanId, ShopConfig, Weekday } from "@/lib/types";

type DashboardPayload = {
  shop: string;
  demo: boolean;
  config: ShopConfig;
  bookings: Booking[];
  monthlyCount: number;
  month: string;
  plan: PlanId;
  planDetails: PlanDefinition;
  pricingUrl: string;
};

type WidgetStatus = {
  demo?: boolean;
  scriptTagInstalled?: boolean;
  scriptTagBlocked?: boolean;
  scriptTagError?: string | null;
  embedEditorUrl?: string;
  cartBlockEditorUrl?: string;
};

const TABS = ["Overview", "Pickup", "Delivery", "Appearance", "Billing"] as const;

const WEEKDAYS: Weekday[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

async function getSessionToken(): Promise<string | null> {
  const shopify = (window as Window & { shopify?: { idToken?: () => Promise<string> } }).shopify;
  if (!shopify?.idToken) return null;
  try {
    return await shopify.idToken();
  } catch {
    return null;
  }
}

async function waitForSessionToken(
  demo: boolean,
  initialIdToken?: string,
): Promise<string | null> {
  if (demo) return null;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const token = await getSessionToken();
    if (token) return token;
    await new Promise((resolve) => window.setTimeout(resolve, 120));
  }
  return initialIdToken || null;
}

async function adminFetch(
  input: string,
  init: RequestInit | undefined,
  demo: boolean,
  initialIdToken?: string,
): Promise<Response> {
  const token = await waitForSessionToken(demo, initialIdToken);
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(input, { ...init, headers });
  if (
    response.status === 401 &&
    response.headers.get("X-Shopify-Retry-Invalid-Session-Request")
  ) {
    const fresh = await getSessionToken();
    if (fresh) {
      headers.set("Authorization", `Bearer ${fresh}`);
      return fetch(input, { ...init, headers });
    }
  }
  return response;
}

function formatDay(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function addMinutes(time: string, minutesToAdd: number) {
  const [hours, minutes] = time.split(":").map(Number);
  const total = hours * 60 + minutes + minutesToAdd;
  const nextHours = Math.floor(total / 60);
  const nextMinutes = total % 60;
  return `${String(nextHours).padStart(2, "0")}:${String(nextMinutes).padStart(2, "0")}`;
}

function shortDay(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function MerchantDashboard({
  shop,
  demo,
  initialIdToken,
}: {
  shop: string;
  demo: boolean;
  initialIdToken?: string;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [config, setConfig] = useState<ShopConfig | null>(null);
  const [filter, setFilter] = useState<"all" | "pickup" | "delivery">("all");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [widget, setWidget] = useState<WidgetStatus | null>(null);
  const [repairing, setRepairing] = useState(false);
  const [verified, setVerified] = useState(false);
  const [setupReady, setSetupReady] = useState(false);

  const loadWidget = useCallback(async () => {
    const response = await adminFetch(
      `/api/admin/widget?shop=${encodeURIComponent(shop)}`,
      undefined,
      demo,
      initialIdToken,
    );
    if (!response.ok) return;
    setWidget((await response.json()) as WidgetStatus);
  }, [demo, initialIdToken, shop]);

  const load = useCallback(async () => {
    const response = await adminFetch(
      `/api/admin/dashboard?shop=${encodeURIComponent(shop)}`,
      undefined,
      demo,
      initialIdToken,
    );
    if (!response.ok) {
      setStatus("Unable to load the dashboard.");
      return;
    }
    const payload = (await response.json()) as DashboardPayload;
    setData(payload);
    setConfig(payload.config);
    await loadWidget();
  }, [demo, initialIdToken, loadWidget, shop]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const response = await adminFetch(
        `/api/admin/dashboard?shop=${encodeURIComponent(shop)}`,
        undefined,
        demo,
        initialIdToken,
      );
      if (cancelled) return;
      if (!response.ok) {
        setStatus("Unable to load the dashboard.");
        return;
      }
      const payload = (await response.json()) as DashboardPayload;
      setData(payload);
      setConfig(payload.config);
      const widgetResponse = await adminFetch(
        `/api/admin/widget?shop=${encodeURIComponent(shop)}`,
        undefined,
        demo,
        initialIdToken,
      );
      if (!cancelled && widgetResponse.ok) {
        setWidget((await widgetResponse.json()) as WidgetStatus);
      }
      if (!demo) {
        const repair = await adminFetch(
          `/api/admin/widget?shop=${encodeURIComponent(shop)}`,
          { method: "POST" },
          demo,
          initialIdToken,
        );
        if (!cancelled && repair.ok) {
          setWidget((await repair.json()) as WidgetStatus);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demo, initialIdToken, shop]);

  const groupedByDate = useMemo(() => {
    const bookings = (data?.bookings ?? []).filter((booking) =>
      filter === "all" ? true : booking.method === filter,
    );
    const dates = new Map<string, Map<string, Booking[]>>();
    for (const booking of bookings) {
      const slots = dates.get(booking.date) ?? new Map<string, Booking[]>();
      const key = booking.time;
      slots.set(key, [...(slots.get(key) ?? []), booking]);
      dates.set(booking.date, slots);
    }
    return [...dates.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, slots]) => ({
        date,
        slots: [...slots.entries()].sort(([a], [b]) => a.localeCompare(b)),
      }));
  }, [data, filter]);

  async function save() {
    if (!config) return;
    setSaving(true);
    const response = await adminFetch(
      `/api/admin/config?shop=${encodeURIComponent(shop)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      },
      demo,
      initialIdToken,
    );
    setSaving(false);
    setStatus(response.ok ? "Settings saved." : "Could not save settings.");
    if (response.ok) {
      window.localStorage.setItem("slotpicker-setup-hours", "true");
      await load();
    }
  }

  async function repairWidget() {
    setRepairing(true);
    const response = await adminFetch(
      `/api/admin/widget?shop=${encodeURIComponent(shop)}`,
      { method: "POST" },
      demo,
      initialIdToken,
    );
    const payload = (await response.json()) as WidgetStatus;
    setRepairing(false);
    setWidget(payload);
    if (payload.scriptTagInstalled) {
      setStatus("Storefront widget script is registered on this shop.");
    } else if (payload.scriptTagBlocked) {
      setStatus("Enable the SlotPicker app embed in the theme editor to show the cart widget.");
    } else {
      setStatus(payload.scriptTagError || "Could not repair the storefront widget.");
    }
  }

  async function syncLocations() {
    const response = await adminFetch(
      `/api/admin/locations?shop=${encodeURIComponent(shop)}`,
      { method: "POST" },
      demo,
      initialIdToken,
    );
    const payload = await response.json();
    if (payload.locations && config) {
      setConfig({ ...config, locations: payload.locations });
      setStatus(payload.demo ? "Demo locations are already loaded." : "Locations synced from Shopify.");
    } else {
      setStatus(payload.error || "Location sync failed.");
    }
  }

  if (!data || !config) {
    return <div className="sp-admin-loading">{status || "Loading SlotPicker…"}</div>;
  }

  const usageLimit = data.planDetails.monthlyOrderLimit;
  const usagePct = usageLimit ? Math.min(100, Math.round((data.monthlyCount / usageLimit) * 100)) : 8;
  const hoursReady = Boolean(config.pickupEnabled || config.deliveryEnabled);
  const cartVerified = setupReady
    ? verified
    : typeof window !== "undefined" && window.localStorage.getItem("slotpicker-verified-cart") === "true";
  const themeReady = Boolean(widget?.scriptTagInstalled || data.demo);
  const preview = (
    <aside className="sp-preview-pane">
      <div className="sp-preview-label">Live cart preview</div>
      <p>This is the picker shoppers see. It updates as you edit hours, slots, and colors.</p>
      <StorefrontPreview
        key={tab === "Delivery" ? "delivery-preview" : "pickup-preview"}
        shop={config.shop}
        heading={config.appearance.heading}
        accent={config.appearance.accentColor}
        required={config.appearance.required}
        config={config}
        zipValidation={data.planDetails.zipValidation}
        preferredMethod={tab === "Delivery" ? "delivery" : "pickup"}
        initialZip={tab === "Delivery" ? "74501" : undefined}
        compact
      />
    </aside>
  );

  return (
    <div className="sp-admin">
      {data.demo ? (
        <div className="sp-demo-banner">
          <p>Demo Mode · Sweet Crust Bakery</p>
          <div className="sp-demo-banner-actions">
            <Link href="/" className="sp-btn-secondary">
              ← Back to site
            </Link>
            <Link href="/#waitlist" className="sp-btn">
              Join early access
            </Link>
          </div>
        </div>
      ) : null}
      <header className="sp-admin-top">
        <div className="sp-admin-top-inner">
          <div>
            <p className="sp-kicker">{data.demo ? "Sweet Crust Bakery admin" : data.shop}</p>
            <h1>SlotPicker</h1>
          </div>
          <button className="sp-btn" onClick={() => void save()} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
        <nav className="sp-admin-tabs" role="tablist" aria-label="SlotPicker admin">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              id={`tab-${item}`}
              aria-selected={tab === item}
              aria-controls={`panel-${item}`}
              className={tab === item ? "is-active" : ""}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>
      </header>

      <main className="sp-admin-main">
        {status ? (
          <p className="sp-status" aria-live="polite">
            {status}
          </p>
        ) : null}

        {tab === "Overview" ? (
          <div className="sp-overview" role="tabpanel" id="panel-Overview" aria-labelledby="tab-Overview">
            <section className="sp-panel">
              <div className="sp-panel-head">
                <div>
                  <h2>Quick Start</h2>
                  <p>Most shops are taking pickup orders in a couple of minutes.</p>
                </div>
                <span className="sp-progress">
                  {[hoursReady, themeReady, cartVerified].filter(Boolean).length} of 3 done
                </span>
              </div>
              <ol className="sp-steps">
                <li className={hoursReady ? "is-done" : ""}>
                  <strong>1. Configure hours & slots</strong>
                  <span>Set pickup and delivery days, slot length, and blackout dates.</span>
                  <button className="sp-btn-secondary sp-btn-auto" onClick={() => setTab("Pickup")}>
                    Open hours
                  </button>
                </li>
                <li className={themeReady ? "is-done" : ""}>
                  <strong>2. Enable in Theme Editor</strong>
                  <span>Turn on the SlotPicker app embed so the cart widget can appear.</span>
                  <div className="sp-step-actions">
                    <button className="sp-btn" onClick={() => void repairWidget()} disabled={repairing}>
                      {repairing ? "Repairing…" : "Install / repair widget"}
                    </button>
                    {widget?.embedEditorUrl ? (
                      <a className="sp-btn-secondary" href={widget.embedEditorUrl} target="_top" rel="noreferrer">
                        Enable app embed
                      </a>
                    ) : null}
                    {widget?.cartBlockEditorUrl ? (
                      <a className="sp-btn-secondary" href={widget.cartBlockEditorUrl} target="_top" rel="noreferrer">
                        Add cart block
                      </a>
                    ) : null}
                  </div>
                </li>
                <li className={cartVerified ? "is-done" : ""}>
                  <strong>3. Verify on cart</strong>
                  <span>Add a product, pick a time, and confirm the summary appears above checkout.</span>
                  <label className="sp-check" htmlFor="verified-cart">
                    <input
                      id="verified-cart"
                      type="checkbox"
                      checked={cartVerified}
                      onChange={(event) => {
                        setSetupReady(true);
                        setVerified(event.target.checked);
                        window.localStorage.setItem(
                          "slotpicker-verified-cart",
                          event.target.checked ? "true" : "false",
                        );
                      }}
                    />
                    I checked the cart widget
                  </label>
                </li>
              </ol>
            </section>

            <section className="sp-panel">
              <div className="sp-schedule-head">
                <div>
                  <h2>Upcoming schedule</h2>
                  <p>Orders grouped by day and time so the counter knows what is due next.</p>
                </div>
                <div className="sp-filters" role="group" aria-label="Filter upcoming orders">
                  {(["all", "pickup", "delivery"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={filter === value}
                      className={filter === value ? "is-active" : ""}
                      onClick={() => setFilter(value)}
                    >
                      {value === "all" ? "All" : value === "pickup" ? "Pickup" : "Delivery"}
                    </button>
                  ))}
                </div>
              </div>
              {groupedByDate.length === 0 ? (
                <p className="sp-empty">No upcoming slot bookings yet.</p>
              ) : (
                <div className="sp-schedule">
                  {groupedByDate.map((group) => (
                    <div key={group.date} className="sp-day">
                      <h3>{formatDay(group.date)}</h3>
                      {group.slots.map(([key, bookings]) => {
                        const pickups = bookings.filter((booking) => booking.method === "pickup").length;
                        const deliveries = bookings.filter((booking) => booking.method === "delivery").length;
                        const end = addMinutes(bookings[0].time, config.slotLengthMinutes);
                        return (
                          <article key={key} className="sp-slot-row">
                            <div className="sp-slot-meta">
                              <strong className="sp-tabular">
                                {shortDay(group.date)} · {formatTime(bookings[0].time)} – {formatTime(end)}
                              </strong>
                              <span className="sp-muted">
                                {pickups} pickup{pickups === 1 ? "" : "s"} · {deliveries}{" "}
                                {deliveries === 1 ? "delivery" : "deliveries"}
                              </span>
                            </div>
                            <ul>
                              {bookings.map((booking) => (
                                <li key={booking.orderId}>
                                  <span>
                                    <strong>{booking.customerName || "Customer"}</strong>
                                    <br />
                                    {booking.items || booking.orderName}
                                  </span>
                                  <span>{booking.locationName || booking.zip || ""}</span>
                                  <span className={`sp-pill ${booking.method}`}>
                                    {booking.method === "pickup" ? "Pickup" : "Delivery"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </article>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : null}

        {tab === "Pickup" ? (
          <div className="sp-settings-grid" role="tabpanel" id="panel-Pickup" aria-labelledby="tab-Pickup">
            <section className="sp-panel sp-stack">
              <label className="sp-check" htmlFor="pickup-enabled">
                <input
                  id="pickup-enabled"
                  type="checkbox"
                  checked={config.pickupEnabled}
                  onChange={(event) => setConfig({ ...config, pickupEnabled: event.target.checked })}
                />
                Enable Store Pickup
              </label>
              <div className="sp-panel-head">
                <h2>Pickup locations</h2>
                <div className="sp-step-actions">
                  <button className="sp-btn-secondary" onClick={() => void syncLocations()}>
                    Sync from Shopify
                  </button>
                  <button
                    className="sp-btn-secondary"
                    onClick={() =>
                      setConfig({
                        ...config,
                        locations: [
                          ...config.locations,
                          { id: `loc-${Date.now()}`, name: "New location", address: "", active: true },
                        ],
                      })
                    }
                  >
                    Add location
                  </button>
                </div>
              </div>
              {config.locations.map((location, index) => (
                <div key={location.id} className="sp-location">
                  <input
                    className="sp-input"
                    value={location.name}
                    onChange={(event) => {
                      const locations = [...config.locations];
                      locations[index] = { ...location, name: event.target.value };
                      setConfig({ ...config, locations });
                    }}
                  />
                  <input
                    className="sp-input"
                    value={location.address}
                    onChange={(event) => {
                      const locations = [...config.locations];
                      locations[index] = { ...location, address: event.target.value };
                      setConfig({ ...config, locations });
                    }}
                  />
                  <label className="sp-check" htmlFor={`location-active-${location.id}`}>
                    <input
                      id={`location-active-${location.id}`}
                      type="checkbox"
                      checked={location.active}
                      onChange={(event) => {
                        const locations = [...config.locations];
                        locations[index] = { ...location, active: event.target.checked };
                        setConfig({ ...config, locations });
                      }}
                    />
                    Active
                  </label>
                  <button
                    className="sp-danger"
                    onClick={() =>
                      setConfig({
                        ...config,
                        locations: config.locations.filter((item) => item.id !== location.id),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              <HoursEditor
                hours={config.pickupDays}
                onChange={(pickupDays) => setConfig({ ...config, pickupDays })}
              />
              <div className="sp-fields">
                <Field label="Slot length">
                  <select
                    className="sp-select"
                    value={config.slotLengthMinutes}
                    onChange={(event) =>
                      setConfig({
                        ...config,
                        slotLengthMinutes: Number(event.target.value) as 30 | 60 | 120,
                      })
                    }
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={120}>120 minutes</option>
                  </select>
                </Field>
                <Field label="Lead / prep time (hours)">
                  <input
                    className="sp-input"
                    type="number"
                    value={config.pickupLeadTimeHours}
                    onChange={(event) =>
                      setConfig({ ...config, pickupLeadTimeHours: Number(event.target.value) })
                    }
                  />
                </Field>
                <Field label="Same-day cutoff">
                  <input
                    className="sp-input"
                    type="time"
                    value={config.pickupCutoff}
                    onChange={(event) => setConfig({ ...config, pickupCutoff: event.target.value })}
                  />
                </Field>
                <Field label="Max advance booking days">
                  <input
                    className="sp-input"
                    type="number"
                    value={config.maxAdvanceDays}
                    onChange={(event) =>
                      setConfig({ ...config, maxAdvanceDays: Number(event.target.value) })
                    }
                  />
                </Field>
                <Field label="Max orders per slot">
                  <input
                    className="sp-input"
                    type="number"
                    value={config.maxOrdersPerSlot}
                    onChange={(event) =>
                      setConfig({ ...config, maxOrdersPerSlot: Number(event.target.value) })
                    }
                  />
                </Field>
                <Field label="Blackout dates (comma-separated)">
                  <input
                    className="sp-input"
                    value={config.pickupBlackouts.join(", ")}
                    onChange={(event) =>
                      setConfig({
                        ...config,
                        pickupBlackouts: event.target.value
                          .split(",")
                          .map((value) => value.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </Field>
              </div>
            </section>
            {preview}
          </div>
        ) : null}

        {tab === "Delivery" ? (
          <div className="sp-settings-grid" role="tabpanel" id="panel-Delivery" aria-labelledby="tab-Delivery">
            <section className="sp-panel sp-stack">
              <label className="sp-check" htmlFor="delivery-enabled">
                <input
                  id="delivery-enabled"
                  type="checkbox"
                  checked={config.deliveryEnabled}
                  onChange={(event) => setConfig({ ...config, deliveryEnabled: event.target.checked })}
                />
                Enable Local Delivery
              </label>
              <Field label="Allowed ZIP / postal codes">
                <textarea
                  className="sp-textarea"
                  rows={3}
                  value={config.allowedZips}
                  onChange={(event) => setConfig({ ...config, allowedZips: event.target.value })}
                />
              </Field>
              <HoursEditor
                hours={config.deliveryDays}
                onChange={(deliveryDays) => setConfig({ ...config, deliveryDays })}
              />
              <div className="sp-fields">
                <Field label="Delivery lead time (hours)">
                  <input
                    className="sp-input"
                    type="number"
                    value={config.deliveryLeadTimeHours}
                    onChange={(event) =>
                      setConfig({ ...config, deliveryLeadTimeHours: Number(event.target.value) })
                    }
                  />
                </Field>
                <Field label="Same-day cutoff">
                  <input
                    className="sp-input"
                    type="time"
                    value={config.deliveryCutoff}
                    onChange={(event) => setConfig({ ...config, deliveryCutoff: event.target.value })}
                  />
                </Field>
                <Field label="Max deliveries per slot">
                  <input
                    className="sp-input"
                    type="number"
                    value={config.maxDeliveriesPerSlot}
                    onChange={(event) =>
                      setConfig({ ...config, maxDeliveriesPerSlot: Number(event.target.value) })
                    }
                  />
                </Field>
                <Field label="Blackout dates (comma-separated)">
                  <input
                    className="sp-input"
                    value={config.deliveryBlackouts.join(", ")}
                    onChange={(event) =>
                      setConfig({
                        ...config,
                        deliveryBlackouts: event.target.value
                          .split(",")
                          .map((value) => value.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </Field>
              </div>
            </section>
            {preview}
          </div>
        ) : null}

        {tab === "Appearance" ? (
          <div className="sp-settings-grid" role="tabpanel" id="panel-Appearance" aria-labelledby="tab-Appearance">
            <section className="sp-panel sp-stack">
              <Field label="Widget heading">
                <input
                  className="sp-input"
                  value={config.appearance.heading}
                  onChange={(event) =>
                    setConfig({
                      ...config,
                      appearance: { ...config.appearance, heading: event.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Pickup label">
                <input
                  className="sp-input"
                  value={config.appearance.pickupLabel}
                  onChange={(event) =>
                    setConfig({
                      ...config,
                      appearance: { ...config.appearance, pickupLabel: event.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Delivery label">
                <input
                  className="sp-input"
                  value={config.appearance.deliveryLabel}
                  onChange={(event) =>
                    setConfig({
                      ...config,
                      appearance: { ...config.appearance, deliveryLabel: event.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Accent color">
                <input
                  className="sp-input h-11"
                  type="color"
                  value={config.appearance.accentColor}
                  onChange={(event) =>
                    setConfig({
                      ...config,
                      appearance: { ...config.appearance, accentColor: event.target.value },
                    })
                  }
                />
              </Field>
              <label className="sp-check" htmlFor="require-slot">
                <input
                  id="require-slot"
                  type="checkbox"
                  checked={config.appearance.required}
                  onChange={(event) =>
                    setConfig({
                      ...config,
                      appearance: { ...config.appearance, required: event.target.checked },
                    })
                  }
                />
                Require a slot before checkout
              </label>
            </section>
            {preview}
          </div>
        ) : null}

        {tab === "Billing" ? (
          <section
            className="sp-panel sp-stack"
            role="tabpanel"
            id="panel-Billing"
            aria-labelledby="tab-Billing"
          >
            <h2>
              Current plan: {data.planDetails.name} · {data.planDetails.price}/mo
            </h2>
            <p className="sp-muted">
              {data.planDetails.trialDays}-day free trial on every plan. Billing is handled by Shopify
              Managed Pricing.
            </p>
            <p className="sp-muted sp-tabular">
              {data.monthlyCount} orders this month
              {usageLimit ? ` of ${usageLimit}` : " · Unlimited"}
            </p>
            {usageLimit ? (
              <div className="sp-usage">
                <div style={{ width: `${usagePct}%` }} />
              </div>
            ) : null}
            <div className="sp-fields">
              <div className={`sp-plan-card${data.plan === "starter" ? " is-active" : ""}`}>
                <strong>Starter · $9.99/mo</strong>
                {data.plan === "starter" ? <span className="sp-pill active-plan">Active plan</span> : null}
                <span className="sp-muted">14-day free trial</span>
                <span className="sp-muted">
                  Up to 300 orders/mo, ZIP checks, prep time, cutoff, blackout dates, and order tags.
                </span>
              </div>
              <div className={`sp-plan-card${data.plan === "growth" ? " is-active" : ""}`}>
                <strong>Growth · $19.99/mo</strong>
                {data.plan === "growth" ? <span className="sp-pill active-plan">Active plan</span> : null}
                <span className="sp-muted">14-day free trial</span>
                <span className="sp-muted">
                  Unlimited orders, multiple pickup locations, slot capacity caps, and priority support.
                </span>
              </div>
            </div>
            <a className="sp-btn sp-btn-auto" href={data.pricingUrl} target="_blank" rel="noreferrer">
              Manage Plan in Shopify
            </a>
          </section>
        ) : null}
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="sp-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function HoursEditor({
  hours,
  onChange,
}: {
  hours: ShopConfig["pickupDays"];
  onChange: (hours: ShopConfig["pickupDays"]) => void;
}) {
  return (
    <div className="sp-hours">
      <h3>Operating days & hours</h3>
      {WEEKDAYS.map((day) => (
        <div key={day} className="sp-hours-row">
          <span>{day}</span>
          <input
            className="sp-input"
            type="time"
            value={hours[day].start}
            onChange={(event) =>
              onChange({ ...hours, [day]: { ...hours[day], start: event.target.value } })
            }
          />
          <input
            className="sp-input"
            type="time"
            value={hours[day].end}
            onChange={(event) =>
              onChange({ ...hours, [day]: { ...hours[day], end: event.target.value } })
            }
          />
          <label className="sp-check" htmlFor={`hours-open-${day}`}>
            <input
              id={`hours-open-${day}`}
              type="checkbox"
              checked={hours[day].enabled}
              onChange={(event) =>
                onChange({ ...hours, [day]: { ...hours[day], enabled: event.target.checked } })
              }
            />
            Open
          </label>
        </div>
      ))}
    </div>
  );
}
