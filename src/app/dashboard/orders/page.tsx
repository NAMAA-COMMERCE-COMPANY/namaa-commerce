"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Client = {
id: string;
full_name: string;
phone: string | null;
};

type Package = {
id: string;
name: string;
price_iqd: number;
is_active: boolean;
};

type Order = {
id: string;
client_id: string;
package_id: string | null;
status: string;
total_iqd: number;
notes: string | null;
created_at: string;
clients: Client | Client[] | null;
};

const emptyForm = {
client_id: "",
package_id: "",
total_iqd: "",
status: "new",
notes: "",
};

const statusLabels: Record<string, string> = {
new: "جديد",
in_progress: "قيد التنفيذ",
done: "مكتمل",
cancelled: "ملغي",
};

export default function OrdersPage() {
const supabase = useMemo(() => createClient(), []);

const [orders, setOrders] = useState<Order[]>([]);
const [clients, setClients] = useState<Client[]>([]);
const [packages, setPackages] = useState<Package[]>([]);
const [form, setForm] = useState(emptyForm);
const [editingId, setEditingId] = useState<string | null>(null);
const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [message, setMessage] = useState("");
const [errorMessage, setErrorMessage] = useState("");

async function loadData() {
setLoading(true);

const [ordersResult, clientsResult, packagesResult] =
  await Promise.all([
    supabase
      .from("orders")
      .select(`
        id,
        client_id,
        package_id,
        status,
        total_iqd,
        notes,
        created_at,
        clients (
          id,
          full_name,
          phone
        )
      `)
      .order("created_at", { ascending: false }),

    supabase
      .from("clients")
      .select("id, full_name, phone")
      .order("full_name"),

    supabase
      .from("packages")
      .select("id, name, price_iqd, is_active")
      .order("sort_order"),
  ]);

if (ordersResult.error || clientsResult.error || packagesResult.error) {
  setErrorMessage("تعذر تحميل بيانات الطلبات أو العملاء أو الباقات.");
} else {
  setOrders((ordersResult.data || []) as Order[]);
  setClients((clientsResult.data || []) as Client[]);
  setPackages((packagesResult.data || []) as Package[]);
  setErrorMessage("");
}

setLoading(false);

}

useEffect(() => {
loadData();
}, []);

function handleChange(
e: React.ChangeEvent<
HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
>
) {
const { name, value } = e.target;

setForm((current) => ({
  ...current,
  [name]: value,
}));

if (name === "package_id" && value) {
  const selectedPackage = packages.find(
    (item) => item.id === value
  );

  if (selectedPackage) {
    setForm((current) => ({
      ...current,
      package_id: value,
      total_iqd: String(selectedPackage.price_iqd),
    }));
  }
}

}

async function handleSubmit(e: FormEvent<HTMLFormElement>) {
e.preventDefault();

if (!form.client_id) {
  setErrorMessage("يرجى اختيار العميل.");
  return;
}

const amount = Number(form.total_iqd);

if (!Number.isFinite(amount) || amount < 0) {
  setErrorMessage("يرجى إدخال مبلغ صحيح.");
  return;
}

setSaving(true);
setMessage("");
setErrorMessage("");

const payload = {
  client_id: form.client_id,
  package_id: form.package_id || null,
  total_iqd: amount,
  status: form.status,
  notes: form.notes.trim() || null,
};

const { error } = editingId
  ? await supabase
      .from("orders")
      .update(payload)
      .eq("id", editingId)
  : await supabase.from("orders").insert(payload);

if (error) {
  setErrorMessage("تعذر حفظ الطلب. تحقق من البيانات وحاول مرة أخرى.");
} else {
  setMessage(
    editingId ? "تم تحديث الطلب بنجاح." : "تمت إضافة الطلب بنجاح."
  );
  setForm(emptyForm);
  setEditingId(null);
  await loadData();
}

setSaving(false);

}

function handleEdit(order: Order) {
setForm({
client_id: order.client_id,
package_id: order.package_id || "",
total_iqd: String(order.total_iqd ?? 0),
status: order.status,
notes: order.notes || "",
});

setEditingId(order.id);
setMessage("");
setErrorMessage("");
window.scrollTo({ top: 0, behavior: "smooth" });

}

async function handleDelete(id: string) {
if (!window.confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;

setMessage("");
setErrorMessage("");

const { error } = await supabase
  .from("orders")
  .delete()
  .eq("id", id);

if (error) {
  setErrorMessage(
    error.code === "23503"
      ? "لا يمكن حذف الطلب لأنه مرتبط بمشروع أو دفعة مالية. افصل الارتباط أولاً ثم حاول الحذف."
      : "تعذر حذف الطلب. تحقق من الصلاحيات أو حاول مرة أخرى."
  );
} else {
  setMessage("تم حذف الطلب بنجاح.");
  await loadData();
}

}

const numberFormat = new Intl.NumberFormat("ar-IQ");

return (
<main dir="rtl" className="space-y-6">
<div>
<h1 className="text-2xl font-bold text-navy">الطلبات</h1>
<p className="mt-1 text-sm text-navy/60">
إضافة وإدارة ومتابعة طلبات العملاء
</p>
</div>

  <section className="rounded-2xl bg-white p-5 shadow-sm">
    <h2 className="mb-4 text-lg font-bold text-navy">
      {editingId ? "تعديل الطلب" : "إضافة طلب جديد"}
    </h2>

    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">
            العميل *
          </label>
          <select
            name="client_id"
            value={form.client_id}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy"
          >
            <option value="">اختر العميل</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.full_name}
                {client.phone ? ` - ${client.phone}` : ""}
              </option>
            ))}
          </select>
          {clients.length === 0 && (
            <p className="mt-1 text-xs text-red-600">
              لا يوجد عملاء. أضف عميلاً أولاً.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            الباقة
          </label>
          <select
            name="package_id"
            value={form.package_id}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy"
          >
            <option value="">بدون باقة</option>
            {packages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} - {numberFormat.format(item.price_iqd)} د.ع
                {!item.is_active ? " (غير نشطة)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            المبلغ بالدينار العراقي *
          </label>
          <input
            name="total_iqd"
            type="number"
            min="0"
            step="1"
            value={form.total_iqd}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
            placeholder="مثال: 250000"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            حالة الطلب
          </label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy"
          >
            <option value="new">جديد</option>
            <option value="in_progress">قيد التنفيذ</option>
            <option value="done">مكتمل</option>
            <option value="cancelled">ملغي</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">
          ملاحظات
        </label>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={3}
          className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
          placeholder="ملاحظات حول الطلب..."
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
          disabled={saving || clients.length === 0}
          className="rounded-xl bg-navy px-6 py-3 font-medium text-white disabled:opacity-50"
        >
          {saving
            ? "جارٍ الحفظ..."
            : editingId
              ? "حفظ التعديلات"
              : "إضافة الطلب"}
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
    <h2 className="mb-4 text-lg font-bold text-navy">
      قائمة الطلبات ({orders.length})
    </h2>

    {loading ? (
      <p className="py-8 text-center text-navy/60">
        جارٍ تحميل الطلبات...
      </p>
    ) : errorMessage && orders.length === 0 ? (
      <p className="py-8 text-center text-red-600">
        {errorMessage}
      </p>
    ) : orders.length === 0 ? (
      <p className="py-8 text-center text-navy/50">
        لا توجد طلبات حالياً.
      </p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-navy/60">
              <th className="p-3">العميل</th>
              <th className="p-3">الهاتف</th>
              <th className="p-3">المبلغ</th>
              <th className="p-3">الحالة</th>
              <th className="p-3">التاريخ</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => {
              const client = Array.isArray(order.clients)
                ? order.clients[0]
                : order.clients;

              return (
                <tr key={order.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">
                    {client?.full_name || "—"}
                  </td>

                  <td className="p-3" dir="ltr">
                    {client?.phone || "—"}
                  </td>

                  <td className="p-3 whitespace-nowrap">
                    {numberFormat.format(Number(order.total_iqd))} د.ع
                  </td>

                  <td className="p-3">
                    {statusLabels[order.status] || order.status}
                  </td>

                  <td className="p-3 whitespace-nowrap">
                    {new Date(order.created_at).toLocaleDateString("ar-IQ")}
                  </td>

                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(order)}
                        className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700"
                      >
                        تعديل
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(order.id)}
                        className="rounded-lg bg-red-50 px-3 py-2 text-red-700"
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </section>
</main>

);
}
