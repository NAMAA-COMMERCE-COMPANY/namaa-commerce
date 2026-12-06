
import { createClient } from "@/lib/supabase/server";

export default async function StoreRequestsPage() {
  const supabase = await createClient();

  const { data: requests, error } = await supabase
    .from("store_requests")
    .select(`
      id,
      full_name,
      phone,
      email,
      business_name,
      business_type,
      city,
      message,
      status,
      created_at,
      packages (
        name
      )
    `)
    .order("created_at", { ascending: false });

  const statusLabels: Record<string, string> = {
    new: "جديد",
    contacted: "تم التواصل",
    converted: "تحول إلى عميل",
    rejected: "مرفوض",
  };

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">
        طلبات المتاجر
      </h1>

      <p className="mt-1 text-sm text-navy/60">
        متابعة طلبات إنشاء المتاجر الإلكترونية
      </p>

      {error ? (
        <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-600">
          تعذر تحميل طلبات المتاجر.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-5 shadow-sm">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b text-navy/60">
                <th className="p-3">الاسم</th>
                <th className="p-3">الهاتف</th>
                <th className="p-3">النشاط التجاري</th>
                <th className="p-3">المدينة</th>
                <th className="p-3">الباقة</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">التاريخ</th>
              </tr>
            </thead>

            <tbody>
              {requests?.map((request) => {
                const selectedPackage = Array.isArray(request.packages)
                  ? request.packages[0]
                  : request.packages;

                return (
                  <tr key={request.id} className="border-b last:border-0">
                    <td className="p-3">
                      <div className="font-medium">
                        {request.full_name}
                      </div>
                      <div className="text-xs text-navy/50">
                        {request.business_name}
                      </div>
                    </td>

                    <td className="p-3" dir="ltr">
                      {request.phone}
                    </td>

                    <td className="p-3">
                      {request.business_type || "—"}
                    </td>

                    <td className="p-3">
                      {request.city || "—"}
                    </td>

                    <td className="p-3">
                      {selectedPackage?.name || "—"}
                    </td>

                    <td className="p-3">
                      {statusLabels[request.status] || request.status}
                    </td>

                    <td className="p-3">
                      {new Date(request.created_at).toLocaleDateString("ar-IQ")}
                    </td>
                  </tr>
                );
              })}

              {requests?.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-navy/50">
                    لا توجد طلبات متاجر حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
