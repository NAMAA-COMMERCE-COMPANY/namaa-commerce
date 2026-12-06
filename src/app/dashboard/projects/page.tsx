
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Client = {
  id: string;
  full_name: string;
  phone: string | null;
};

type Order = {
  id: string;
  client_id: string;
  total_iqd: number;
  status: string;
};

type Project = {
  id: string;
  client_id: string;
  order_id: string | null;
  name: string;
  status: string;
  store_url: string | null;
  start_date: string | null;
  due_date: string | null;
  launched_at: string | null;
  notes: string | null;
  created_at: string;
  clients: Client | Client[] | null;
};

const emptyForm = {
  client_id: "",
  order_id: "",
  name: "",
  status: "planning",
  store_url: "",
  start_date: "",
  due_date: "",
  launched_at: "",
  notes: "",
};

const statusLabels: Record<string, string> = {
  planning: "التخطيط",
  design: "التصميم",
  development: "قيد التطوير",
  review: "المراجعة",
  launched: "تم الإطلاق",
  on_hold: "متوقف مؤقتاً",
};

const formatDate = (date: string | null) =>
  date ? new Date(date).toLocaleDateString("ar-IQ") : "—";

export default function ProjectsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadData() {
    setLoading(true);

    const [projectsResult, clientsResult, ordersResult] =
      await Promise.all([
        supabase
          .from("projects")
          .select(`
            id,
            client_id,
            order_id,
            name,
            status,
            store_url,
            start_date,
            due_date,
            launched_at,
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
          .from("orders")
          .select("id, client_id, total_iqd, status")
          .order("created_at", { ascending: false }),
      ]);

    if (
      projectsResult.error ||
      clientsResult.error ||
      ordersResult.error
    ) {
      setErrorMessage("تعذر تحميل بيانات المشاريع أو العملاء أو الطلبات.");
    } else {
      setProjects((projectsResult.data || []) as Project[]);
      setClients((clientsResult.data || []) as Client[]);
      setOrders((ordersResult.data || []) as Order[]);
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
      ...(name === "client_id" ? { order_id: "" } : {}),
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.client_id || !form.name.trim()) {
      setErrorMessage("يرجى اختيار العميل وإدخال اسم المشروع.");
      return;
    }

    if (
      form.order_id &&
      !orders.some(
        (order) =>
          order.id === form.order_id &&
          order.client_id === form.client_id
      )
    ) {
      setErrorMessage(
        "الطلب المحدد لا يتبع العميل المختار. اختر طلباً صحيحاً."
      );
      return;
    }

    if (
      form.start_date &&
      form.due_date &&
      form.due_date < form.start_date
    ) {
      setErrorMessage("موعد التسليم يجب ألا يسبق تاريخ البدء.");
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const payload = {
      client_id: form.client_id,
      order_id: form.order_id || null,
      name: form.name.trim(),
      status: form.status,
      store_url: form.store_url.trim() || null,
      start_date: form.start_date || null,
      due_date: form.due_date || null,
      launched_at: form.launched_at
        ? new Date(`${form.launched_at}T00:00:00`).toISOString()
        : null,
      notes: form.notes.trim() || null,
    };

    const { error } = editingId
      ? await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingId)
      : await supabase.from("projects").insert(payload);

    if (error) {
      setErrorMessage("تعذر حفظ المشروع. تحقق من البيانات وحاول مرة أخرى.");
    } else {
      setMessage(
        editingId ? "تم تحديث المشروع بنجاح." : "تمت إضافة المشروع بنجاح."
      );
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    }

    setSaving(false);
  }

  function handleEdit(project: Project) {
    setForm({
      client_id: project.client_id,
      order_id: project.order_id || "",
      name: project.name,
      status: project.status,
      store_url: project.store_url || "",
      start_date: project.start_date || "",
      due_date: project.due_date || "",
      launched_at: project.launched_at
        ? project.launched_at.slice(0, 10)
        : "",
      notes: project.notes || "",
    });

    setEditingId(project.id);
    setMessage("");
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!window.confirm("هل أنت متأكد من حذف هذا المشروع؟")) return;

    setMessage("");
    setErrorMessage("");

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (error) {
      setErrorMessage("تعذر حذف المشروع. قد يكون مرتبطاً بدفعة.");
    } else {
      setMessage("تم حذف المشروع بنجاح.");
      await loadData();
    }
  }

  const availableOrders = orders.filter(
    (order) => order.client_id === form.client_id
  );

  return (
    <main dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">المشاريع</h1>
        <p className="mt-1 text-sm text-navy/60">
          إنشاء وإدارة ومتابعة مشاريع العملاء
        </p>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-navy">
          {editingId ? "تعديل المشروع" : "إضافة مشروع جديد"}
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
                الطلب المرتبط (اختياري)
              </label>
              <select
                name="order_id"
                value={form.order_id}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy"
              >
                <option value="">بدون طلب مرتبط</option>
                {availableOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {Number(order.total_iqd).toLocaleString("ar-IQ")} د.ع
                    {" - "}
                    {statusLabels[order.status] || order.status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                اسم المشروع *
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
                placeholder="اسم المشروع"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                حالة المشروع
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy"
              >
                <option value="planning">التخطيط</option>
                <option value="design">التصميم</option>
                <option value="development">قيد التطوير</option>
                <option value="review">المراجعة</option>
                <option value="launched">تم الإطلاق</option>
                <option value="on_hold">متوقف مؤقتاً</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                تاريخ البدء
              </label>
              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                موعد التسليم
              </label>
              <input
                type="date"
                name="due_date"
                value={form.due_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                تاريخ الإطلاق
              </label>
              <input
                type="date"
                name="launched_at"
                value={form.launched_at}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                رابط المتجر أو الموقع
              </label>
              <input
                type="url"
                name="store_url"
                value={form.store_url}
                onChange={handleChange}
                dir="ltr"
                className="w-full rounded-xl border border-gray-200 p-3 text-left outline-none focus:border-navy"
                placeholder="https://example.com"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              ملاحظات المشروع
            </label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
              placeholder="اكتب ملاحظات المشروع..."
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
                  : "إضافة المشروع"}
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
          قائمة المشاريع ({projects.length})
        </h2>

        {loading ? (
          <p className="py-8 text-center text-navy/60">
            جارٍ تحميل المشاريع...
          </p>
        ) : errorMessage && projects.length === 0 ? (
          <p className="py-8 text-center text-red-600">
            {errorMessage}
          </p>
        ) : projects.length === 0 ? (
          <p className="py-8 text-center text-navy/50">
            لا توجد مشاريع حالياً.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b text-navy/60">
                  <th className="p-3">اسم المشروع</th>
                  <th className="p-3">العميل</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">تاريخ البدء</th>
                  <th className="p-3">موعد التسليم</th>
                  <th className="p-3">المتجر</th>
                  <th className="p-3">الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((project) => {
                  const client = Array.isArray(project.clients)
                    ? project.clients[0]
                    : project.clients;

                  return (
                    <tr key={project.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">
                        {project.name}
                      </td>

                      <td className="p-3">
                        {client?.full_name || "—"}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {statusLabels[project.status] || project.status}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {formatDate(project.start_date)}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {formatDate(project.due_date)}
                      </td>

                      <td className="p-3">
                        {project.store_url ? (
                          <a
                            href={project.store_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600"
                          >
                            فتح المتجر
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(project)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700"
                          >
                            تعديل
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(project.id)}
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
