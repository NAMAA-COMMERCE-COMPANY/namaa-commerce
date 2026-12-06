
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

type CartItem = {
  product: Product;
  quantity: number;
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
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");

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
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.product.price_iqd) * item.quantity,
    0
  );

  function addToCart(product: Product) {
    if (product.stock_quantity !== null && product.stock_quantity <= 0) {
      alert("هذا المنتج غير متوفر حالياً.");
      return;
    }

    setCart((current) => {
      const existing = current.find(
        (item) => item.product.id === product.id
      );

      if (existing) {
        const nextQuantity = existing.quantity + 1;

        if (
          product.stock_quantity !== null &&
          nextQuantity > product.stock_quantity
        ) {
          alert("الكمية المطلوبة أكبر من المخزون المتاح.");
          return current;
        }

        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: nextQuantity }
            : item
        );
      }

      return [...current, { product, quantity: 1 }];
    });

    setSelectedProduct(null);
  }

  function changeQuantity(productId: string, amount: number) {
    setCart((current) =>
      current
        .map((item) => {
          if (item.product.id !== productId) return item;

          const nextQuantity = item.quantity + amount;

          if (nextQuantity > 0) {
            if (
              item.product.stock_quantity !== null &&
              nextQuantity > item.product.stock_quantity
            ) {
              alert("لا توجد كمية كافية في المخزون.");
              return item;
            }

            return { ...item, quantity: nextQuantity };
          }

          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId: string) {
    setCart((current) =>
      current.filter((item) => item.product.id !== productId)
    );
  }

  function sendOrder() {
    if (cart.length === 0) {
      alert("أضف منتجات إلى السلة أولاً.");
      return;
    }

    if (!customerName.trim()) {
      alert("يرجى كتابة اسمك.");
      return;
    }

    if (!phone.trim()) {
      alert("رقم واتساب صاحب المتجر غير متوفر.");
      return;
    }

    const whatsappPhone = phone.replace(/\D/g, "").replace(/^0/, "964");

    const orderLines = cart
      .map(
        (item, index) =>
          `${index + 1}- ${item.product.name}\nالكمية: ${item.quantity}\nالسعر: ${formatPrice(
            Number(item.product.price_iqd) * item.quantity
          )} د.ع`
      )
      .join("\n\n");

    const message = `
طلب جديد من متجر ${storeName}

اسم العميل: ${customerName}
العنوان: ${customerAddress || "غير محدد"}

المنتجات:
${orderLines}

--------------------
المجموع الكلي: ${formatPrice(totalPrice)} د.ع

ملاحظات: ${customerNotes || "لا توجد"}
`;

    const url = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");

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
            className="rounded-xl bg-emerald-950 px-4 py-3 font-bold text-white"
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
                onClick={() => setSelectedProduct(product)}
                className="cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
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
                  <button
  type="button"
  onClick={(e) => {
    e.stopPropagation();
    setSelectedProduct(product);
  }}
  className="text-right text-xl font-bold text-slate-900 hover:text-emerald-700"
>
  {product.name}
</button>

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

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product);
                    }}
                    className="mt-4 w-full rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white hover:bg-emerald-800"
                  >
                    أضف إلى السلة
                  </button>
                </div>
              </article>
            ))}

          </div>
        )}
      </section>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="mb-4 rounded-lg bg-slate-100 px-4 py-2 font-bold"
            >
              ✕ إغلاق
            </button>

            {selectedProduct.image_url && (
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.name}
                className="mb-5 h-64 w-full rounded-2xl object-cover"
              />
            )}

            <h2 className="text-2xl font-extrabold">
              {selectedProduct.name}
            </h2>

            <p className="mt-3 leading-8 text-slate-600">
              {selectedProduct.description || "لا يوجد وصف لهذا المنتج."}
            </p>

            <p className="mt-5 text-2xl font-extrabold text-emerald-800">
              {formatPrice(selectedProduct.price_iqd)} د.ع
            </p>

            {selectedProduct.stock_quantity !== null && (
              <p className="mt-2 text-sm text-slate-500">
                الكمية المتوفرة: {selectedProduct.stock_quantity}
              </p>
            )}

            <button
              onClick={() => addToCart(selectedProduct)}
              className="mt-6 w-full rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white"
            >
              أضف إلى السلة
            </button>
          </div>
        </div>
      )}

      <section id="cart" className="mx-auto max-w-4xl px-5 pb-16">

        <div className="rounded-3xl border bg-white p-6 shadow-sm md:p-8">

          <h2 className="mb-6 text-2xl font-extrabold text-emerald-950">
            🛒 سلة المشتريات
          </h2>

          {cart.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              السلة فارغة. أضف بعض المنتجات للمتابعة.
            </p>
          ) : (
            <div className="space-y-5">

              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b pb-5"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">
                      {item.product.name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {formatPrice(item.product.price_iqd)} د.ع
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => changeQuantity(item.product.id, -1)}
                      className="h-9 w-9 rounded-lg bg-slate-100 font-bold"
                    >
                      −
                    </button>

                    <span className="min-w-6 text-center font-bold">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => changeQuantity(item.product.id, 1)}
                      className="h-9 w-9 rounded-lg bg-slate-100 font-bold"
                    >
                      +
                    </button>

                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="mr-2 text-sm font-semibold text-red-600"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between pt-3 text-xl font-extrabold">
                <span>المجموع:</span>
                <span className="text-emerald-800">
                  {formatPrice(totalPrice)} د.ع
                </span>
              </div>

            </div>
          )}

          <div className="mt-8 space-y-4 border-t pt-6">

            <h3 className="text-lg font-bold">
              معلومات التوصيل
            </h3>

            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="الاسم الكامل"
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-emerald-600"
            />

            <input
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="عنوان التوصيل"
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-emerald-600"
            />

            <textarea
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="ملاحظات إضافية (اختياري)"
              rows={3}
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-emerald-600"
            />

            <button
              onClick={sendOrder}
              disabled={cart.length === 0}
              className="w-full rounded-xl bg-green-600 px-5 py-4 font-extrabold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              إرسال الطلب عبر واتساب
            </button>

            <p className="text-center text-xs leading-6 text-slate-400">
              سيتم فتح واتساب برسالة تحتوي على تفاصيل طلبك لإرسالها إلى المتجر.
            </p>

          </div>
        </div>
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
