
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Package = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_iqd: number;
  billing_type: string;
  features: unknown;
  image_url: string | null;
};

function PackageCover({
  slug,
  name,
  imageUrl,
}: {
  slug: string;
  name: string;
  imageUrl: string | null;
}) {
  if (imageUrl) {
    return (
      <div className="aspect-[16/9] overflow-hidden">
        <img
          src={imageUrl}
          alt={`صورة ${name}`}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden ${
        slug === "launch"
          ? "bg-gradient-to-br from-emerald-100 to-teal-200"
          : slug === "growth"
          ? "bg-gradient-to-br from-blue-100 to-cyan-200"
          : "bg-gradient-to-br from-slate-200 to-indigo-200"
      }`}
      role="img"
      aria-label={`صورة تعريفية لـ ${name}`}
    >
      {slug === "launch" && (
        <svg viewBox="0 0 600 300" className="h-full w-full" fill="none">
          <rect x="130" y="45" width="340" height="220" rx="16" fill="white" />
          <rect x="130" y="45" width="340" height="38" rx="12" fill="#064E3B" />
          <circle cx="153" cy="64" r="5" fill="#A7F3D0" />
          <circle cx="171" cy="64" r="5" fill="#A7F3D0" />
          <rect x="195" y="58" width="115" height="10" rx="5" fill="#A7F3D0" />
          <rect x="155" y="105" width="130" height="125" rx="9" fill="#D1FAE5" />
          <rect x="305" y="108" width="140" height="12" rx="6" fill="#065F46" />
          <rect x="305" y="132" width="105" height="8" rx="4" fill="#A7F3D0" />
          <rect x="305" y="155" width="120" height="34" rx="8" fill="#059669" />
          <rect x="305" y="204" width="95" height="8" rx="4" fill="#D1D5DB" />
          <path d="M185 190 L220 145 L255 190" stroke="#059669" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="220" cy="130" r="15" fill="#34D399" />
        </svg>
      )}

      {slug === "growth" && (
        <svg viewBox="0 0 600 300" className="h-full w-full" fill="none">
          <rect x="95" y="35" width="410" height="235" rx="16" fill="white" />
          <rect x="95" y="35" width="410" height="42" rx="12" fill="#1E40AF" />
          <rect x="120" y="51" width="90" height="10" rx="5" fill="#BFDBFE" />
          <rect x="120" y="95" width="360" height="28" rx="8" fill="#EFF6FF" />
          <rect x="120" y="145" width="105" height="95" rx="9" fill="#DBEAFE" />
          <rect x="247" y="145" width="105" height="95" rx="9" fill="#CFFAFE" />
          <rect x="374" y="145" width="105" height="95" rx="9" fill="#E0E7FF" />
          <rect x="142" y="163" width="61" height="39" rx="6" fill="#60A5FA" />
          <rect x="269" y="163" width="61" height="39" rx="6" fill="#22D3EE" />
          <rect x="396" y="163" width="61" height="39" rx="6" fill="#818CF8" />
          <path d="M150 218 H195 M277 218 H322 M404 218 H449" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}

      {slug === "business" && (
        <svg viewBox="0 0 600 300" className="h-full w-full" fill="none">
          <rect x="85" y="35" width="430" height="235" rx="16" fill="#172554" />
          <rect x="85" y="35" width="430" height="38" rx="12" fill="#1E293B" />
          <circle cx="108" cy="54" r="5" fill="#FCD34D" />
          <circle cx="126" cy="54" r="5" fill="#A5B4FC" />
          <rect x="155" y="49" width="105" height="10" rx="5" fill="#94A3B8" />
          <rect x="110" y="94" width="110" height="65" rx="9" fill="#312E81" />
          <rect x="235" y="94" width="110" height="65" rx="9" fill="#1D4ED8" />
          <rect x="360" y="94" width="130" height="65" rx="9" fill="#0F766E" />
          <path d="M130 139 L151 119 L172 130 L199 108" stroke="#A5B4FC" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="130" y="174" width="340" height="75" rx="9" fill="#1E3A8A" />
          <path d="M155 226 L195 207 L235 216 L275 188 L315 201 L355 180 L395 193 L445 174" stroke="#FCD34D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M155 236 H445" stroke="#64748B" strokeWidth="2" />
        </svg>
      )}

      {!["launch", "growth", "business"].includes(slug) && (
        <div className="text-4xl font-bold text-navy">{name}</div>
      )}
    </div>
  );
}

export default async function PricingPage() {
  let packages: Package[] = [];
  let errorMessage = "";

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("packages")
      .select(
        "id, name, slug, description, price_iqd, billing_type, features, image_url"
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
                className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Link
                  href={`/pricing/${pkg.slug}`}
                  className="flex flex-1 flex-col"
                >
                  <PackageCover
                    slug={pkg.slug}
                    name={pkg.name}
                    imageUrl={pkg.image_url}
                  />

                  <div className="flex flex-1 flex-col p-8">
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

                    <p className="mt-auto text-center font-bold text-emerald-700">
                      عرض تفاصيل الباقة ←
                    </p>
                  </div>
                </Link>

                <div className="px-8 pb-8">
                  <Link
                    href={`/order?package=${encodeURIComponent(pkg.id)}`}
                    className="block rounded-xl bg-emerald-600 px-6 py-4 text-center font-bold text-white transition hover:bg-emerald-700"
                  >
                    اطلب هذه الباقة
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
