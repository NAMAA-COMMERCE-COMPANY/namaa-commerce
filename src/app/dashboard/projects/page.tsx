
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

type CartItem = {
  product: Product;
  quantity: number;
};

type StoreData = {
  store: {
    name: string;
    clients:
      | {
          business_name: string | null;
          full_name: string;
          phone: string | null;
        }
      | {
          business_name: string | null;
          full_name: string;
          phone: string | null;
        }[]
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
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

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

  const phone = client?.phone || "";

  const whatsappPhone = phone.replace(/\D/g, "").replace(/^0/, "964");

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

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.product.price_iqd) * item.quantity,
    0
  );

  function addToCart(product: Product) {
    if (product.stock_quantity !== null && product.stock_quantity <= 0) {
      return;
    }

    setCart((previous) => {
      const existing = previous.find(
        (item) => item.product.id === product.id
      );

      if (existing) {
        if (
          product.stock_quantity !== null &&
          existing.quantity >= product.stock_quantity
        ) {
          return previous;
        }

        return previous.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { product, quantity: 1 }];
    });

    setSelectedProduct(null);
  }

  function changeQuantity(productId: string, change: number) {
    setCart((previous) =>
      previous
        .map((item) => {
          if (item.product.id !== productId) return item;

          const nextQuantity = item.quantity + change;

          if (nextQuantity <= 0) return null;

          if (
            change > 0 &&
            item.product.stock_quantity !== null &&
            nextQuantity > item.product.stock_quantity
          ) {
            return item;
          }

          return { ...item, quantity: nextQuantity };
        })
        .filter((item): item is CartItem => item !== null)
    );
  }

  function sendOrder() {
    if (!whatsappPhone || cart.length === 0) return;

    const lines = cart.map(
      (item, index) =>
        `${index + 1}- ${item.product.name} × ${item.quantity} = ${formatPrice(
          Number(item.product.price_iqd) * item.quantity
        )} د.ع`
    );

    const message = [
      `السلام عليكم، أريد طلب من متجر ${storeName}`,
      "",
      ...lines,
      "",
      `عدد القطع: ${totalItems}`,
      `المجموع: ${formatPrice(totalPrice)} د.ع`,
      "",
      "يرجى تأكيد الطلب وتفاصيل التوصيل.",
    ].join("\n");

    const url = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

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

          <a
            href="#cart"
            className="rounded-xl bg-emerald-950 px-4 py-3 text-sm font-bold text-white"
          >
            🛒 السلة ({totalItems})
          </a>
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
            اختر المنتجات التي تريد شراءها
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
                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="block w-full text-right"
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
                      <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-7 text-slate-500">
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
                </button>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    disabled={
                      product.stock_quantity !== null &&
                      product.stock_quantity <= 0
                    }
                    onClick={() => addToCart(product)}
                    className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {product.stock_quantity !== null &&
                    product.stock_quantity <= 0
                      ? "نفدت الكمية"
                      : "أضف إلى السلة"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="cart" className="mx-auto max-w-4xl px-5 pb-16">
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-2xl font-extrabold text-emerald-950">
            🛒 سلة المشتريات
          </h2>

          {cart.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-slate-500">
              السلة فارغة. أضف بعض المنتجات أولاً.
            </p>
          ) : (
            <>
              <div className="mt-6 space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex flex-wrap items-center justify-between gap-4 border-b pb-4"
                  >
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {item.product.name}
                      </h3>
                      <p className="mt-1 text-sm text-emerald-800">
                        {formatPrice(item.product.price_iqd)} د.ع
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          changeQuantity(item.product.id, -1)
                        }
                        className="h-9 w-9 rounded-lg bg-slate-100 font-bold"
                      >
                        −
                      </button>

                      <span className="min-w-5 text-center font-bold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          changeQuantity(item.product.id, 1)
                        }
                        disabled={
                          item.product.stock_quantity !== null &&
                          item.quantity >= item.product.stock_quantity
                        }
                        className="h-9 w-9 rounded-lg bg-slate-100 font-bold disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <p className="font-bold text-slate-800">
                      {formatPrice(
                        Number(item.product.price_iqd) * item.quantity
                      )}{" "}
                      د.ع
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between text-xl font-extrabold">
                <span>المجموع</span>
                <span className="text-emerald-800">
                  {formatPrice(totalPrice)} د.ع
                </span>
              </div>

              {whatsappPhone ? (
                <button
                  onClick={sendOrder}
                  className="mt-7 w-full rounded-xl bg-green-600 px-6 py-4 text-lg font-bold text-white hover:bg-green-700"
                >
                  إرسال الطلب عبر واتساب
                </button>
              ) : (
                <p className="mt-6 rounded-xl bg-amber-50 p-4 text-center text-sm text-amber-800">
                  لم يضف صاحب المتجر رقم واتساب بعد. يرجى التواصل معه مباشرة.
                </p>
              )}

              <p className="mt-3 text-center text-xs text-slate-400">
                سيتم إرسال تفاصيل المنتجات والمجموع إلى صاحب المتجر.
              </p>
            </>
          )}
        </div>
      </section>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="mb-4 rounded-lg bg-slate-100 px-4 py-2 font-bold"
            >
              إغلاق ✕
            </button>

            {selectedProduct.image_url ? (
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.name}
                className="h-72 w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                لا توجد صورة
              </div>
            )}

            <h2 className="mt-5 text-2xl font-extrabold text-slate-900">
              {selectedProduct.name}
            </h2>

            <p className="mt-3 whitespace-pre-wrap leading-8 text-slate-600">
              {selectedProduct.description || "لا توجد تفاصيل إضافية."}
            </p>

            <p className="mt-5 text-2xl font-extrabold text-emerald-800">
              {formatPrice(selectedProduct.price_iqd)} د.ع
            </p>

            <button
              onClick={() => addToCart(selectedProduct)}
              disabled={
                selectedProduct.stock_quantity !== null &&
                selectedProduct.stock_quantity <= 0
              }
              className="mt-6 w-full rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white disabled:bg-slate-300"
            >
              أضف إلى السلة
            </button>
          </div>
        </div>
      )}

      <footer className="bg-emerald-950 px-5 py-10 text-center text-sm text-emerald-100/70">
        © {new Date().getFullYear()} {storeName} — جميع الحقوق محفوظة
        <p className="mt-2 text-xs">
          تطوير NAMAA COMMERCE
        </p>
      </footer>
    </main>
  );
}
