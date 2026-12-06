
import Link from "next/link";
import { notFound } from "next/navigation";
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

export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: pkg, error } = await supabase
    .from("packages")
    .select(
      "id, name, slug, description, price_iqd, billing_type, features, image_url"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error || !pkg) {
    notFound();
  }

  const selectedPackage = pkg as Package;
  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const billingLabels: Record<string, string> = {
    one_time: "دفعة واحدة",
    monthly: "شهرياً",
    yearly: "سنوياً",
  };

  const features = Array.isArray(selectedPackage.features)
    ? selectedPackage.features
    : [];

  return (
    <main dir="rtl" className="min-h-screen bg-surface">
      <section className="bg-navy px-6 py-16 text-white">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/pricing"
            className="mb-8 inline-block text-emerald-300 hover:text-white"
          >
            ← العودة إلى الباقات
          </Link>

          <p className="mb-4 font-semibold text-emerald-400">
            تفاصيل الباقة
          </p>

          <h1 className="mb-5 text-4xl font-bold md:text-5xl">
            {selectedPackage.name}
          </h1>

          <p className="max-w-2xl leading-9 text-white/75">
            {selectedPackage.description ||
              "باقة مصممة لتلبية احتياجات مشروعك الإلكتروني."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14">
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          {selectedPackage.image_url ? (
            <img
              src={selectedPackage.image_url}
              alt={selectedPackage.name}
              className="aspect-[16/9] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900 text-3xl font-bold text-white">
              {selectedPackage.name}
            </div>
          )}

          <div className="p-7 md:p-10">
            <div className="mb-8">
              <p className="mb-3 text-gray-500">سعر الباقة</p>
              <p className="text-4xl font-bold text-emerald-700">
                {numberFormat.format(Number(selectedPackage.price_iqd))}
                <span className="mr-2 text-lg text-gray-500">د.ع</span>
              </p>
              <p className="mt-2 text-sm text-gray-500">
                {billingLabels[selectedPackage.billing_type] ||
                  selectedPackage.billing_type}
              </p>
            </div>

            <div className="border-t border-gray-100 pt-8">
              <h2 className="mb-6 text-2xl font-bold text-navy">
                جميع مميزات الباقة
              </h2>

              {features.length > 0 ? (
                <ul className="space-y-4">
                  {features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 leading-8 text-gray-700"
                    >
                      <span className="font-bold text-emerald-600">✓</span>
                      <span>
                        {typeof feature === "string"
                          ? feature
                          : JSON.stringify(feature)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">
                  تواصل معنا لمعرفة تفاصيل الباقة.
                </p>
              )}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <Link
                href={`/demo/${selectedPackage.slug}`}
                className="rounded-xl border-2 border-emerald-600 px-6 py-4 text-center font-bold text-emerald-700 transition hover:bg-emerald-50"
              >
                شاهد نموذج المتجر
              </Link>

              <Link
                href={`/order?package=${encodeURIComponent(selectedPackage.id)}`}
                className="rounded-xl bg-emerald-600 px-6 py-4 text-center font-bold text-white transition hover:bg-emerald-700"
              >
                اطلب هذه الباقة
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
