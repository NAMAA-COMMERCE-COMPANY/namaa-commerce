
import Link from "next/link";
import {
  LayoutDashboard, Users, ShoppingCart, FolderKanban,
  Wallet, Package, Settings, Store,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/dashboard/clients", label: "العملاء", icon: Users },
  { href: "/dashboard/store-requests", label: "طلبات المتاجر", icon: Store },
  { href: "/dashboard/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/dashboard/projects", label: "المشاريع", icon: FolderKanban },
  { href: "/dashboard/payments", label: "المدفوعات", icon: Wallet },
  { href: "/dashboard/packages", label: "الباقات", icon: Package },
  { href: "/dashboard/settings", label: "الإعدادات", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="bg-navy text-white md:min-h-screen md:w-64">
      <div className="p-4 text-lg font-bold">
        نماء <span className="text-mint">كومرس</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:block md:space-y-1 md:overflow-visible">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/10"
          >
            <Icon size={18} className="text-mint" /> {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
