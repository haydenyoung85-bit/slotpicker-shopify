import Link from "next/link";

const compareLinks = [
  { href: "/", label: "Home" },
  { href: "/zapiet-alternative", label: "Zapiet alternative" },
  { href: "/bird-alternative", label: "Bird alternative" },
  { href: "/shopify-bakery-pickup", label: "Bakery pickup" },
  { href: "/shopify-florist-delivery", label: "Florist delivery" },
  { href: "/shopify-meal-prep-delivery", label: "Meal prep" },
  { href: "/demo", label: "Demo" },
  { href: "/support", label: "Support" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-[#e4ddd3] bg-[#fffdf9]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="sp-display text-xl text-[#1c1915]">
          SlotPicker
        </Link>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#6b645c]">
          <Link href="/shopify-bakery-pickup">Bakery pickup</Link>
          <Link href="/shopify-florist-delivery">Florist delivery</Link>
          <Link href="/shopify-meal-prep-delivery">Meal prep</Link>
          <Link href="/bird-alternative">Bird alternative</Link>
          <Link href="/zapiet-alternative">Zapiet alternative</Link>
          <Link href="/support">Support</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/#waitlist" className="sp-btn-secondary whitespace-nowrap text-sm">
            Join the waitlist
          </Link>
          <Link href="/demo" className="sp-btn whitespace-nowrap text-sm">
            Open the live demo
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function ComparisonNav({ current }: { current?: string }) {
  return (
    <nav
      aria-label="Compare SlotPicker"
      className="mt-8 flex flex-wrap gap-x-4 gap-y-2 border-y border-[#e4ddd3] py-3 text-sm text-[#6b645c]"
    >
      {compareLinks.map((link) => {
        const active = current === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={active ? "font-semibold text-[#1c1915]" : "hover:text-[#1c1915]"}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#e4ddd3] bg-[#fffdf9]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-[#6b645c]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <p>SlotPicker for local Shopify shops</p>
          <p>
            <a href="mailto:support@deployvet.com">support@deployvet.com</a>
          </p>
        </div>
        <nav aria-label="Site" className="flex flex-wrap gap-x-4 gap-y-2">
          {compareLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-[#1c1915]">
              {link.label}
            </Link>
          ))}
          <Link href="/privacy" className="hover:text-[#1c1915]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#1c1915]">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
