
"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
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
  category_id: string | null;
};

type StoreData = {
  store: {
    name: string;
    clients:
      | { business_name: string | null; full_name: string }
      | { business_name: string | null; full_name: string }[]
      | null;
  };
  categories: Category[];
  products: Product[];
};

export default function PublicStorePage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params.projectId;
  const supabase = useMemo(() => createClient(), []);

  const [store, setStore] = useState<StoreData | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStore() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase.functions.invoke(
        "public-storefront",
        { body: { project_id: projectId } }
      );

      if (error || data?.error) {
        setError(data?.error || "تعذر تحميل المتجر.");
        setStore(null);
      } else {
        setStore(data as StoreData);
      }

      setLoading(false);
    }

    if (projectId) loadStore();
  }, [projectId, supabase]);

  const client = store
    ? Array.isArray(store.store.clients)
      ? store.store.clients[0]
      : store.store.clients
    : null;

  const storeName =
    client?.business_name ||
    client?.full_name ||
    store?.store.name ||
    "متجر إلكتروني";

  const filteredProducts = (store?.products || []).filter((product) => {
    const matchesCategory =
      activeCategory === "all" ||
      product.category_id === activeCategory;

    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("ar-IQ").format(Number(price));

  if (loading) {
    return (
      <main dir="rtl" className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-lg text-slate-500">جارٍ تحميل المتجر...</p>
      </main>
    );
  }

  if (!store) {
    return (
      <main dir="rtl" className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            تعذر فتح المتجر
          </h1>
          <p className="mt-3 text-slate-500">
            {error || "المتجر غير موجود."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8faf9] text-slate-800">
      <div className="bg-emerald-950 px-4 py-3 text-center text-sm text-white">
        أهلاً بك في متجر {storeName}
      </div>

      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6">
          <h1 className="text-2xl font-extrabold text-emerald-950">
            {storeName}
            <span className="text-emerald-500">.</span>
          </h1>
          <span className="text-sm text-slate-500">
            متجر إلكتروني
          </span>
        </div>
      </header>

      <section className="bg-emerald-950 px-6 py-16 text-center text-white md:py-24">
        <p className="mb-4 font-semibold text-emerald-300">
          مرحباً بك
        </p>
        <h2 className="text-3xl font-extrabold md:text-5xl">
          اكتشف منتجاتنا
        </h2>
        <p className="mx-auto mt-5 max-w-xl leading-8 text-emerald-100/80">
          تصفح منتجاتنا واختر ما يناسبك من مجموعتنا المتنوعة.
        </p>
        <a
          href="#products"
          className="mt-8 inline-block rounded-xl bg-emerald-400 px-8 py-4 font-bold text-emerald-950"
        >
          تصفح المنتجات
        </a>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold text-emerald-950">
            منتجات المتجر
          </h2>
          <p className="mt-3 text-slate-500">
            جميع المنتجات المتاحة للبيع
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory("all")}
              className={`rounded-full px-5 py-2 text-sm font-semibold ${
                activeCategory === "all"
                  ? "bg-emerald-950 text-white"
                  : "border bg-white text-slate-600"
              }`}
            >
              الكل
            </button>

            {store.categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`rounded-full px-5 py-2 text-sm font-semibold ${
                  activeCategory === category.id
                    ? "bg-emerald-950 text-white"
                    : "border bg-white text-slate-600"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full rounded-xl border bg-white px-5 py-3 outline-none focus:border-emerald-600 md:max-w-xs"
          />
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center text-slate-500">
            لا توجد منتجات متاحة في هذا القسم حالياً.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-64 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center bg-slate-100 text-slate-400">
                    لا توجد صورة
                  </div>
                )}

                <div className="p-5">
                  <h3 className="text-xl font-bold text-slate-900">
                    {product.name}
                  </h3>

                  {product.description && (
                    <p className="mt-2 min-h-12 text-sm leading-7 text-slate-500">
                      {product.description}
                    </p>
                  )}

                  <p className="mt-5 text-xl font-extrabold text-emerald-800">
                    {formatPrice(product.price_iqd)}
                    <span className="mr-1 text-sm font-medium text-slate-500">
                      د.ع
                    </span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="bg-emerald-950 px-5 py-10 text-center text-sm text-emerald-100/70">
        © {new Date().getFullYear()} {storeName} — جميع الحقوق محفوظة
        <p className="mt-2 text-xs">
          تطوير NAMAA COMMERCE
        </p>
      </footer>
    </main>
  );
}
