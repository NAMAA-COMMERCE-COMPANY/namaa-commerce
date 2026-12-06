"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Client = {
id: string;
full_name: string;
business_name: string | null;
phone: string | null;
email: string | null;
city: string | null;
notes: string | null;
};

const emptyForm = {
full_name: "",
business_name: "",
phone: "",
email: "",
city: "",
notes: "",
};

export default function ClientsPage() {
const supabase = useMemo(() => createClient(), []);

const [clients, setClients] = useState<Client[]>([]);
const [form, setForm] = useState(emptyForm);
const [editingId, setEditingId] = useState<string | null>(null);
const [search, setSearch] = useState("");
const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [message, setMessage] = useState("");
const [errorMessage, setErrorMessage] = useState("");

async function loadClients() {
setLoading(true);

const { data, error } = await supabase
  .from("clients")
  .select("*")
  .order("created_at", { ascending: false });

if (error) {
  setErrorMessage("تعذر تحميل بيانات العملاء.");
} else {
  setClients((data || []) as Client[]);
  setErrorMessage("");
}

setLoading(false);

}

useEffect(() => {
loadClients();
}, []);

function handleChange(
e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
) {
setForm({ ...form, [e.target.name]: e.target.value });
}

async function handleSubmit(e: FormEvent<HTMLFormElement>) {
e.preventDefault();

if (!form.full_name.trim()) {
  setErrorMessage("يرجى إدخال اسم العميل.");
  return;
}

setSaving(true);
setMessage("");
setErrorMessage("");

const payload = {
  full_name: form.full_name.trim(),
  business_name: form.business_name.trim() || null,
  phone: form.phone.trim() || null,
  email: form.email.trim() || null,
  city: form.city.trim() || null,
  notes: form.notes.trim() || null,
};

const { error } = editingId
  ? await supabase
      .from("clients")
      .update(payload)
      .eq("id", editingId)
  : await supabase.from("clients").insert(payload);

if (error) {
  setErrorMessage("تعذر حفظ بيانات العميل. حاول مرة أخرى.");
} else {
  setMessage(editingId ? "تم تحديث بيانات العميل." : "تمت إضافة العميل بنجاح.");
  setForm(emptyForm);
  setEditingId(null);
  await loadClients();
}

setSaving(false);

}

function handleEdit(client: Client) {
setForm({
full_name: client.full_name || "",
business_name: client.business_name || "",
phone: client.phone || "",
email: client.email || "",
city: client.city || "",
notes: client.notes || "",
});

setEditingId(client.id);
setMessage("");
setErrorMessage("");
window.scrollTo({ top: 0, behavior: "smooth" });

}

async function handleDelete(id: string) {
if (!window.confirm("هل أنت متأكد من حذف هذا العميل؟")) return;

setMessage("");
setErrorMessage("");

const { error } = await supabase
  .from("clients")
  .delete()
  .eq("id", id);

if (error) {
  setErrorMessage("تعذر حذف العميل. قد تكون هناك طلبات أو سجلات مرتبطة به.");
} else {
  setMessage("تم حذف العميل بنجاح.");
  await loadClients();
}

}

const filteredClients = clients.filter((client) => {
const value = search.toLowerCase();

return (
  client.full_name.toLowerCase().includes(value) ||
  (client.business_name || "").toLowerCase().includes(value) ||
  (client.phone || "").includes(value)
);

});

return (
<main dir="rtl" className="space-y-6">
<div>
<h1 className="text-2xl font-bold text-navy">العملاء</h1>
<p className="mt-1 text-sm text-navy/60">
إدارة وإضافة وتعديل بيانات عملاء نماء كومرس
</p>
</div>

  <section className="rounded-2xl bg-white p-5 shadow-sm">
    <h2 className="mb-4 text-lg font-bold text-navy">
      {editingId ? "تعديل بيانات العميل" : "إضافة عميل جديد"}
    </h2>

    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">اسم العميل *</label>
          <input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
            placeholder="الاسم الكامل"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">اسم النشاط التجاري</label>
          <input
            name="business_name"
            value={form.business_name}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
            placeholder="اسم الشركة أو المتجر"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">رقم الهاتف</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            dir="ltr"
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
            placeholder="07xxxxxxxxx"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">البريد الإلكتروني</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            dir="ltr"
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
            placeholder="email@example.com"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">المدينة</label>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
            placeholder="المدينة"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">ملاحظات</label>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={3}
          className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
          placeholder="ملاحظات إضافية عن العميل"
        />
      </div>

      {message && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      {errorMessage && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-navy px-6 py-3 font-medium text-white disabled:opacity-50"
        >
          {saving ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة العميل"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setMessage("");
              setErrorMessage("");
            }}
            className="rounded-xl border border-gray-200 px-6 py-3"
          >
            إلغاء التعديل
          </button>
        )}
      </div>
    </form>
  </section>

  <section className="rounded-2xl bg-white p-5 shadow-sm">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-navy">
        قائمة العملاء ({clients.length})
      </h2>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="ابحث عن عميل..."
        className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy md:w-64"
      />
    </div>

    {loading ? (
      <p className="py-8 text-center text-navy/60">جارٍ تحميل العملاء...</p>
    ) : filteredClients.length === 0 ? (
      <p className="py-8 text-center text-navy/50">
        لا يوجد عملاء مطابقون للبحث.
      </p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-navy/60">
              <th className="p-3">الاسم</th>
              <th className="p-3">الهاتف</th>
              <th className="p-3">البريد الإلكتروني</th>
              <th className="p-3">النشاط التجاري</th>
              <th className="p-3">المدينة</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>

          <tbody>
            {filteredClients.map((client) => (
              <tr key={client.id} className="border-b last:border-0">
                <td className="p-3 font-medium">{client.full_name}</td>
                <td className="p-3" dir="ltr">{client.phone || "—"}</td>
                <td className="p-3">{client.email || "—"}</td>
                <td className="p-3">{client.business_name || "—"}</td>
                <td className="p-3">{client.city || "—"}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(client)}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700"
                    >
                      تعديل
                    </button>

                    <button
                      onClick={() => handleDelete(client.id)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-red-700"
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
</main>

);
}
