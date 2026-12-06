
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  FolderKanban,
  Wallet,
  Package,
  Settings,
  Store,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/dashboard/clients", label: "العملاء", icon: Users },
  { href: "/dashboard/store-requests", label: "طلبات المتاجر", icon: Store },
  { href: "/dashboard/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/dashboard/projects", label: "المشاريع", icon: FolderKanban },
  { href: "/dashboard/store-access", label: "إدارة متاجر العملاء", icon: Store },
  { href: "/dashboard/payments", label: "المدفوعات", icon: Wallet },
  { href: "/dashboard/packages", label: "الباقات", icon: Package },
  { href: "/dashboard/settings", label: "الإعدادات", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogout() {
    setLoggingOut(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        setErrorMessage("تعذر تسجيل الخروج. حاول مرة أخرى.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setErrorMessage("حدث خطأ في الاتصال. حاول مرة أخرى.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <aside className="bg-navy text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto">
      <div className="flex items-center justify-between p-4">
        <Link
          href="/dashboard"
          className="text-lg font-bold"
          onClick={() => setMenuOpen(false)}
        >
          نماء <span className="text-mint">كومرس</span>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-lg p-2 hover:bg-white/10 md:hidden"
          aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      <nav
        className={`px-2 pb-3 md:block ${
          menuOpen ? "block" : "hidden"
        }`}
      >
        <div className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href ||
              (href !== "/dashboard" && pathname.startsWith(`${href}/`));

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                  active
                    ? "bg-mint/15 text-mint font-semibold"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                <Icon size={19} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-5 border-t border-white/15 pt-4">
          {errorMessage && (
            <p role="alert" className="mb-3 px-3 text-sm text-red-300">
              {errorMessage}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-200 transition-colors hover:bg-white/10 disabled:opacity-50"
          >
            <LogOut size={19} />
            <span>
              {loggingOut ? "جارٍ تسجيل الخروج..." : "تسجيل الخروج"}
            </span>
          </button>
        </div>
      </nav>
    </aside>
  );
}
