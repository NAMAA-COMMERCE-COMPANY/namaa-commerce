
export default function AboutPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-surface">
      <section className="bg-navy px-6 py-24 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold text-emerald-400">
            من نحن
          </p>

          <h1 className="mb-6 text-4xl font-bold md:text-5xl">
            نبني حلولاً رقمية تنمّي أعمالك
          </h1>

          <p className="max-w-2xl text-lg leading-9 text-white/75">
            في NAMAA COMMERCE نساعد الشركات وأصحاب المشاريع
            على الانتقال إلى العالم الرقمي من خلال إنشاء المتاجر
            الإلكترونية وتقديم الحلول التقنية التي تدعم نمو أعمالهم.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2">
        <div>
          <h2 className="mb-5 text-3xl font-bold text-navy">
            رؤيتنا
          </h2>
          <p className="leading-9 text-gray-600">
            أن نكون شريكاً موثوقاً في التحول الرقمي، ونساهم
            في تمكين المشاريع والشركات من الوصول إلى عملائها
            وتطوير حضورها الإلكتروني.
          </p>
        </div>

        <div>
          <h2 className="mb-5 text-3xl font-bold text-navy">
            رسالتنا
          </h2>
          <p className="leading-9 text-gray-600">
            تقديم خدمات تجارة إلكترونية وحلول رقمية عملية
            تجمع بين الجودة وسهولة الاستخدام والاهتمام
            باحتياجات كل عميل.
          </p>
        </div>
      </section>

      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="mb-6 text-3xl font-bold text-navy">
            لماذا تختار NAMAA COMMERCE؟
          </h2>

          <div className="grid gap-6 text-right md:grid-cols-3">
            {[
              {
                title: "حلول متكاملة",
                description:
                  "نوفر لك الحلول التي تحتاجها لإطلاق وتطوير مشروعك الإلكتروني.",
              },
              {
                title: "اهتمام بالتفاصيل",
                description:
                  "نحرص على تقديم تجربة استخدام واضحة ومناسبة لعملائك.",
              },
              {
                title: "شراكة مستمرة",
                description:
                  "نهتم ببناء علاقة عمل تساعد مشروعك على النمو والتطور.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-100 p-8 shadow-sm"
              >
                <h3 className="mb-4 text-xl font-bold text-navy">
                  {item.title}
                </h3>
                <p className="leading-8 text-gray-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 text-center">
        <h2 className="mb-5 text-3xl font-bold text-navy">
          هل أنت مستعد لتطوير مشروعك؟
        </h2>

        <p className="mb-8 text-gray-600">
          دعنا نساعدك في بناء حضورك الرقمي.
        </p>

        <a
          href="/order"
          className="inline-flex rounded-xl bg-emerald-600 px-8 py-4 font-bold text-white transition hover:bg-emerald-700"
        >
          ابدأ مشروعك الآن
        </a>
      </section>
    </main>
  );
}
