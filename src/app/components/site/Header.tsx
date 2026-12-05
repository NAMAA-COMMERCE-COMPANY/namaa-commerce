import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-navy">
          نماء <span className="text-emerald">كومرس</span>
        </Link>
        <nav className="hidden gap-6 text-sm font-medium text-navy/80 md:flex">
          {siteConfig.nav.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-emerald">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/order"
          className="rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          اطلب متجرك
        </Link>
      </div>
    </header>
  );
}
