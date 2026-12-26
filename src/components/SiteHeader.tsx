import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-[#e4ddd3] bg-[#fffdf9]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="sp-display text-xl text-[#1c1915]">
          SlotPicker
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm text-[#6b645c]">
          <Link href="/zapiet-alternative">Zapiet alternative</Link>
          <Link href="/support">Support</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/demo" className="sp-btn whitespace-nowrap text-sm">
            Open the live demo
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#e4ddd3] bg-[#fffdf9]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-[#6b645c] sm:flex-row sm:justify-between">
        <p>SlotPicker for local Shopify shops</p>
        <p>
          <a href="mailto:support@deployvet.com">support@deployvet.com</a>
        </p>
      </div>
    </footer>
  );
}
