"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  sort_order: number;
};

type Product = {
  id: string;
  name: string;
  description: string | null;
  price_iqd: number;
  image_url: string | null;
  stock_quantity: number | null;
  is_active: boolean;
  category_id: string | null;
};

export default function StoreManager({ token }: { token: string }) {
  const supabase = useMemo(() => createClient(), []);

  const [store, setStore] = useState<{
    name: string;
    store_url: string | null;
    clients?: {
      business_name?: string | null;
      full_name?: string;
    } | null;
  } | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [editingId, setEditingId] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price_iqd: "",
    stock_quantity: "",
    category_id: "",
    image_url: "",
    is_active: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const call = useCallback(
    async (action: string, extra: Record<string, unknown> = {}) => {
      const { data, error } = await supabase.functions.invoke(
        "store-manager",
        {
          body: { action, token, ...extra },
        }
      );

      if (error || data?.error) {
        throw new Error(
          data?.error || "تعذر الاتصال بخدمة إدارة المتجر."
        );
      }

      return data;
    },
    [supabase, token]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [s, c, p] = await Promise.all([
        call("get_store"),
        call("list_categories"),
        call("list_products"),
      ]);

      setStore(s.store);
      setCategories(c.categories || []);
      setProducts(p.products || []);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "الرابط غير صالح أو تم إيقافه."
      );
    }

    setLoading(false);
  }, [call]);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setEditingId("");

    setForm({
      name: "",
      description: "",
      price_iqd: "",
      stock_quantity: "",
      category_id: "",
      image_url: "",
      is_active: true,
    });
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await call("save_category", { name: categoryName });
      setCategoryName("");
      await load();
      setMessage("تم حفظ القسم.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "تعذر حفظ القسم."
      );
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await call("save_product", {
        ...form,
        id: editingId || undefined,
        price_iqd: Number(form.price_iqd),
        stock_quantity:
          form.stock_quantity === ""
            ? null
            : Number(form.stock_quantity),
      });

      resetForm();
      await load();
      setMessage("تم حفظ المنتج بنجاح.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "تعذر حفظ المنتج."
      );
    }

    setSaving(false);
  }

  async function uploadImage(file?: File) {
    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type
      ) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError(
        "اختر صورة JPG أو PNG أو WEBP أو GIF لا تتجاوز 5 ميجابايت."
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const result = await call("upload_image", {
        data_url: dataUrl,
      });

      setForm((current) => ({
        ...current,
        image_url: result.image_url,
      }));

      setMessage("تم رفع الصورة.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "تعذر رفع الصورة."
      );
    }

    setSaving(false);
  }

  function editProduct(product: Product) {
    setEditingId(product.id);

    setForm({
      name: product.name,
      description: product.description || "",
      price_iqd: String(product.price_iqd),
      stock_quantity:
        product.stock_quantity == null
          ? ""
          : String(product.stock_quantity),
      category_id: product.category_id || "",
      image_url: product.image_url || "",
      is_active: product.is_active,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function deleteProduct(id: string) {
    if (!window.confirm("هل تريد حذف هذا المنتج؟")) return;

    try {
      await call("delete_product", { id });
      await load();
      setMessage("تم حذف المنتج.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "تعذر حذف المنتج."
      );
    }
  }

  async function deleteCategory(id: string) {
    if (!window.confirm("حذف هذا القسم؟")) return;

    try {
      await call("delete_category", { id });
      await load();
      setMessage("تم حذف القسم.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "تعذر حذف القسم."
      );
    }
  }

  if (loading) {
    return (
      <main dir="rtl" className="mx-auto max-w-6xl p-6">
        جارٍ تحميل لوحة المتجر...
      </main>
    );
  }

  if (!store) {
    return (
      <main
        dir="rtl"
        className="mx-auto max-w-xl p-8 text-center"
      >
        <h1 className="text-2xl font-bold">
          رابط الإدارة غير صالح
        </h1>

        <p className="mt-3 text-gray-500">
          {error || "قد يكون الرابط منتهياً أو تم إيقافه."}
        </p>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-slate-50 p-4 md:p-8"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl bg-navy p-6 text-white md:p-8">
          <p className="text-sm text-emerald-300">
            لوحة إدارة المتجر
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            {store.clients?.business_name ||
              store.clients?.full_name ||
              store.name}
          </h1>

          <p className="mt-2 text-sm text-white/70">
            أدر المنتجات والأقسام والصور من مكان واحد.
          </p>
        </header>

        {message && (
          <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            إدارة الأقسام
          </h2>

          <form
            onSubmit={saveCategory}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              maxLength={80}
              required
              placeholder="اسم القسم الجديد"
              className="min-w-0 flex-1 rounded-xl border p-3"
            />

            <button className="rounded-xl bg-navy px-6 py-3 font-semibold text-white">
              إضافة قسم
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((category) => (
              <span
                key={category.id}
                className="rounded-full bg-slate-100 px-4 py-2 text-sm"
              >
                {category.name}

                <button
                  type="button"
                  onClick={() => deleteCategory(category.id)}
                  className="mr-2 text-red-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            {editingId ? "تعديل المنتج" : "إضافة منتج جديد"}
          </h2>

          <form
            onSubmit={saveProduct}
            className="grid gap-4 md:grid-cols-2"
          >
            <label className="text-sm">
              اسم المنتج

              <input
                required
                maxLength={160}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className="mt-2 w-full rounded-xl border p-3"
              />
            </label>

            <label className="text-sm">
              السعر بالدينار العراقي

              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.price_iqd}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price_iqd: e.target.value,
                  })
                }
                className="mt-2 w-full rounded-xl border p-3"
              />
            </label>

            <label className="text-sm">
              القسم

              <select
                value={form.category_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category_id: e.target.value,
                  })
                }
                className="mt-2 w-full rounded-xl border bg-white p-3"
              >
                <option value="">بدون قسم</option>

                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm">
              الكمية المتوفرة (اختياري)

              <input
                type="number"
                min="0"
                step="1"
                value={form.stock_quantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    stock_quantity: e.target.value,
                  })
                }
                className="mt-2 w-full rounded-xl border p-3"
              />
            </label>

            <label className="text-sm md:col-span-2">
              وصف المنتج

              <textarea
                rows={3}
                maxLength={3000}
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                className="mt-2 w-full rounded-xl border p-3"
              />
            </label>

            <label className="text-sm md:col-span-2">
              صورة المنتج

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) =>
                  uploadImage(e.target.files?.[0])
                }
                className="mt-2 block w-full rounded-xl border p-3"
              />

              <span className="mt-1 block text-xs text-gray-500">
                JPG / PNG / WEBP / GIF — حتى 5 ميجابايت
              </span>
            </label>

            {form.image_url && (
              <img
                src={form.image_url}
                alt="معاينة المنتج"
                className="h-40 w-40 rounded-xl object-cover"
              />
            )}

            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_active: e.target.checked,
                  })
                }
              />

              المنتج متاح للبيع
            </label>

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button
                disabled={saving}
                className="rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving
                  ? "جارٍ الحفظ..."
                  : editingId
                    ? "حفظ التعديلات"
                    : "إضافة المنتج"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border px-6 py-3"
                >
                  إلغاء
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">
            منتجات المتجر ({products.length})
          </h2>

          {products.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-gray-500">
              لا توجد منتجات بعد. أضف أول منتج من النموذج أعلاه.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <article
                  key={p.id}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="h-44 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-44 items-center justify-center bg-slate-100 text-slate-400">
                      لا توجد صورة
                    </div>
                  )}

                  <div className="space-y-2 p-4">
                    <h3 className="font-bold">{p.name}</h3>

                    <p className="font-semibold text-emerald-700">
                      {Number(p.price_iqd).toLocaleString("ar-IQ")} د.ع
                    </p>

                    <p className="text-xs text-gray-500">
                      {p.is_active ? "متاح للبيع" : "مخفي"}
                      {p.stock_quantity != null
                        ? ` · الكمية: ${p.stock_quantity}`
                        : ""}
                    </p>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => editProduct(p)}
                        className="rounded-lg bg-blue-50 px-4 py-2 text-sm text-blue-700"
                      >
                        تعديل
                      </button>

                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="text-center text-xs text-gray-400">
          إدارة آمنة لمتجر العميل عبر NAMAA COMMERCE
        </footer>
      </div>
    </main>
  );
}
