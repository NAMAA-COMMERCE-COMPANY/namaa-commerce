
"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Package = {
  id: string;
  name: string;
  price_iqd: number;
  billing_type: string;
};

export default function OrderPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    business_name: "",
    business_type: "",
    city: "",
    package_id: "",
    message: "",
  });

  useEffect(() => {
    async function loadPackages() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("packages")
          .select("id, name, price_iqd, billing_type")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        if (!error && data) {
          setPackages(data as Package[]);
        }
      } catch {
        console.error("Failed to load packages");
      } finally {
        setLoadingPackages(false);
      }
    }

    loadPackages();
  }, []);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);
    setErrorMessage("");
    setSuccess(false);

    try {
      const supabase = createClient();

      const { error } = await supabase.from("store_requests").insert({
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        business_name: form.business_name.trim(),
        business_type: form.business_type || null,
        city: form.city.trim() || null,
        package_id: form.package_id || null,
        message: form.message.trim() || null,
      });

      if (error) {
        setErrorMessage("تعذر إرسال الطلب. يرجى المحاولة مرة أخرى.");
        return;
      }

      setSuccess(true);

      setForm({
        full_name: "",
        phone: "",
        email: "",
        business_name: "",
        business_type: "",
        city: "",
        package_id: "",
        message: "",
      });
    } catch {
      setErrorMessage("حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            اطلب متجرك الإلكتروني
          </h1>
          <p className="mt-3 text-slate-600">
            املأ البيانات التالية وسيتواصل معك فريق نماء كومرس.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              الاسم الكامل *
            </label>
            <input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
              placeholder="أدخل اسمك الكامل"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              رقم الهاتف *
            </label>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
              placeholder="07xxxxxxxxx"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              البريد الإلكتروني
            </label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
              placeholder="example@email.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              اسم النشاط التجاري *
            </label>
            <input
              name="business_name"
              value={form.business_name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
              placeholder="اسم شركتك أو متجرك"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              نوع النشاط
            </label>
            <select
              name="business_type"
              value={form.business_type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-600"
            >
              <option value="">اختر نوع النشاط</option>
              <option value="clothing">ملابس وأزياء</option>
              <option value="electronics">إلكترونيات</option>
              <option value="food">أغذية ومطاعم</option>
              <option value="beauty">تجميل وعناية</option>
              <option value="services">خدمات</option>
              <option value="other">أخرى</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              المحافظة أو المدينة
            </label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
              placeholder="مثلاً: كركوك"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              الباقة المطلوبة
            </label>
            <select
              name="package_id"
              value={form.package_id}
              onChange={handleChange}
              disabled={loadingPackages}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-600"
            >
              <option value="">
                {loadingPackages
                  ? "جاري تحميل الباقات..."
                  : "اختر الباقة (اختياري)"}
              </option>

              {packages.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} -{" "}
                  {Number(item.price_iqd).toLocaleString("en-US")} د.ع
                </option>
              ))}
            </select>

            {!loadingPackages && packages.length === 0 && (
              <p className="mt-2 text-xs text-slate-500">
                لا توجد باقات متاحة حالياً، يمكنك إرسال الطلب دون اختيار باقة.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              تفاصيل إضافية
            </label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
              placeholder="أخبرنا عن متجرك أو احتياجاتك..."
            />
          </div>

          {errorMessage && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          {success && (
            <div className="rounded-lg bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
              تم استلام طلبك بنجاح. سنتواصل معك قريباً.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "جاري إرسال الطلب..." : "إرسال الطلب"}
          </button>
        </form>
      </div>
    </main>
  );
}
