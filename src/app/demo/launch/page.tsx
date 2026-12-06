
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  emoji: string;
  description: string;
  color: string;
};

const products: Product[] = [
  {
    id: 1,
    name: "ساعة كلاسيكية",
    category: "إكسسوارات",
    price: 45000,
    emoji: "⌚",
    description: "ساعة أنيقة بتصميم عصري يناسب جميع المناسبات.",
    color: "from-amber-100 to-orange-200",
  },
  {
    id: 2,
    name: "حقيبة أنيقة",
    category: "إكسسوارات",
    price: 35000,
    emoji: "👜",
    description: "حقيبة بتصميم مميز وجودة عالية.",
    color: "from-rose-100 to-pink-200",
  },
  {
    id: 3,
    name: "سماعات لاسلكية",
    category: "إلكترونيات",
    price: 55000,
    emoji: "🎧",
    description: "استمتع بصوت واضح وتجربة استماع مميزة.",
    color: "from-blue-100 to-indigo-200",
  },
  {
    id: 4,
    name: "عطر فاخر",
    category: "عطور",
    price: 40000,
    emoji: "🧴",
    description: "رائحة جذابة ولمسة من الفخامة.",
    color: "from-emerald-100 to-teal-200",
  },
  {
    id: 5,
    name: "نظارات عصرية",
    category: "إكسسوارات",
    price: 25000,
    emoji: "🕶️",
    description: "تصميم عصري لإطلالة مميزة.",
    color: "from-slate-200 to-gray-300",
  },
  {
    id: 6,
    name: "ساعة ذكية",
    category: "إلكترونيات",
    price: 65000,
    emoji: "⌚",
    description: "تقنيات ذكية لمتابعة نشاطك اليومي.",
    color: "from-violet-100 to-purple-200",
  },
];

const categories = ["الكل", "إكسسوارات", "إلكترونيات", "عطور"];

export default function LaunchDemoPage() {
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [notice, setNotice] = useState("");

  const numberFormat = new Intl.NumberFormat("ar-IQ");

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "الكل" ||
        product.category === activeCategory;

      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const cartItems = products.filter((product) => cart[product.id] > 0);

  const cartCount = Object.values(cart).reduce(
    (total, quantity) => total + quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, product) => total + product.price * cart[product.id],
    0
  );

  function addToCart(product: Product) {
    setCart((current) => ({
      ...current,
      [product.id]: (current[product.id] || 0) + 1,
    }));
    setNotice(`تمت إضافة ${product.name} إلى السلة`);
    setTimeout(() => setNotice(""), 2500);
  }

  function changeQuantity(id: number, amount: number) {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] || 0) + amount;

      if (quantity <= 0) {
        delete next[id];
      } else {
        next[id] = quantity;
      }

      return next;
    });
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#fafaf8] text-slate-800">
      <div className="bg-emerald-950 px-4 py-2 text-center text-sm text-white">
        مرحباً بك في متجرنا التجريبي — تسوق بسهولة وأمان
      </div>

      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/demo/launch" className="text-2xl font-extrabold text-emerald-900">
            متجري<span className="text-emerald-500">.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold md:flex">
            <a href="#home" className="transition hover:text-emerald-700">الرئيسية</a>
            <a href="#products" className="transition hover:text-emerald-700">المنتجات</a>
            <a href="#about" className="transition hover:text-emerald-700">من نحن</a>
            <a href="#contact" className="transition hover:text-emerald-700">تواصل معنا</a>
          </nav>

          <button
            onClick={() => setCartOpen(true)}
            className="relative rounded-xl bg-emerald-900 px-5 py-3 font-bold text-white transition hover:bg-emerald-800"
          >
            <span>السلة</span>
            <span className="mr-2">🛒</span>
            {cartCount > 0 && (
              <span className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-emerald-950">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <section id="home" className="relative overflow-hidden bg-emerald-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
          <div className="relative z-10 text-white">
            <span className="mb-6 inline-block rounded-full border border-emerald-400/40 bg-emerald-800/60 px-5 py-2 text-sm text-emerald-200">
              أهلاً بك في متجرنا
            </span>

            <h1 className="mb-7 text-4xl font-extrabold leading-tight md:text-6xl">
              اكتشف منتجات
              <span className="block text-emerald-300">تضيف قيمة ليومك</span>
            </h1>

            <p className="mb-9 max-w-lg text-lg leading-9 text-emerald-100/80">
              تجربة تسوق سهلة ومريحة، مجموعة مختارة من المنتجات
              لتجد كل ما تبحث عنه في مكان واحد.
            </p>

            <a
              href="#products"
              className="inline-block rounded-xl bg-emerald-400 px-9 py-4 font-bold text-emerald-950 transition hover:bg-emerald-300"
            >
              تسوق الآن
            </a>
          </div>

          <div className="relative flex min-h-72 items-center justify-center md:min-h-96">
            <div className="absolute h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="relative grid h-72 w-72 place-items-center rounded-[3rem] border border-white/10 bg-gradient-to-br from-emerald-700 to-emerald-900 text-9xl shadow-2xl md:h-96 md:w-96">
              🛍️
              <span className="absolute bottom-8 rounded-full bg-white/10 px-6 py-2 text-sm font-semibold text-white">
                تسوق بثقة
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["🚚", "توصيل سهل", "اطلب منتجاتك من أي مكان"],
            ["🔒", "تسوق آمن", "تجربة تسوق مريحة"],
            ["💬", "خدمة العملاء", "نحن هنا لمساعدتك"],
          ].map(([icon, title, description]) => (
            <div key={title} className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-6">
              <span className="text-3xl">{icon}</span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-sm text-gray-500">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 text-center">
          <span className="font-semibold text-emerald-700">تسوق الآن</span>
          <h2 className="mt-3 text-3xl font-extrabold text-emerald-950 md:text-4xl">
            اكتشف منتجاتنا
          </h2>
          <p className="mt-3 text-gray-500">
            اختر ما يناسبك من مجموعتنا المتنوعة
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  activeCategory === category
                    ? "bg-emerald-900 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-emerald-600"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full rounded-xl border border-gray-200 bg-white px-5 py-3 outline-none transition focus:border-emerald-600 md:max-w-xs"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl"
            >
              <button
                onClick={() => setSelectedProduct(product)}
                className={`relative flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br ${product.color} text-8xl transition group-hover:scale-[1.01]`}
                aria-label={`عرض ${product.name}`}
              >
                {product.emoji}
                <span className="absolute bottom-4 right-4 rounded-full bg-white/80 px-4 py-1.5 text-xs font-semibold text-gray-700">
                  {product.category}
                </span>
              </button>

              <div className="p-5">
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="text-right text-xl font-bold transition hover:text-emerald-700"
                >
                  {product.name}
                </button>

                <p className="mt-2 min-h-12 text-sm leading-7 text-gray-500">
                  {product.description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="text-xl font-extrabold text-emerald-800">
                    {numberFormat.format(product.price)}
                    <span className="mr-1 text-xs font-medium text-gray-500">د.ع</span>
                  </p>

                  <button
                    onClick={() => addToCart(product)}
                    className="rounded-xl bg-emerald-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    أضف للسلة +
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="rounded-2xl bg-white p-12 text-center text-gray-500">
            لا توجد منتجات تطابق بحثك.
          </div>
        )}
      </section>

      <section id="about" className="bg-emerald-50 px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="font-semibold text-emerald-700">من نحن</span>
          <h2 className="mt-3 text-3xl font-extrabold text-emerald-950">
            تجربة تسوق تهتم بتفاصيلك
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-9 text-gray-600">
            نحرص على تقديم تجربة سهلة وواضحة، مع منتجات مختارة
            وخدمة تهدف إلى جعل تسوقك أكثر راحة.
          </p>
        </div>
      </section>

      <footer id="contact" className="bg-emerald-950 px-6 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row">
          <div>
            <h2 className="text-2xl font-extrabold">متجري.</h2>
            <p className="mt-3 text-sm text-emerald-100/70">
              متجر إلكتروني بتجربة تسوق بسيطة وأنيقة.
            </p>
          </div>

          <div>
            <h3 className="mb-3 font-bold">تواصل معنا</h3>
            <p className="text-sm text-emerald-100/70">
              أضف بيانات التواصل الخاصة بمتجرك هنا.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-center text-xs text-emerald-100/50">
          © {new Date().getFullYear()} متجري. جميع الحقوق محفوظة.
          <p className="mt-2">نموذج تجريبي مقدم من NAMAA COMMERCE</p>
        </div>
      </footer>

      {notice && (
        <div className="fixed bottom-6 left-6 z-50 rounded-xl bg-emerald-900 px-6 py-4 font-semibold text-white shadow-xl">
          ✓ {notice}
        </div>
      )}

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={`flex aspect-[16/9] items-center justify-center bg-gradient-to-br ${selectedProduct.color} text-8xl`}>
              {selectedProduct.emoji}
            </div>

            <div className="p-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-2xl font-extrabold">{selectedProduct.name}</h3>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-full bg-gray-100 px-3 py-2"
                >
                  ✕
                </button>
              </div>

              <p className="mt-4 leading-8 text-gray-600">
                {selectedProduct.description}
              </p>

              <p className="mt-5 text-2xl font-extrabold text-emerald-800">
                {numberFormat.format(selectedProduct.price)} د.ع
              </p>

              <button
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="mt-6 w-full rounded-xl bg-emerald-900 px-6 py-4 font-bold text-white hover:bg-emerald-800"
              >
                أضف إلى سلة المشتريات
              </button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-6">
              <h2 className="text-xl font-extrabold">سلة المشتريات ({cartCount})</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-gray-100 px-4 py-2"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {cartItems.length === 0 ? (
                <p className="py-12 text-center text-gray-500">
                  سلة المشتريات فارغة حالياً.
                </p>
              ) : (
                cartItems.map((product) => (
                  <div key={product.id} className="flex items-center gap-4 border-b pb-5">
                    <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${product.color} text-3xl`}>
                      {product.emoji}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold">{product.name}</h3>
                      <p className="mt-1 text-sm text-emerald-800">
                        {numberFormat.format(product.price)} د.ع
                      </p>

                      <div className="mt-3 flex items-center gap-3">
                        <button
                          onClick={() => changeQuantity(product.id, -1)}
                          className="h-8 w-8 rounded-lg bg-gray-100 font-bold"
                        >
                          −
                        </button>
                        <span className="font-bold">{cart[product.id]}</span>
                        <button
                          onClick={() => changeQuantity(product.id, 1)}
                          className="h-8 w-8 rounded-lg bg-gray-100 font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-semibold text-gray-600">المجموع</span>
                <span className="text-xl font-extrabold text-emerald-900">
                  {numberFormat.format(cartTotal)} د.ع
                </span>
              </div>

              <button
                disabled={cartCount === 0}
                onClick={() => setNotice("هذه سلة تجريبية، وسيتم ربط إتمام الطلب لاحقاً")}
                className="w-full rounded-xl bg-emerald-900 px-6 py-4 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                إتمام الطلب
              </button>

              <p className="mt-3 text-center text-xs text-gray-400">
                نموذج تجريبي — لا يتم إرسال طلب حقيقي حالياً.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
