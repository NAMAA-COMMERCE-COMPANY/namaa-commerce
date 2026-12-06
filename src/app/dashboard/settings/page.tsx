
export default function SettingsPage() {
  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">
        الإعدادات
      </h1>

      <p className="mt-1 text-sm text-navy/60">
        إعدادات وإدارة نظام نماء كومرس
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy">
            إعدادات الشركة
          </h2>
          <p className="mt-2 text-sm text-navy/60">
            اسم الشركة ومعلومات التواصل.
          </p>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy">
            إعدادات الحساب
          </h2>
          <p className="mt-2 text-sm text-navy/60">
            إدارة حساب المالك وتسجيل الدخول.
          </p>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy">
            إعدادات الإشعارات
          </h2>
          <p className="mt-2 text-sm text-navy/60">
            إعدادات تنبيهات الطلبات والمدفوعات.
          </p>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy">
            إعدادات النظام
          </h2>
          <p className="mt-2 text-sm text-navy/60">
            إعدادات عامة للنظام.
          </p>
        </section>
      </div>
    </main>
  );
}

