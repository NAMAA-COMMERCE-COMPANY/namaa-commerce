
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import StatCard from "@/components/dashboard/StatCard";
import type { StatItem } from "@/types";

export default async function DashboardPage() {
  await requireOwner();

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_dashboard_stats");

  const statsRow = data?.[0];
  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const stats: StatItem[] = [
    {
      label: "العملاء",
      value: statsRow
        ? numberFormat.format(Number(statsRow.clients_count))
        : "—",
    },
    {
      label: "الطلبات الجديدة",
      value: statsRow
        ? numberFormat.format(Number(statsRow.new_orders_count))
        : "—",
    },
    {
      label: "المشاريع الجارية",
      value: statsRow
        ? numberFormat.format(Number(statsRow.active_projects_count))
        : "—",
    },
    {
      label: "إيرادات الشهر (د.ع)",
      value: statsRow
        ? numberFormat.format(Number(statsRow.monthly_revenue_iqd))
        : "—",
    },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold text-navy">
        لوحة تحكم المالك
      </h1>

      <p className="mt-1 text-sm text-navy/60">
        الإحصائيات الفعلية من قاعدة البيانات
      </p>

      {error && (
        <p className="mt-4 text-sm text-red-600">
          تعذر تحميل الإحصائيات. يرجى تحديث الصفحة.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
    </>
  );
}
