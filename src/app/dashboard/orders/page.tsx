
import { createClient } from "@/lib/supabase/server";

export default async function OrdersPage() {
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_iqd,
      notes,
      created_at,
      clients (
        full_name,
        phone
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main dir="rtl">
        <h1 className="text-2xl font-bold text-navy">الطلبات</h1>
        <p className="mt-4 text-red-600">
          تعذر تحميل بيانات الطلبات.
        </p>
      </main>
    );
  }

  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const statusLabels: Record<string, string> = {
    new: "جديد",
    in_progress: "قيد التنفيذ",
    done: "مكتمل",
    cancelled: "ملغي",
  };

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">الطلبات</h1>

      <p className="mt-1 text-sm text-navy/60">
        إدارة ومتابعة طلبات العملاء
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-5 shadow-sm">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-navy/60">
              <th className="p-3">العميل</th>
              <th className="p-3">رقم الهاتف</th>
              <th className="p-3">المبلغ</th>
              <th className="p-3">الحالة</th>
              <th className="p-3">التاريخ</th>
            </tr>
          </thead>

          <tbody>
            {orders?.map((order) => {
              const client = Array.isArray(order.clients)
                ? order.clients[0]
                : order.clients;

              return (
                <tr key={order.id} className="border-b last:border-0">
                  <td className="p-3">
                    {client?.full_name || "—"}
                  </td>

                  <td className="p-3" dir="ltr">
                    {client?.phone || "—"}
                  </td>

                  <td className="p-3">
                    {numberFormat.format(Number(order.total_iqd))} د.ع
                  </td>

                  <td className="p-3">
                    {statusLabels[order.status] || order.status}
                  </td>

                  <td className="p-3">
                    {new Date(order.created_at).toLocaleDateString("ar-IQ")}
                  </td>
                </tr>
              );
            })}

            {orders?.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-navy/50">
                  لا توجد طلبات حالياً.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
