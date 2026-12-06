
const services = [
  {
    number: "01",
    title: "إنشاء المتاجر الإلكترونية",
    description:
      "تصميم وتطوير متاجر إلكترونية احترافية تساعدك على عرض منتجاتك واستقبال طلبات عملائك.",
  },
  {
    number: "02",
    title: "تصميم المواقع الإلكترونية",
    description:
      "إنشاء مواقع عصرية ومتجاوبة تعكس هوية شركتك وتمنح زوارك تجربة استخدام مميزة.",
  },
  {
    number: "03",
    title: "تطوير الأنظمة الرقمية",
    description:
      "تطوير حلول وأنظمة رقمية تساعد على تنظيم أعمالك وإدارة عملياتك بكفاءة.",
  },
  {
    number: "04",
    title: "إدارة وتطوير المتاجر",
    description:
      "مساعدتك في تطوير متجرك وتحسين تجربة العملاء وتنظيم المنتجات والطلبات.",
  },
  {
    number: "05",
    title: "تصميم الهوية الرقمية",
    description:
      "بناء حضور رقمي متناسق يعكس شخصية علامتك التجارية ويعزز ثقة عملائك.",
  },
  {
    number: "06",
    title: "الدعم الفني",
    description:
      "مساعدتك في متابعة مشروعك الإلكتروني ومعالجة المشكلات التقنية وتطويره.",
  },
];

export default function ServicesPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-surface">
      <section className="bg-navy px-6 py-24 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold text-emerald-400">
            خدماتنا
          </p>

          <h1 className="mb-6 text-4xl font-bold md:text-5xl">
            حلول رقمية تساعد أعمالك على النمو
          </h1>

          <p className="max-w-2xl text-lg leading-9 text-white/75">
            نقدم مجموعة من الخدمات الرقمية والتقنية لمساعدتك
            على إطلاق مشروعك وتطوير حضورك الإلكتروني.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-navy">
            ماذا نقدم لك؟
          </h2>
          <p className="leading-8 text-gray-600">
            اختر الخدمة المناسبة لاحتياجات مشروعك.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.number}
              className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="mb-6 inline-flex rounded-xl bg-emerald-50 px-4 py-2 font-bold text-emerald-700">
                {service.number}
              </span>

              <h3 className="mb-4 text-xl font-bold text-navy">
                {service.title}
              </h3>

              <p className="leading-8 text-gray-600">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white px-6 py-20 text-center">
        <h2 className="mb-5 text-3xl font-bold text-navy">
          هل تريد البدء بمشروعك؟
        </h2>

        <p className="mb-8 text-gray-600">
          أخبرنا بفكرتك وسنعمل معك على تحويلها إلى مشروع رقمي.
        </p>

        <a
          href="/order"
          className="inline-flex rounded-xl bg-emerald-600 px-8 py-4 font-bold text-white transition hover:bg-emerald-700"
        >
          اطلب خدمتك الآن
        </a>
      </section>
    </main>
  );
}
