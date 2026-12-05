import { requireOwner } from "@/lib/auth";
import StatCard from "@/components/dashboard/StatCard";
import type { StatItem } from "@/types";

// بيانات تجريبية فقط، تُستبدل ببيانات Supabase في المرحلة 3
const stats: StatItem[] = [
  { label: "العملاء", value: "24" },
  { label: "الطلبات الجديدة", value: "7" },
  { label: "المشاريع الجارية", value: "5" },
  { label: "إيرادات الشهر (د.ع)", value: "1,250,000" },
];

export default async function DashboardPage() {
  // فحص مستقل داخل الصفحة: لا نعتمد على التخطيط وحده
  await requireOwner();
  return (
    <>
      <h1 className="text-2xl font-bold text-navy">لوحة تحكم المالك</h1>
      <p className="mt-1 text-sm text-navy/60">بيانات تجريبية</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
    </>
  );
}
