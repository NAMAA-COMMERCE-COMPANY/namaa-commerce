
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Package = {
  id: string;
  name: string;
  description: string | null;
  price_iqd: number;
  billing_type: string;
  features: unknown;
};

export default async function PricingPage() {
  let packages: Package[] = [];
  let errorMessage = "";

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("packages")
      .select(
        "id, name, description, price_iqd, billing_type, features"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      errorMessage = "تعذر تحميل الباقات حالياً.";
    } else {
      packages = (data || []) as Package[];
    }
  } catch {
    errorMessage = "حدث خطأ أثناء الاتصال. يرجى المحاولة لاحقاً.";
  }

  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const billingLabels: Record<string, string> = {
    one_time: "دفعة واحدة",
    monthly: "شهرياً",
    yearly: "سنوياً",
  };

  return (
    <main dir="rtl" className="min-h-screen bg-surface">
      <section className="bg-navy px-6 py-24 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold text-emerald-400">
            باقاتنا
          </p>

          <h1 className="mb-6 text-4xl font-bold md:text-5xl">
            اختر الباقة المناسبة لمشروعك
          </h1>

          <p className="max-w-2xl text-lg leading-9 text-white/75">
            نقدم باقات متنوعة تساعدك على إطلاق مشروعك
            الإلكتروني وتطويره وفق احتياجاتك.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-navy">
            الباقات المتاحة
          </h2>

          <p className="text-gray-600">
            جميع الأسعار والمميزات المعروضة يتم جلبها مباشرة من النظام.
          </p>
        </div>

        {errorMessage && (
          <p className="rounded-xl bg-red-50 p-5 text-center text-red-700">
            {errorMessage}
          </p>
        )}

        {!errorMessage && packages.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h3 className="mb-3 text-xl font-bold text-navy">
              لا توجد باقات متاحة حالياً
            </h3>

            <p className="text-gray-600">
              يمكنك التواصل معنا لمعرفة الحلول المتوفرة لمشروعك.
            </p>
          </div>
        )}

        {!errorMessage && packages.length > 0 && (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <h3 className="mb-3 text-2xl font-bold text-navy">
                  {pkg.name}
                </h3>

                <p className="min-h-16 leading-8 text-gray-600">
                  {pkg.description || "باقة مصممة لتلبية احتياجات مشروعك."}
                </p>

                <div className="my-6 border-y border-gray-100 py-6">
                  <p className="text-3xl font-bold text-emerald-700">
                    {numberFormat.format(Number(pkg.price_iqd))}
                    <span className="mr-2 text-base font-medium text-gray-500">
                      د.ع
                    </span>
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    {billingLabels[pkg.billing_type] || pkg.billing_type}
                  </p>
                </div>

                <div className="mb-8 flex-1">
                  <h4 className="mb-4 font-bold text-navy">
                    مميزات الباقة
                  </h4>

                  {Array.isArray(pkg.features) &&
                  pkg.features.length > 0 ? (
                    <ul className="space-y-3 text-sm leading-7 text-gray-600">
                      {pkg.features.map((feature, index) => (
                        <li key={index} className="flex gap-2">
                          <span className="font-bold text-emerald-600">
                            ✓
                          </span>
                          <span>
                            {typeof feature === "string"
                              ? feature
                              : JSON.stringify(feature)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">
                      تواصل معنا لمعرفة تفاصيل الباقة.
                    </p>
                  )}
                </div>

                <Link
                  href={`/order?package=${encodeURIComponent(pkg.id)}`}
                  className="block rounded-xl bg-emerald-600 px-6 py-4 text-center font-bold text-white transition hover:bg-emerald-700"
                >
                  اطلب هذه الباقة
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
