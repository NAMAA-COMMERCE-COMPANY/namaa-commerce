"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Client = {
  id: string;
  full_name: string;
};

type Order = {
  id: string;
  client_id: string;
  total_iqd: number;
};

type Project = {
  id: string;
  client_id: string;
  order_id: string | null;
  name: string;
};

type Payment = {
  id: string;
  client_id: string;
  order_id: string | null;
  project_id: string | null;
  amount_iqd: number;
  method: string;
  status: string;
  paid_at: string | null;
  reference: string | null;
  notes: string | null;
  created_at: string;
  clients: Client | Client[] | null;
  projects: Project | Project[] | null;
};

const emptyForm = {
  client_id: "",
  order_id: "",
  project_id: "",
  amount_iqd: "",
  method: "cash",
  status: "pending",
  paid_at: "",
  reference: "",
  notes: "",
};

const statusLabels: Record<string, string> = {
  pending: "قيد الانتظار",
  paid: "مدفوع",
  refunded: "مسترد",
  failed: "فشل",
};

const methodLabels: Record<string, string> = {
  cash: "نقداً",
  bank_transfer: "تحويل مصرفي",
  mobile_wallet: "محفظة إلكترونية",
  card: "بطاقة",
  other: "أخرى",
};

const numberFormat = new Intl.NumberFormat("ar-IQ");

const formatDate = (date: string | null) =>
  date ? new Date(date).toLocaleDateString("ar-IQ") : "—";

export default function PaymentsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadData() {
    setLoading(true);

    const [paymentsResult, clientsResult, ordersResult, projectsResult] =
      await Promise.all([
        supabase
          .from("payments")
          .select(`
            id,
            client_id,
            order_id,
            project_id,
            amount_iqd,
            method,
            status,
            paid_at,
            reference,
            notes,
            created_at,
            clients (id, full_name),
            projects (id, client_id, order_id, name)
          `)
          .order("created_at", { ascending: false }),

        supabase
          .from("clients")
          .select("id, full_name")
          .order("full_name"),

        supabase
          .from("orders")
          .select("id, client_id, total_iqd")
          .order("created_at", { ascending: false }),

        supabase
          .from("projects")
          .select("id, client_id, order_id, name")
          .order("created_at", { ascending: false }),
      ]);

    if (
      paymentsResult.error ||
      clientsResult.error ||
      ordersResult.error ||
      projectsResult.error
    ) {
      setErrorMessage("تعذر تحميل بيانات المدفوعات أو البيانات المرتبطة بها.");
    } else {
      setPayments((paymentsResult.data || []) as Payment[]);
      setClients((clientsResult.data || []) as Client[]);
      setOrders((ordersResult.data || []) as Order[]);
      setProjects((projectsResult.data || []) as Project[]);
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
      ...(name === "client_id"
        ? { order_id: "", project_id: "" }
        : name === "order_id"
          ? { project_id: "" }
          : {}),
    }));
  }

  const availableOrders = orders.filter(
    (order) => order.client_id === form.client_id
  );

  const availableProjects = projects.filter(
    (project) =>
      project.client_id === form.client_id &&
      (!form.order_id ||
        !project.order_id ||
        project.order_id === form.order_id)
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !form.client_id ||
      !form.amount_iqd ||
      Number(form.amount_iqd) <= 0
    ) {
      setErrorMessage("يرجى اختيار العميل وإدخال مبلغ صحيح.");
      return;
    }

    const selectedOrder = form.order_id
      ? orders.find((order) => order.id === form.order_id)
      : null;

    const selectedProject = form.project_id
      ? projects.find((project) => project.id === form.project_id)
      : null;

    if (form.order_id && selectedOrder?.client_id !== form.client_id) {
      setErrorMessage("الطلب المحدد لا يتبع العميل المختار.");
      return;
    }

    if (form.project_id && selectedProject?.client_id !== form.client_id) {
      setErrorMessage("المشروع المحدد لا يتبع العميل المختار.");
      return;
    }

    if (
      form.order_id &&
      selectedProject?.order_id &&
      selectedProject.order_id !== form.order_id
    ) {
      setErrorMessage(
        "المشروع المحدد مرتبط بطلب مختلف. اختر الطلب المرتبط بالمشروع."
      );
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const paymentDate =
      form.paid_at
        ? new Date(`${form.paid_at}T00:00:00`).toISOString()
        : null;

    const payload = {
      client_id: form.client_id,
      order_id: form.order_id || null,
      project_id: form.project_id || null,
      amount_iqd: Number(form.amount_iqd),
      method: form.method,
      status: form.status,
      paid_at:
        form.status === "paid"
          ? paymentDate || new Date().toISOString()
          : form.status === "refunded" && editingId
            ? paymentDate
            : null,
      reference: form.reference.trim() || null,
      notes: form.notes.trim() || null,
    };

    const { error } = editingId
      ? await supabase
          .from("payments")
          .update(payload)
          .eq("id", editingId)
      : await supabase.from("payments").insert(payload);

    if (error) {
      setErrorMessage("تعذر حفظ الدفعة. تحقق من البيانات وحاول مرة أخرى.");
    } else {
      setMessage(
        editingId ? "تم تحديث الدفعة بنجاح." : "تمت إضافة الدفعة بنجاح."
      );
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    }

    setSaving(false);
  }

  function handleEdit(payment: Payment) {
    setForm({
      client_id: payment.client_id,
      order_id: payment.order_id || "",
      project_id: payment.project_id || "",
      amount_iqd: String(payment.amount_iqd),
      method: payment.method,
      status: payment.status,
      paid_at: payment.paid_at
        ? payment.paid_at.slice(0, 10)
        : "",
      reference: payment.reference || "",
      notes: payment.notes || "",
    });

    setEditingId(payment.id);
    setMessage("");
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!window.confirm("هل أنت متأكد من حذف هذه الدفعة؟")) return;

    setMessage("");
    setErrorMessage("");

    const { error } = await supabase
      .from("payments")
      .delete()
      .eq("id", id);

    if (error) {
      setErrorMessage("تعذر حذف الدفعة. حاول مرة أخرى.");
    } else {
      setMessage("تم حذف الدفعة بنجاح.");
      await loadData();
    }
  }

  const totalPaid = payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + Number(payment.amount_iqd), 0);

  const totalRefunded = payments
    .filter((payment) => payment.status === "refunded")
    .reduce((sum, payment) => sum + Number(payment.amount_iqd), 0);

  const totalNet = totalPaid - totalRefunded;

  const totalPending = payments
    .filter((payment) => payment.status === "pending")
    .reduce((sum, payment) => sum + Number(payment.amount_iqd), 0);

  return (
    <main dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">المدفوعات</h1>
        <p className="mt-1 text-sm text-navy/60">
          إنشاء وإدارة ومتابعة المدفوعات المالية
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-navy/60">إجمالي المدفوعات المستلمة</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {numberFormat.format(totalPaid)} د.ع
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-navy/60">
            صافي الإيرادات بعد الاسترداد
          </p>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {numberFormat.format(totalNet)} د.ع
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-navy/60">إجمالي المدفوعات المعلقة</p>
          <p className="mt-2 text-2xl font-bold text-orange-600">
            {numberFormat.format(totalPending)} د.ع
          </p>
        </div>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-navy">
          {editingId ? "تعديل الدفعة" : "إضافة دفعة جديدة"}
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
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                الطلب المرتبط (اختياري)
              </label>
              <select
                name="order_id"
                value={form.order_id}
                onChange={handleChange}
                disabled={!form.client_id}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy disabled:bg-gray-100"
              >
                <option value="">بدون طلب مرتبط</option>
                {availableOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {numberFormat.format(Number(order.total_iqd))} د.ع
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                المشروع المرتبط (اختياري)
              </label>
              <select
                name="project_id"
                value={form.project_id}
                onChange={handleChange}
                disabled={!form.client_id}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy disabled:bg-gray-100"
              >
                <option value="">بدون مشروع مرتبط</option>
                {availableProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                المبلغ بالدينار العراقي *
              </label>
              <input
                type="number"
                name="amount_iqd"
                value={form.amount_iqd}
                onChange={handleChange}
                min="1"
                step="1"
                required
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
                placeholder="مثلاً 250000"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                طريقة الدفع
              </label>
              <select
                name="method"
                value={form.method}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy"
              >
                <option value="cash">نقداً</option>
                <option value="bank_transfer">تحويل مصرفي</option>
                <option value="mobile_wallet">محفظة إلكترونية</option>
                <option value="card">بطاقة</option>
                <option value="other">أخرى</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                حالة الدفع
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-navy"
              >
                <option value="pending">قيد الانتظار</option>
                <option value="paid">مدفوع</option>
                <option value="refunded">مسترد</option>
                <option value="failed">فشل</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                تاريخ الدفع
              </label>
              <input
                type="date"
                name="paid_at"
                value={form.paid_at}
                onChange={handleChange}
                disabled={form.status !== "paid"}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                رقم المرجع
              </label>
              <input
                name="reference"
                value={form.reference}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-navy"
                placeholder="رقم الحوالة أو الإيصال"
              />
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
              placeholder="ملاحظات إضافية..."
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
                  : "إضافة الدفعة"}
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
          سجل المدفوعات ({payments.length})
        </h2>

        {loading ? (
          <p className="py-8 text-center text-navy/60">
            جارٍ تحميل المدفوعات...
          </p>
        ) : payments.length === 0 ? (
          <p className="py-8 text-center text-navy/50">
            لا توجد مدفوعات حالياً.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b text-navy/60">
                  <th className="p-3">العميل</th>
                  <th className="p-3">المشروع</th>
                  <th className="p-3">المبلغ</th>
                  <th className="p-3">طريقة الدفع</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">تاريخ الدفع</th>
                  <th className="p-3">رقم المرجع</th>
                  <th className="p-3">الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => {
                  const client = Array.isArray(payment.clients)
                    ? payment.clients[0]
                    : payment.clients;

                  const project = Array.isArray(payment.projects)
                    ? payment.projects[0]
                    : payment.projects;

                  return (
                    <tr key={payment.id} className="border-b last:border-0">
                      <td className="p-3">
                        {client?.full_name || "—"}
                      </td>

                      <td className="p-3">
                        {project?.name || "—"}
                      </td>

                      <td className="p-3 font-medium whitespace-nowrap">
                        {numberFormat.format(Number(payment.amount_iqd))} د.ع
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {methodLabels[payment.method] || payment.method}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {statusLabels[payment.status] || payment.status}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {formatDate(payment.paid_at)}
                      </td>

                      <td className="p-3">
                        {payment.reference || "—"}
                      </td>

                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(payment)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700"
                          >
                            تعديل
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(payment.id)}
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
