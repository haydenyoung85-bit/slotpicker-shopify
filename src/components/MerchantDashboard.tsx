"use client";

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

const TABS = [
  "Overview",
  "Pickup",
  "Delivery",
  "Appearance",
  "Billing",
] as const;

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

  const grouped = useMemo(() => {
    const bookings = (data?.bookings ?? []).filter((booking) =>
      filter === "all" ? true : booking.method === filter,
    );
    const map = new Map<string, Booking[]>();
    for (const booking of bookings) {
      const key = `${booking.date} ${booking.time}`;
      map.set(key, [...(map.get(key) ?? []), booking]);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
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
    if (response.ok) await load();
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
    return (
      <div className="p-8 text-sm text-[#6d7175]">
        {status || "Loading SlotPicker…"}
      </div>
    );
  }

  const usageLimit = data.planDetails.monthlyOrderLimit;
  const usagePct = usageLimit ? Math.min(100, Math.round((data.monthlyCount / usageLimit) * 100)) : 8;

  return (
    <div className="min-h-screen bg-[#f6f6f7]">
      <div className="border-b border-[#e1e3e5] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-[#6d7175]">
              {data.demo ? "Demo Mode · Sweet Crust Bakery" : data.shop}
            </p>
            <h1 className="text-xl font-semibold">SlotPicker: Pickup & Delivery</h1>
          </div>
          <button className="sp-btn" onClick={() => void save()} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pb-3">
          {TABS.map((item) => (
            <button
              key={item}
              className={`rounded-lg px-3 py-1.5 text-sm ${
                tab === item ? "bg-[#008060] text-white" : "bg-[#f1f2f3] text-[#202223]"
              }`}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6">
        {status ? <p className="text-sm text-[#008060]">{status}</p> : null}

        {tab === "Overview" ? (
          <>
            <section className="sp-card p-5">
              <h2 className="font-semibold">Quick setup</h2>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-[#6d7175]">
                <li>Configure hours</li>
                <li>Install or repair the storefront widget</li>
                <li>Test on the cart page and cart drawer</li>
              </ol>
              <div className="mt-4 space-y-3 text-sm text-[#6d7175]">
                <p>
                  Script tag:{" "}
                  <strong className="text-[#202223]">
                    {widget?.scriptTagInstalled ? "Registered" : "Not registered"}
                  </strong>
                  {widget?.scriptTagError ? ` · ${widget.scriptTagError}` : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="sp-btn"
                    onClick={() => void repairWidget()}
                    disabled={repairing}
                  >
                    {repairing ? "Repairing…" : "Install / repair storefront widget"}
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
                <p>
                  After install, open the cart on Dawn and confirm the pickup/delivery date and time
                  picker appears above checkout. Save a slot and check the cart attributes.
                </p>
              </div>
            </section>
            <section className="sp-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-semibold">Upcoming orders</h2>
                <div className="flex gap-2">
                  {(["all", "pickup", "delivery"] as const).map((value) => (
                    <button
                      key={value}
                      className={`rounded-lg px-3 py-1 text-sm ${
                        filter === value ? "bg-[#202223] text-white" : "bg-[#f1f2f3]"
                      }`}
                      onClick={() => setFilter(value)}
                    >
                      {value === "all" ? "All" : value === "pickup" ? "Pickup" : "Delivery"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {grouped.length === 0 ? (
                  <p className="text-sm text-[#6d7175]">No upcoming slot bookings yet.</p>
                ) : (
                  grouped.map(([key, bookings]) => {
                    const capacity =
                      bookings[0].method === "pickup"
                        ? config.maxOrdersPerSlot
                        : config.maxDeliveriesPerSlot;
                    return (
                      <div key={key} className="rounded-lg border border-[#e1e3e5] p-3">
                        <div className="flex flex-col gap-1 text-sm font-medium sm:flex-row sm:justify-between">
                          <span>
                            {bookings[0].date} · {bookings[0].time} ·{" "}
                            {bookings[0].method === "pickup" ? "Pickup" : "Delivery"}
                          </span>
                          <span className="text-[#6d7175]">
                            {bookings.length} / {capacity} slots booked
                          </span>
                        </div>
                        <ul className="mt-2 space-y-1 text-sm text-[#6d7175]">
                          {bookings.map((booking) => (
                            <li key={booking.orderId}>
                              {booking.orderName} · {booking.customerName || "Customer"} ·{" "}
                              {booking.locationName || booking.zip || ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </>
        ) : null}

        {tab === "Pickup" ? (
          <section className="sp-card space-y-4 p-5">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={config.pickupEnabled}
                onChange={(event) => setConfig({ ...config, pickupEnabled: event.target.checked })}
              />
              Enable Store Pickup
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-semibold">Pickup locations</h2>
              <div className="flex flex-wrap gap-2">
                <button className="sp-btn-secondary" onClick={() => void syncLocations()}>
                  Sync from Shopify Locations
                </button>
                <button
                  className="sp-btn-secondary"
                  onClick={() =>
                    setConfig({
                      ...config,
                      locations: [
                        ...config.locations,
                        {
                          id: `loc-${Date.now()}`,
                          name: "New location",
                          address: "",
                          active: true,
                        },
                      ],
                    })
                  }
                >
                  Add location
                </button>
              </div>
            </div>
            {config.locations.map((location, index) => (
              <div key={location.id} className="grid gap-2 rounded-lg border border-[#e1e3e5] p-3 sm:grid-cols-2">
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
                <label className="flex items-center gap-2 text-sm">
                  <input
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
                  className="text-left text-sm text-[#d72c0d]"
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
            <div className="grid gap-3 sm:grid-cols-2">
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
        ) : null}

        {tab === "Delivery" ? (
          <section className="sp-card space-y-4 p-5">
            <label className="flex items-center gap-2 text-sm">
              <input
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
            <div className="grid gap-3 sm:grid-cols-2">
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
        ) : null}

        {tab === "Appearance" ? (
          <section className="grid gap-4 lg:grid-cols-2">
            <div className="sp-card space-y-3 p-5">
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
              <label className="flex items-center gap-2 text-sm">
                <input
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
            </div>
            <div className="sp-card p-5">
              <h2 className="mb-3 font-semibold">Live storefront preview</h2>
              <StorefrontPreview
                shop={config.shop}
                heading={config.appearance.heading}
                accent={config.appearance.accentColor}
                required={config.appearance.required}
              />
            </div>
          </section>
        ) : null}

        {tab === "Billing" ? (
          <section className="sp-card space-y-4 p-5">
            <h2 className="font-semibold">Current plan: {data.planDetails.name}</h2>
            <p className="text-sm text-[#6d7175]">
              {data.monthlyCount} pickup/delivery orders this month
              {usageLimit ? ` of ${usageLimit}` : " · unlimited"}
            </p>
            <div className="h-2 overflow-hidden rounded-full bg-[#e1e3e5]">
              <div className="h-full bg-[#008060]" style={{ width: `${usagePct}%` }} />
            </div>
            <a className="sp-btn" href={data.pricingUrl} target="_blank" rel="noreferrer">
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
    <label className="block text-sm">
      <span className="mb-1 block text-[#6d7175]">{label}</span>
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
    <div className="space-y-2">
      <h3 className="font-medium">Operating days & hours</h3>
      {WEEKDAYS.map((day) => (
        <div key={day} className="grid grid-cols-1 items-center gap-2 text-sm sm:grid-cols-[120px_1fr_1fr_auto]">
          <span className="capitalize">{day}</span>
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
          <label className="flex items-center gap-1">
            <input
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
