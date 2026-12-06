
"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Package = {
  id: string;
  name: string;
  price_iqd: number;
  billing_type: string;
};

type OrderForm = {
  full_name: string;
  phone: string;
  email: string;
  business_name: string;
  business_type: string;
  city: string;
  package_id: string;
  message: string;
};

const initialForm: OrderForm = {
  full_name: "",
  phone: "",
  email: "",
  business_name: "",
  business_type: "",
  city: "",
  package_id: "",
  message: "",
};

export default function OrderPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [packageError, setPackageError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [form, setForm] = useState<OrderForm>(initialForm);

  useEffect(() => {
    const selectedPackage = new URLSearchParams(
      window.location.search
    ).get("package");

    if (selectedPackage) {
      setForm((current) => ({
        ...current,
        package_id: selectedPackage,
      }));
    }

    async function loadPackages() {
      setLoadingPackages(true);
      setPackageError("");

      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("packages")
          .select("id, name, price_iqd, billing_type")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        if (error) {
          setPackageError(
            "تعذر تحميل الباقات حالياً. يمكنك إعادة تحميل الصفحة."
          );
          return;
        }

        const activePackages = (data || []) as Package[];
        setPackages(activePackages);

        if (
          selectedPackage &&
          !activePackages.some((item) => item.id === selectedPackage)
        ) {
          setForm((current) => ({
            ...current,
            package_id: "",
          }));
          setErrorMessage(
            "الباقة التي اخترتها غير متاحة حالياً. يرجى اختيار باقة أخرى."
          );
        }
      } catch {
        setPackageError(
          "حدث خطأ أثناء الاتصال بالباقات. يرجى إعادة تحميل الصفحة."
        );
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
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setErrorMessage("");
    setSuccess(false);
  }

  function validateForm() {
    const fullName = form.full_name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const businessName = form.business_name.trim();
    const city = form.city.trim();
    const message = form.message.trim();

    if (fullName.length < 2 || fullName.length > 100) {
      return "الاسم الكامل يجب أن يكون بين حرفين و100 حرف.";
    }

    if (!/^[0-9+() -]{7,20}$/.test(phone)) {
      return "يرجى إدخال رقم هاتف صحيح.";
    }

    if (
      email &&
      (email.length > 254 ||
        !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    ) {
      return "يرجى إدخال بريد إلكتروني صحيح.";
    }

    if (businessName.length < 2 || businessName.length > 150) {
      return "اسم النشاط التجاري يجب أن يكون بين حرفين و150 حرفاً.";
    }

    if (form.business_type.length > 100) {
      return "نوع النشاط طويل جداً.";
    }

    if (city.length > 100) {
      return "اسم المدينة يجب ألا يتجاوز 100 حرف.";
    }

    if (message.length > 2000) {
      return "التفاصيل الإضافية يجب ألا تتجاوز 2000 حرف.";
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setSuccess(false);

    const validationError = validateForm();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    if (loadingPackages) {
      setErrorMessage("يرجى الانتظار حتى ينتهي تحميل الباقات.");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = createClient();

      // إعادة التحقق من أن الباقة ما زالت فعالة
      if (form.package_id) {
        const { data: selectedPackage, error: packageCheckError } =
          await supabase
            .from("packages")
            .select("id")
            .eq("id", form.package_id)
            .eq("is_active", true)
            .maybeSingle();

        if (packageCheckError || !selectedPackage) {
          setErrorMessage(
            "الباقة المختارة لم تعد متاحة. يرجى اختيار باقة أخرى."
          );
          return;
        }
      }

      const { error } = await supabase
        .from("store_requests")
        .insert({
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
        setErrorMessage(
          "تعذر إرسال الطلب. يرجى المحاولة مرة أخرى."
        );
        return;
      }

      setSuccess(true);
      setForm(initialForm);

      window.history.replaceState(
        {},
        "",
        window.location.pathname
      );
    } catch {
      setErrorMessage(
        "حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى."
      );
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
              minLength={2}
              maxLength={100}
              autoComplete="name"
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
              minLength={7}
              maxLength={20}
              autoComplete="tel"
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
              maxLength={254}
              autoComplete="email"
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
              minLength={2}
              maxLength={150}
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
              maxLength={100}
              autoComplete="address-level2"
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
              disabled={loadingPackages || !!packageError}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-600 disabled:opacity-60"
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

            {packageError && (
              <div className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                {packageError}
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mr-2 font-bold underline"
                >
                  إعادة المحاولة
                </button>
              </div>
            )}

            {!loadingPackages &&
              !packageError &&
              packages.length === 0 && (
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
              maxLength={2000}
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
            disabled={submitting || loadingPackages || !!packageError}
            className="w-full rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "جاري إرسال الطلب..." : "إرسال الطلب"}
          </button>
        </form>
      </div>
    </main>
  );
}
