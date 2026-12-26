"use client";

import { FormEvent, useState } from "react";

type StatsResponse = {
  ok?: boolean;
  error?: string;
  waitlist?: {
    total: number;
    byBusinessType: Record<string, number>;
    bySourcePage: Record<string, number>;
    byUtmSource: Record<string, number>;
  };
  pageViews?: {
    today: { date: string; total: number; byPath: Record<string, number> };
    last7Days: { total: number; byPath: Record<string, number> };
  };
};

function CountTable({ title, counts }: { title: string; counts: Record<string, number> }) {
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return (
    <section className="sp-card p-5">
      <h2 className="font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-[#475569]">No data yet.</p>
      ) : (
        <ul className="mt-3 grid gap-2 text-sm">
          {rows.map(([label, count]) => (
            <li key={label} className="flex justify-between gap-4 border-b border-[#DCE3EC] pb-2">
              <span className="min-w-0 break-all">{label}</span>
              <strong>{count}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function InternalStatsPage() {
  const [token, setToken] = useState("");
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/waitlist/stats", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await response.json()) as StatsResponse;
    if (!response.ok || !data.ok) {
      setStats(null);
      setError(data.error || "Could not load stats.");
      return;
    }
    setStats(data);
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="sp-display text-3xl">SlotPicker waitlist and viewer stats</h1>
      <p className="mt-2 text-sm text-[#475569]">
        Read-only totals. Emails are not shown here. Use the stats token from the server environment.
      </p>
      <form onSubmit={onSubmit} className="mt-6 flex flex-wrap gap-3">
        <input
          className="sp-input max-w-md"
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Stats token"
          autoComplete="off"
        />
        <button className="sp-btn" type="submit">
          Load stats
        </button>
      </form>
      {error ? <p className="mt-4 text-sm text-[#8e1f0b]">{error}</p> : null}
      {stats?.waitlist && stats.pageViews ? (
        <div className="mt-8 grid gap-4">
          <section className="grid gap-4 sm:grid-cols-3">
            <div className="sp-card p-5">
              <p className="text-sm text-[#475569]">Waitlist signups</p>
              <p className="mt-2 text-3xl font-semibold">{stats.waitlist.total}</p>
            </div>
            <div className="sp-card p-5">
              <p className="text-sm text-[#475569]">Page views today</p>
              <p className="mt-2 text-3xl font-semibold">{stats.pageViews.today.total}</p>
            </div>
            <div className="sp-card p-5">
              <p className="text-sm text-[#475569]">Page views, last 7 days</p>
              <p className="mt-2 text-3xl font-semibold">{stats.pageViews.last7Days.total}</p>
            </div>
          </section>
          <CountTable title="Signups by business type" counts={stats.waitlist.byBusinessType} />
          <CountTable title="Signups by source page" counts={stats.waitlist.bySourcePage} />
          <CountTable title="Signups by UTM source" counts={stats.waitlist.byUtmSource} />
          <CountTable title="Today by path" counts={stats.pageViews.today.byPath} />
          <CountTable title="Last 7 days by path" counts={stats.pageViews.last7Days.byPath} />
        </div>
      ) : null}
    </main>
  );
}
