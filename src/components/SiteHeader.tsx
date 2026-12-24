import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-[#e1e3e5] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="text-lg font-semibold text-[#202223]">
          SlotPicker
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm text-[#6d7175]">
          <Link href="/support">Support</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/demo" className="sp-btn whitespace-nowrap text-sm">
            Try Live Admin Demo
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#e1e3e5] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-[#6d7175] sm:flex-row sm:justify-between">
        <p>SlotPicker: Pickup & Delivery</p>
        <p>
          <a href="mailto:support@deployvet.com">support@deployvet.com</a>
        </p>
      </div>
    </footer>
  );
}
