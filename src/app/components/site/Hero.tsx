import Link from "next/link";
import { ArrowLeft, ShoppingBag, Smartphone, ShieldCheck } from "lucide-react";

const features = [
  { icon: ShoppingBag, title: "متاجر متكاملة", text: "تصميم وإطلاق متجر جاهز للبيع" },
  { icon: Smartphone, title: "متجاوب مع الهاتف", text: "تجربة ممتازة على كل الأجهزة" },
  { icon: ShieldCheck, title: "دعم وصيانة", text: "نرافقك بعد الإطلاق" },
];

export default function Hero() {
  return (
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
            <div key={title} className="rounded-2xl bg-white p-6 shadow-sm">
              <Icon className="text-emerald" />
              <h3 className="mt-3 font-bold text-navy">{title}</h3>
              <p className="mt-1 text-sm text-navy/70">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
