
"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ContactPage() {
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);
    setSuccess(false);
    setErrorMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase.from("store_requests").insert({
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        business_name: "استفسار عام",
        business_type: "other",
        message: form.message.trim(),
      });

      if (error) {
        setErrorMessage("تعذر إرسال رسالتك. يرجى المحاولة مرة أخرى.");
        return;
      }

      setSuccess(true);
      setForm({
        full_name: "",
        phone: "",
        email: "",
        message: "",
      });
    } catch {
      setErrorMessage("حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-surface">
      <section className="bg-navy px-6 py-24 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold text-emerald-400">
            تواصل معنا
          </p>

          <h1 className="mb-6 text-4xl font-bold md:text-5xl">
            نحن هنا لمساعدتك
          </h1>

          <p className="max-w-2xl text-lg leading-9 text-white/75">
            لديك فكرة أو مشروع تريد تطويره؟
            أرسل لنا رسالتك وسنعمل على التواصل معك.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2">
        <div>
          <h2 className="mb-6 text-3xl font-bold text-navy">
            لنتحدث عن مشروعك
          </h2>

          <p className="mb-8 leading-9 text-gray-600">
            سواء كنت تريد إنشاء متجر إلكتروني أو تصميم موقع
            أو تحتاج إلى حل رقمي لأعمالك، يسعدنا استقبال
            استفسارك ومساعدتك في اختيار الحل المناسب.
          </p>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="mb-3 text-xl font-bold text-navy">
              نماء كومرس
            </h3>

            <p className="leading-8 text-gray-600">
              شريكك في بناء وتطوير حضورك الرقمي.
              نعمل على تحويل أفكارك إلى حلول رقمية
              تساعد أعمالك على النمو.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-2xl font-bold text-navy">
            أرسل لنا رسالة
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                الاسم الكامل *
              </label>

              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                placeholder="أدخل اسمك الكامل"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                رقم الهاتف *
              </label>

              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                placeholder="07xxxxxxxxx"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                البريد الإلكتروني
              </label>

              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                placeholder="example@email.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                رسالتك *
              </label>

              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                rows={5}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                placeholder="اكتب استفسارك أو تفاصيل مشروعك..."
              />
            </div>

            {errorMessage && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            {success && (
              <div className="rounded-lg bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                تم إرسال رسالتك بنجاح. سنتواصل معك قريباً.
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "جاري الإرسال..." : "إرسال الرسالة"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
