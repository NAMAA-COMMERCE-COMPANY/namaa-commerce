
import { createClient } from "@/lib/supabase/server";

export default async function PaymentsPage() {
  const supabase = await createClient();

  const { data: payments, error } = await supabase
    .from("payments")
    .select(`
      id,
      amount_iqd,
      method,
      status,
      paid_at,
      reference,
      notes,
      created_at,
      clients (full_name),
      orders (id),
      projects (name)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main dir="rtl">
        <h1 className="text-2xl font-bold text-navy">المدفوعات</h1>
        <p className="mt-4 text-red-600">
          تعذر تحميل بيانات المدفوعات.
        </p>
      </main>
    );
  }

  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const statusLabels: Record<string, string> = {
    pending: "قيد الانتظار",
    paid: "مدفوع",
    completed: "مكتمل",
    failed: "فشل",
    cancelled: "ملغي",
    refunded: "مسترد",
  };

  const methodLabels: Record<string, string> = {
    cash: "نقداً",
    bank_transfer: "تحويل مصرفي",
    zaincash: "زين كاش",
    card: "بطاقة",
  };

  const formatDate = (date: string | null) =>
    date ? new Date(date).toLocaleDateString("ar-IQ") : "—";

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">المدفوعات</h1>

      <p className="mt-1 text-sm text-navy/60">
        متابعة وإدارة المدفوعات المالية
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-5 shadow-sm">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-navy/60">
              <th className="p-3">العميل</th>
              <th className="p-3">المشروع</th>
              <th className="p-3">المبلغ</th>
              <th className="p-3">طريقة الدفع</th>
              <th className="p-3">الحالة</th>
              <th className="p-3">تاريخ الدفع</th>
              <th className="p-3">رقم المرجع</th>
            </tr>
          </thead>

          <tbody>
            {payments?.map((payment) => {
              const client = Array.isArray(payment.clients)
                ? payment.clients[0]
                : payment.clients;

              const project = Array.isArray(payment.projects)
                ? payment.projects[0]
                : payment.projects;

              return (
                <tr key={payment.id} className="border-b last:border-0">
                  <td className="p-3">
                    {client?.full_name || "—"}
                  </td>

                  <td className="p-3">
                    {project?.name || "—"}
                  </td>

                  <td className="p-3 font-medium">
                    {numberFormat.format(Number(payment.amount_iqd))} د.ع
                  </td>

                  <td className="p-3">
                    {methodLabels[payment.method] || payment.method}
                  </td>

                  <td className="p-3">
                    {statusLabels[payment.status] || payment.status}
                  </td>

                  <td className="p-3">
                    {formatDate(payment.paid_at)}
                  </td>

                  <td className="p-3">
                    {payment.reference || "—"}
                  </td>
                </tr>
              );
            })}

            {payments?.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-navy/50">
                  لا توجد مدفوعات حالياً.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
