
import { createClient } from "@/lib/supabase/server";

export default async function PackagesPage() {
  const supabase = await createClient();

  const { data: packages, error } = await supabase
    .from("packages")
    .select(`
      id,
      name,
      slug,
      description,
      price_iqd,
      billing_type,
      features,
      is_active,
      sort_order
    `)
    .order("sort_order", { ascending: true });

  if (error) {
    return (
      <main dir="rtl">
        <h1 className="text-2xl font-bold text-navy">الباقات</h1>
        <p className="mt-4 text-red-600">
          تعذر تحميل بيانات الباقات.
        </p>
      </main>
    );
  }

  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const billingLabels: Record<string, string> = {
    one_time: "دفعة واحدة",
    monthly: "شهري",
    yearly: "سنوي",
  };

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">الباقات</h1>

      <p className="mt-1 text-sm text-navy/60">
        عرض ومتابعة باقات نماء كومرس
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {packages?.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-2xl bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold text-navy">
                {pkg.name}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  pkg.is_active
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {pkg.is_active ? "نشطة" : "غير نشطة"}
              </span>
            </div>

            <p className="mt-2 text-sm text-navy/60">
              {pkg.description || "لا يوجد وصف"}
            </p>

            <p className="mt-4 text-2xl font-bold text-navy">
              {numberFormat.format(Number(pkg.price_iqd))} د.ع
            </p>

            <p className="mt-1 text-sm text-navy/60">
              {billingLabels[pkg.billing_type] || pkg.billing_type}
            </p>

            <div className="mt-4 border-t pt-4">
              <h3 className="mb-2 text-sm font-semibold text-navy">
                مميزات الباقة
              </h3>

              {Array.isArray(pkg.features) && pkg.features.length > 0 ? (
                <ul className="space-y-2 text-sm text-navy/70">
                  {pkg.features.map((feature: unknown, index: number) => (
                    <li key={index}>
                      • {typeof feature === "string"
                        ? feature
                        : JSON.stringify(feature)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-navy/50">
                  لا توجد مميزات مسجلة.
                </p>
              )}
            </div>

            <p className="mt-4 text-xs text-navy/40">
              المعرف: {pkg.slug}
            </p>
          </div>
        ))}

        {packages?.length === 0 && (
          <p className="rounded-2xl bg-white p-6 text-center text-navy/50 sm:col-span-2 xl:col-span-3">
            لا توجد باقات حالياً.
          </p>
        )}
      </div>
    </main>
  );
}
