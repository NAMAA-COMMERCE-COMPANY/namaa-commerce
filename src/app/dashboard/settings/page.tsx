
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ChangePasswordForm from "@/components/dashboard/ChangePasswordForm";

async function updateCompanySettings(formData: FormData) {
  "use server";

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: isOwner, error: ownerError } =
    await supabase.rpc("is_owner");

  if (ownerError || isOwner !== true) {
    redirect("/login");
  }

  const companyName = String(
    formData.get("company_name") || ""
  ).trim();

  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const website = String(formData.get("website") || "").trim();

  if (companyName.length < 2 || companyName.length > 150) {
    redirect("/dashboard/settings?error=1");
  }

  if (phone.length > 30 || address.length > 500 || website.length > 500) {
    redirect("/dashboard/settings?error=1");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/dashboard/settings?error=1");
  }

  if (website) {
    try {
      const url = new URL(website);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        redirect("/dashboard/settings?error=1");
      }
    } catch {
      redirect("/dashboard/settings?error=1");
    }
  }

  const { error } = await supabase
    .from("company_settings")
    .update({
      company_name: companyName,
      phone: phone || null,
      email: email || null,
      address: address || null,
      website: website || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", true);

  if (error) {
    redirect("/dashboard/settings?error=1");
  }

  revalidatePath("/dashboard/settings");
  revalidatePath("/", "layout");

  redirect("/dashboard/settings?saved=1");
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;

  const { data: settings, error } = await supabase
    .from("company_settings")
    .select("company_name, phone, email, address, website")
    .eq("id", true)
    .maybeSingle();

  if (error || !settings) {
    return (
      <main dir="rtl" className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">
            إعدادات الشركة
          </h1>
          <p className="mt-2 text-sm text-navy/60">
            إدارة بيانات الشركة وأمان الحساب.
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="font-semibold text-red-700">
            تعذر تحميل إعدادات الشركة.
          </p>
          <p className="mt-2 text-sm text-red-600">
            تحقق من اتصال قاعدة البيانات ووجود سجل إعدادات الشركة.
          </p>
        </div>
      </main>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-navy outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-navy";

  return (
    <main dir="rtl" className="space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-navy">
          إعدادات الشركة
        </h1>
        <p className="mt-2 text-sm text-navy/60">
          إدارة معلومات شركة نماء كومرس وإعدادات أمان الحساب.
        </p>
      </div>

      {params.saved === "1" && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
        >
          تم حفظ إعدادات الشركة بنجاح.
        </div>
      )}

      {params.error === "1" && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          تعذر حفظ الإعدادات. تحقق من البيانات وحاول مجدداً.
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
              🏢
            </div>

            <div>
              <h2 className="font-bold text-navy">
                معلومات الشركة
              </h2>
              <p className="mt-1 text-xs text-navy/50">
                البيانات الأساسية التي تظهر للعملاء.
              </p>
            </div>
          </div>
        </div>

        <form action={updateCompanySettings} className="space-y-5 p-5 sm:p-6">
          <div>
            <label htmlFor="company_name" className={labelClass}>
              اسم الشركة *
            </label>
            <input
              id="company_name"
              name="company_name"
              type="text"
              required
              minLength={2}
              maxLength={150}
              defaultValue={settings.company_name}
              placeholder="NAMAA COMMERCE"
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className={labelClass}>
                رقم الهاتف
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                maxLength={30}
                defaultValue={settings.phone || ""}
                placeholder="+964..."
                dir="ltr"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                البريد الإلكتروني
              </label>
              <input
                id="email"
                name="email"
                type="email"
                maxLength={254}
                defaultValue={settings.email || ""}
                placeholder="info@example.com"
                dir="ltr"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="address" className={labelClass}>
              عنوان الشركة
            </label>
            <textarea
              id="address"
              name="address"
              maxLength={500}
              rows={3}
              defaultValue={settings.address || ""}
              placeholder="أدخل عنوان الشركة..."
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="website" className={labelClass}>
              الموقع الإلكتروني
            </label>
            <input
              id="website"
              name="website"
              type="url"
              maxLength={500}
              placeholder="https://example.com"
              defaultValue={settings.website || ""}
              dir="ltr"
              className={inputClass}
            />
          </div>

          <div className="flex justify-start border-t border-gray-100 pt-5">
            <button
              type="submit"
              className="w-full rounded-xl bg-navy px-6 py-3 text-sm font-bold text-white transition hover:opacity-90 sm:w-auto"
            >
              حفظ معلومات الشركة
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
              🔒
            </div>

            <div>
              <h2 className="font-bold text-navy">
                أمان الحساب
              </h2>
              <p className="mt-1 text-xs text-navy/50">
                تغيير كلمة مرور حساب الإدارة.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <ChangePasswordForm />
        </div>
      </section>
    </main>
  );
}
