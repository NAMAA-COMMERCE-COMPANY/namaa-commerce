
import { createClient } from "@/lib/supabase/server";

export default async function ClientsPage() {
  const supabase = await createClient();

  const { data: clients, error } = await supabase
    .from("clients")
    .select("id, full_name, phone, email, business_name, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main dir="rtl">
        <h1 className="text-2xl font-bold text-navy">العملاء</h1>
        <p className="mt-4 text-red-600">
          تعذر تحميل بيانات العملاء.
        </p>
      </main>
    );
  }

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">العملاء</h1>

      <p className="mt-1 text-sm text-navy/60">
        إدارة ومتابعة عملاء نماء كومرس
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-5 shadow-sm">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-navy/60">
              <th className="p-3">الاسم</th>
              <th className="p-3">رقم الهاتف</th>
              <th className="p-3">البريد الإلكتروني</th>
              <th className="p-3">النشاط التجاري</th>
            </tr>
          </thead>

          <tbody>
            {clients?.map((client) => (
              <tr key={client.id} className="border-b last:border-0">
                <td className="p-3">{client.full_name}</td>

                <td className="p-3" dir="ltr">
                  {client.phone || "—"}
                </td>

                <td className="p-3">
                  {client.email || "—"}
                </td>

                <td className="p-3">
                  {client.business_name || "—"}
                </td>
              </tr>
            ))}

            {clients?.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-6 text-center text-navy/50"
                >
                  لا يوجد عملاء حالياً.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
