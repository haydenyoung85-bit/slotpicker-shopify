"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";

const useCases = [
  { href: "/shopify-bakery-pickup", label: "Bakery" },
  { href: "/shopify-florist-delivery", label: "Florist" },
  { href: "/shopify-meal-prep-delivery", label: "Meal prep" },
] as const;

const compare = [
  { href: "/zapiet-alternative", label: "Zapiet" },
  { href: "/bird-alternative", label: "Bird" },
] as const;

const guides = [
  { href: "/shopify-local-pickup-date-picker", label: "Pickup date picker" },
  { href: "/shopify-delivery-time-slot", label: "Delivery time slots" },
  { href: "/shopify-pickup-scheduling", label: "Pickup scheduling" },
] as const;

function NavDropdown({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<{ href: string; label: string }>;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (!target?.closest(`[data-menu="${menuId}"]`)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [menuId, open]);

  return (
    <div className="sp-nav-dropdown" data-menu={menuId}>
      <button
        type="button"
        className="sp-nav-summary"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        {label} ▾
      </button>
      {open ? (
        <div className="sp-nav-menu" id={menuId} role="menu">
          {items.map((item) => (
            <Link key={item.href} href={item.href} role="menuitem" onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <header className="sp-header">
      <div className="sp-container sp-header-bar">
        <Link href="/" className="sp-display text-xl text-[#0F172A]">
          SlotPicker
        </Link>
        <nav className="sp-nav-desktop" aria-label="Primary">
          <NavDropdown label="Use cases" items={useCases} />
          <NavDropdown label="Guides" items={guides} />
          <NavDropdown label="Compare" items={compare} />
          <Link href="/#pricing" className="sp-nav-link">
            Pricing
          </Link>
          <Link href="/demo" className="sp-nav-link">
            Live demo
          </Link>
          <Link href="/#waitlist" className="sp-btn whitespace-nowrap text-sm">
            Join early access
          </Link>
        </nav>
        <div className="sp-header-mobile">
          <Link href="/#waitlist" className="sp-btn sp-btn-compact whitespace-nowrap">
            Join early access
          </Link>
          <button
            type="button"
            className="sp-icon-btn"
            aria-expanded={drawerOpen}
            aria-controls="site-drawer"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            onClick={() => setDrawerOpen((value) => !value)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              {drawerOpen ? (
                <path
                  d="M4 4l10 10M14 4L4 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3 5h12M3 9h12M3 13h12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>
      <div id="site-drawer" className={`sp-drawer${drawerOpen ? " is-open" : ""}`}>
        <div className="sp-container">
          <p className="sp-drawer-label">Use cases</p>
          {useCases.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setDrawerOpen(false)}>
              {item.label}
            </Link>
          ))}
          <p className="sp-drawer-label">Guides</p>
          {guides.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setDrawerOpen(false)}>
              {item.label}
            </Link>
          ))}
          <p className="sp-drawer-label">Compare</p>
          {compare.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setDrawerOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href="/#pricing" onClick={() => setDrawerOpen(false)}>
            Pricing
          </Link>
          <Link href="/demo" onClick={() => setDrawerOpen(false)}>
            Live demo
          </Link>
          <Link href="/support" onClick={() => setDrawerOpen(false)}>
            Support
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="sp-footer">
      <div className="sp-container sp-footer-grid text-sm">
        <div>
          <p className="sp-display text-xl text-[#0F172A]">SlotPicker</p>
          <p className="mt-2 max-w-[36ch] text-[#475569]">
            Pickup and local delivery times on the Shopify cart for bakeries, florists, and local
            kitchens.
          </p>
          <p className="mt-3">
            <a href="mailto:support@deployvet.com">support@deployvet.com</a>
          </p>
        </div>
        <div>
          <h2>Use cases</h2>
          <nav aria-label="Use cases" className="mt-1 grid">
            {useCases.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <h2>Guides</h2>
          <nav aria-label="Guides" className="mt-1 grid">
            {guides.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <h2>Compare</h2>
          <nav aria-label="Compare" className="mt-1 grid">
            {compare.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <Link href="/demo">Live demo</Link>
            <Link href="/#pricing">Pricing</Link>
          </nav>
        </div>
        <div>
          <h2>Company</h2>
          <nav aria-label="Company" className="mt-1 grid">
            <Link href="/support">Support</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
