
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Package = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_iqd: number;
  billing_type: string;
  features: string[];
  is_active: boolean;
    sort_order: number;
  image_url: string | null;
};

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  price_iqd: "",
  billing_type: "one_time",
  features: "",
  is_active: true,
  sort_order: "0",
};

export default function PackagesPage() {
  const supabase = useMemo(() => createClient(), []);

  const [packages, setPackages] = useState<Package[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
const [currentImageUrl, setCurrentImageUrl] = useState("");

  async function loadPackages() {
    setLoading(true);

    const { data, error } = await supabase
      .from("packages")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      setErrorMessage("تعذر تحميل الباقات.");
    } else {
      setPackages((data || []) as Package[]);
      setErrorMessage("");
    }

    setLoading(false);
  }

  useEffect(() => {
    loadPackages();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value, type } = e.target;

    setForm((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setImageFile(null);
setCurrentImageUrl("");
    setEditingId(null);
  }

  function editPackage(pkg: Package) {
    setEditingId(pkg.id);

    setImageFile(null);
    setCurrentImageUrl(pkg.image_url || "");
    
    setForm({
      name: pkg.name,
      slug: pkg.slug,
      description: pkg.description || "",
      price_iqd: String(pkg.price_iqd),
      billing_type: pkg.billing_type,
      features: Array.isArray(pkg.features)
        ? pkg.features.join("\n")
        : "",
      is_active: pkg.is_active,
      sort_order: String(pkg.sort_order),
    });

    setMessage("");
    setErrorMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const name = form.name.trim();
    const slug = form.slug
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

    const price = Number(form.price_iqd);
    const sortOrder = Number(form.sort_order);

    if (name.length < 2 || name.length > 100) {
      setErrorMessage("اسم الباقة يجب أن يكون بين حرفين و100 حرف.");
      setSaving(false);
      return;
    }

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      setErrorMessage(
        "الرابط المختصر يجب أن يحتوي على أحرف إنجليزية صغيرة وأرقام وشرطة (-) فقط، ولا يبدأ أو ينتهي بشرطة."
      );
      setSaving(false);
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setErrorMessage("يرجى إدخال سعر صحيح لا يقل عن صفر.");
      setSaving(false);
      return;
    }

    if (!Number.isInteger(sortOrder)) {
      setErrorMessage("ترتيب الباقة يجب أن يكون رقماً صحيحاً.");
      setSaving(false);
      return;
    }

        let imageUrl = currentImageUrl;

    if (imageFile) {
      if (imageFile.size > 5 * 1024 * 1024) {
        setErrorMessage("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
        setSaving(false);
        return;
      }

      if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(imageFile.type)) {
        setErrorMessage("نوع الصورة غير مدعوم.");
        setSaving(false);
        return;
      }

      const fileExt = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${slug}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("package-images")
        .upload(filePath, imageFile, {
          contentType: imageFile.type,
          cacheControl: "3600",
        });

      if (uploadError) {
        setErrorMessage("تعذر رفع الصورة. حاول مرة أخرى.");
        setSaving(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("package-images")
        .getPublicUrl(filePath);

      imageUrl = publicUrlData.publicUrl;
    }
    
    const payload = {
      name,
      slug,
      description: form.description.trim() || null,
      price_iqd: price,
      billing_type: form.billing_type,
      features: form.features
        .split("\n")
        .map((feature) => feature.trim())
        .filter(Boolean),
      is_active: form.is_active,
      sort_order: sortOrder,
      image_url: imageUrl || null,
    };

    const result = editingId
      ? await supabase
          .from("packages")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("packages")
          .insert(payload);

    if (result.error) {
      setErrorMessage(
        result.error.code === "23505"
          ? "هذا الرابط المختصر مستخدم بالفعل."
          : "تعذر حفظ الباقة. تحقق من البيانات وحاول مجدداً."
      );
      setSaving(false);
      return;
    }

    setMessage(
      editingId
        ? "تم تعديل الباقة بنجاح."
        : "تمت إضافة الباقة بنجاح."
    );

    resetForm();
    await loadPackages();
    setSaving(false);
  }

  async function deletePackage(id: string) {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه الباقة؟"
    );

    if (!confirmed) return;

    setMessage("");
    setErrorMessage("");

    const { error } = await supabase
      .from("packages")
      .delete()
      .eq("id", id);

    if (error) {
      setErrorMessage(
        "تعذر حذف الباقة. قد تكون مرتبطة بطلبات موجودة."
      );
      return;
    }

    setMessage("تم حذف الباقة بنجاح.");
    await loadPackages();
  }

  async function toggleActive(pkg: Package) {
    setMessage("");
    setErrorMessage("");

    const { error } = await supabase
      .from("packages")
      .update({ is_active: !pkg.is_active })
      .eq("id", pkg.id);

    if (error) {
      setErrorMessage("تعذر تغيير حالة الباقة.");
      return;
    }

    setPackages((current) =>
      current.map((item) =>
        item.id === pkg.id
          ? { ...item, is_active: !item.is_active }
          : item
      )
    );

    setMessage("تم تحديث حالة الباقة.");
  }

  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const billingLabels: Record<string, string> = {
    one_time: "دفعة واحدة",
    monthly: "شهري",
    yearly: "سنوي",
  };

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">
        إدارة الباقات
      </h1>

      <p className="mt-1 text-sm text-navy/60">
        إضافة وتعديل وحذف باقات نماء كومرس
      </p>

      {message && (
        <p className="mt-4 rounded-xl bg-green-100 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      {errorMessage && (
        <p className="mt-4 rounded-xl bg-red-100 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 max-w-3xl space-y-4 rounded-2xl bg-white p-5 shadow-sm"
      >
        <h2 className="text-lg font-bold text-navy">
          {editingId ? "تعديل الباقة" : "إضافة باقة جديدة"}
        </h2>

        <div>
          <label className="mb-2 block text-sm font-medium">
            اسم الباقة
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            minLength={2}
            maxLength={100}
            placeholder="مثال: الباقة الاحترافية"
            className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
          />
          <p className="mt-1 text-xs text-navy/50">
            يجب أن يكون الاسم بين حرفين و100 حرف.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            الرابط المختصر (Slug)
          </label>
          <input
            name="slug"
            value={form.slug}
            onChange={handleChange}
            required
            maxLength={150}
            placeholder="professional"
            dir="ltr"
            className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
          />
          <p className="mt-1 text-xs text-navy/50">
            استخدم أحرفاً إنجليزية صغيرة وأرقاماً وشرطة (-) فقط.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            وصف الباقة
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            maxLength={1000}
            placeholder="اكتب وصفاً مختصراً للباقة"
            className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
          />
        </div>

                <div>
          <label className="mb-2 block text-sm font-medium">
            صورة الباقة
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) =>
              setImageFile(e.target.files?.[0] || null)
            }
            className="w-full rounded-xl border p-3"
          />

          <p className="mt-1 text-xs text-navy/50">
            اختر صورة من هاتفك، بحد أقصى 5 ميجابايت.
          </p>

          {(imageFile || currentImageUrl) && (
            <img
              src={
                imageFile
                  ? URL.createObjectURL(imageFile)
                  : currentImageUrl
              }
              alt="صورة الباقة"
              className="mt-3 h-40 w-full rounded-xl object-cover"
            />
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              السعر بالدينار العراقي
            </label>
            <input
              name="price_iqd"
              type="number"
              min="0"
              step="1"
              value={form.price_iqd}
              onChange={handleChange}
              required
              className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              نوع الدفع
            </label>
            <select
              name="billing_type"
              value={form.billing_type}
              onChange={handleChange}
              className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
            >
              <option value="one_time">دفعة واحدة</option>
              <option value="monthly">شهري</option>
              <option value="yearly">سنوي</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            مميزات الباقة
          </label>
          <textarea
            name="features"
            value={form.features}
            onChange={handleChange}
            rows={5}
            placeholder={"متجر إلكتروني\nتصميم احترافي\nدعم فني"}
            className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
          />
          <p className="mt-1 text-xs text-navy/50">
            اكتب كل ميزة في سطر مستقل.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            ترتيب العرض
          </label>
          <input
            name="sort_order"
            type="number"
            step="1"
            value={form.sort_order}
            onChange={handleChange}
            className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
          />
        </div>

        <label className="flex items-center gap-3 text-sm">
          <input
            name="is_active"
            type="checkbox"
            checked={form.is_active}
            onChange={handleChange}
            className="h-4 w-4"
          />
          الباقة نشطة ومتاحة للزوار
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-navy px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            {saving
              ? "جارٍ الحفظ..."
              : editingId
                ? "حفظ التعديلات"
                : "إضافة الباقة"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border px-6 py-3 font-semibold"
            >
              إلغاء التعديل
            </button>
          )}
        </div>
      </form>

      <h2 className="mt-8 text-xl font-bold text-navy">
        الباقات المسجلة
      </h2>

      {loading ? (
        <p className="mt-4 text-navy/60">جاري تحميل الباقات...</p>
      ) : packages.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white p-6 text-center text-navy/50">
          لا توجد باقات حالياً. أضف أول باقة من النموذج أعلاه.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-2xl bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold text-navy">
                  {pkg.name}
                </h3>

                <span
                  className={`rounded-full px-3 py-1 text-xs ${
                    pkg.is_active
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {pkg.is_active ? "نشطة" : "غير نشطة"}
                </span>
              </div>

              <p className="mt-2 text-sm text-navy/60">
                {pkg.description || "لا يوجد وصف"}
              </p>

              <p className="mt-4 text-2xl font-bold text-navy">
                {numberFormat.format(Number(pkg.price_iqd))} د.ع
              </p>

              <p className="mt-1 text-sm text-navy/60">
                {billingLabels[pkg.billing_type] || pkg.billing_type}
              </p>

              <div className="mt-4 border-t pt-4">
                <h4 className="mb-2 text-sm font-semibold">
                  مميزات الباقة
                </h4>

                {Array.isArray(pkg.features) && pkg.features.length > 0 ? (
                  <ul className="space-y-2 text-sm text-navy/70">
                    {pkg.features.map((feature, index) => (
                      <li key={index}>• {feature}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-navy/50">
                    لا توجد مميزات مسجلة.
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                <button
                  type="button"
                  onClick={() => editPackage(pkg)}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white"
                >
                  تعديل
                </button>

                <button
                  type="button"
                  onClick={() => toggleActive(pkg)}
                  className="rounded-lg bg-amber-500 px-3 py-2 text-sm text-white"
                >
                  {pkg.is_active ? "إيقاف" : "تفعيل"}
                </button>

                <button
                  type="button"
                  onClick={() => deletePackage(pkg.id)}
                  className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
