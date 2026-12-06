
const projects = [
  {
    number: "01",
    title: "المتاجر الإلكترونية",
    category: "التجارة الإلكترونية",
    description:
      "إنشاء متاجر إلكترونية احترافية لعرض المنتجات وإدارة الطلبات وتسهيل عمليات البيع.",
  },
  {
    number: "02",
    title: "مواقع الشركات",
    category: "تصميم المواقع",
    description:
      "تصميم مواقع تعريفية للشركات والمؤسسات لعرض خدماتها وتعزيز حضورها الرقمي.",
  },
  {
    number: "03",
    title: "الأنظمة الرقمية",
    category: "الحلول التقنية",
    description:
      "تطوير أنظمة تساعد المشاريع على تنظيم أعمالها وإدارة عملياتها اليومية.",
  },
];

export default function PortfolioPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-surface">
      <section className="bg-navy px-6 py-24 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold text-emerald-400">
            أعمالنا
          </p>

          <h1 className="mb-6 text-4xl font-bold md:text-5xl">
            نصنع حلولاً رقمية بطموح كبير
          </h1>

          <p className="max-w-2xl text-lg leading-9 text-white/75">
            نستعرض هنا مجالات العمل والحلول الرقمية التي
            تقدمها NAMAA COMMERCE لمساعدة المشاريع على النمو.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-navy">
            مجالات أعمالنا
          </h2>

          <p className="text-gray-600">
            حلول متنوعة تناسب احتياجات المشاريع والشركات.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.number}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-48 items-center justify-center bg-navy">
                <span className="text-5xl font-bold text-emerald-400">
                  {project.number}
                </span>
              </div>

              <div className="p-7">
                <span className="text-sm font-semibold text-emerald-700">
                  {project.category}
                </span>

                <h3 className="mb-4 mt-3 text-xl font-bold text-navy">
                  {project.title}
                </h3>

                <p className="leading-8 text-gray-600">
                  {project.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-emerald-50 p-8 text-center">
          <h3 className="mb-3 text-2xl font-bold text-navy">
            مشروعك يمكن أن يكون القادم
          </h3>

          <p className="mb-6 leading-8 text-gray-600">
            شاركنا فكرتك ودعنا نساعدك في تحويلها إلى واقع رقمي.
          </p>

          <a
            href="/order"
            className="inline-flex rounded-xl bg-emerald-600 px-8 py-4 font-bold text-white transition hover:bg-emerald-700"
          >
            ابدأ مشروعك
          </a>
        </div>
      </section>
    </main>
  );
}
