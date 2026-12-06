
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ChangePasswordForm from "@/components/dashboard/ChangePasswordForm";

async function updateCompanySettings(formData: FormData) {
  "use server";

  const supabase = await createClient();

  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: isOwner, error: ownerError } =
    await supabase.rpc("is_owner");

  if (ownerError || isOwner !== true) {
    redirect("/login");
  }

  const companyName = String(formData.get("company_name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const website = String(formData.get("website") || "").trim();

  if (companyName.length < 2 || companyName.length > 150) {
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
      <main dir="rtl">
        <h1 className="text-2xl font-bold text-navy">الإعدادات</h1>
        <p className="mt-4 text-red-600">
          تعذر تحميل إعدادات الشركة.
        </p>
      </main>
    );
  }

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">الإعدادات</h1>

      <p className="mt-1 text-sm text-navy/60">
        إدارة معلومات شركة نماء كومرس
      </p>

      {params.saved === "1" && (
        <p className="mt-4 rounded-xl bg-green-100 p-3 text-sm text-green-700">
          تم حفظ إعدادات الشركة بنجاح.
        </p>
      )}

      {params.error === "1" && (
        <p className="mt-4 rounded-xl bg-red-100 p-3 text-sm text-red-700">
          تعذر حفظ الإعدادات. تحقق من البيانات وحاول مجدداً.
        </p>
      )}

      <form
        action={updateCompanySettings}
        className="mt-6 max-w-2xl space-y-5 rounded-2xl bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-bold text-navy">
          معلومات الشركة
        </h2>

        <div>
          <label className="mb-2 block text-sm font-medium text-navy">
            اسم الشركة
          </label>
          <input
            name="company_name"
            type="text"
            required
            minLength={2}
            maxLength={150}
            defaultValue={settings.company_name}
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-navy">
            رقم الهاتف
          </label>
          <input
            name="phone"
            type="tel"
            maxLength={30}
            defaultValue={settings.phone || ""}
            dir="ltr"
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-navy">
            البريد الإلكتروني
          </label>
          <input
            name="email"
            type="email"
            maxLength={254}
            defaultValue={settings.email || ""}
            dir="ltr"
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-navy">
            عنوان الشركة
          </label>
          <textarea
            name="address"
            maxLength={500}
            rows={3}
            defaultValue={settings.address || ""}
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-navy">
            الموقع الإلكتروني
          </label>
          <input
            name="website"
            type="url"
            maxLength={500}
            placeholder="https://example.com"
            defaultValue={settings.website || ""}
            dir="ltr"
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-navy px-5 py-3 font-semibold text-white hover:opacity-90"
        >
          حفظ إعدادات الشركة
        </button>
      </form>
            <div className="mt-8">
        <ChangePasswordForm />
      </div>
    </main>
  );
}
