
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingBag,
  Smartphone,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: ShoppingBag,
    title: "متاجر متكاملة",
    text: "تصميم وإطلاق متجر جاهز للبيع",
  },
  {
    icon: Smartphone,
    title: "متجاوب مع الهاتف",
    text: "تجربة ممتازة على كل الأجهزة",
  },
  {
    icon: ShieldCheck,
    title: "دعم وصيانة",
    text: "نرافقك بعد الإطلاق",
  },
];

const reasons = [
  {
    title: "تصميم احترافي",
    text: "متجر يعكس هوية نشاطك التجاري ويمنح عملاءك تجربة مريحة.",
  },
  {
    title: "سهولة الاستخدام",
    text: "إدارة واضحة للمنتجات والطلبات ومتابعة المبيعات.",
  },
  {
    title: "متابعة مستمرة",
    text: "نساعدك في متابعة متجرك بعد الإطلاق.",
  },
];

const steps = [
  {
    number: "01",
    title: "إرسال الطلب",
    text: "املأ نموذج الطلب بمعلوماتك ونوع نشاطك التجاري.",
  },
  {
    number: "02",
    title: "مراجعة الطلب",
    text: "نتواصل معك لفهم احتياجاتك والاتفاق على التفاصيل.",
  },
  {
    number: "03",
    title: "التصميم والتطوير",
    text: "نبدأ بتصميم متجرك وتجهيزه بالوظائف المطلوبة.",
  },
  {
    number: "04",
    title: "المراجعة والتجربة",
    text: "تراجع المتجر وتتأكد من جاهزيته قبل الإطلاق.",
  },
  {
    number: "05",
    title: "إطلاق المتجر",
    text: "نجهز متجرك ليصبح مستعداً لاستقبال العملاء والطلبات.",
  },
];

export default function Hero() {
  return (
    <>
      <section className="bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <span className="inline-block rounded-full bg-mint/30 px-3 py-1 text-xs font-semibold text-emerald">
            ننمي تجارتك رقمياً
          </span>

          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-snug text-navy md:text-5xl">
            نبني متجرك الإلكتروني في العراق باحترافية
          </h1>

          <p className="mt-4 max-w-xl text-navy/70">
            شركة نماء كومرس تصمم وتنشئ متاجر إلكترونية حديثة للمحلات والمطاعم
            والصيدليات والملابس والعطور وغيرها.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/order"
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-6 py-3 font-semibold text-white"
            >
              ابدأ مشروعك <ArrowLeft size={18} />
            </Link>

            <Link
              href="/pricing"
              className="rounded-lg border border-navy/20 bg-white px-6 py-3 font-semibold text-navy"
            >
              شاهد الباقات
            </Link>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <Icon className="text-emerald" />
                <h3 className="mt-3 font-bold text-navy">{title}</h3>
                <p className="mt-1 text-sm text-navy/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold text-emerald">
              لماذا تختارنا؟
            </span>
            <h2 className="mt-3 text-2xl font-bold text-navy md:text-3xl">
              لماذا نماء كومرس؟
            </h2>
            <p className="mt-3 text-navy/70">
              نعمل على توفير حلول تساعد نشاطك التجاري على الانتقال إلى
              عالم التجارة الإلكترونية.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {reasons.map((reason) => (
              <div
                key={reason.title}
                className="rounded-2xl border border-slate-100 bg-surface p-6"
              >
                <h3 className="font-bold text-navy">{reason.title}</h3>
                <p className="mt-3 text-sm leading-7 text-navy/70">
                  {reason.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold text-emerald">
              رحلة إنشاء متجرك
            </span>
            <h2 className="mt-3 text-2xl font-bold text-navy md:text-3xl">
              خطوات إنشاء متجرك
            </h2>
            <p className="mt-3 text-navy/70">
              خمس خطوات واضحة تفصلك عن امتلاك متجرك الإلكتروني.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <span className="text-2xl font-bold text-emerald">
                  {step.number}
                </span>
                <h3 className="mt-4 font-bold text-navy">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-navy/70">
                  {step.text}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/order"
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-6 py-3 font-semibold text-white"
            >
              اطلب متجرك الآن <ArrowLeft size={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
