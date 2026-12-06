"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type StoreRequest = {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  business_name: string;
  business_type: string | null;
  city: string | null;
  message: string | null;
  status: string;
  owner_notes: string | null;
  created_at: string;
  packages: { name: string } | { name: string }[] | null;
};

const statusLabels: Record<string, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  converted: "تحول إلى عميل",
  rejected: "مرفوض",
};

export default function StoreRequestsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [requests, setRequests] = useState<StoreRequest[]>([]);
  const [selected, setSelected] = useState<StoreRequest | null>(null);
  const [status, setStatus] = useState("new");
  const [ownerNotes, setOwnerNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadRequests() {
      const { data, error } = await supabase
        .from("store_requests")
        .select(`
          id,
          full_name,
          phone,
          email,
          business_name,
          business_type,
          city,
          message,
          status,
          owner_notes,
          created_at,
          packages (
            name
          )
        `)
        .order("created_at", { ascending: false });

      if (error) {
        setErrorMessage("تعذر تحميل طلبات المتاجر.");
      } else {
        setRequests((data || []) as StoreRequest[]);
      }

      setLoading(false);
    }

    loadRequests();
  }, [supabase]);

  function openDetails(request: StoreRequest) {
    setSelected(request);
    setStatus(request.status);
    setOwnerNotes(request.owner_notes || "");
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function saveChanges() {
    if (!selected) return;

async function saveChanges() {
    if (!selected) return;

    if (status === "converted" && selected.status !== "converted") {
      setErrorMessage(
        "لا يمكن تحويل الطلب يدوياً. استخدم زر تحويل إلى عميل وإنشاء طلب."
      );
      return;
    }
    
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const { data, error } = await supabase
        .from("store_requests")
        .update({
          status,
          owner_notes: ownerNotes.trim() || null,
        })
        .eq("id", selected.id)
        .select()
        .single();

      if (error) throw error;

      const updatedRequest = {
        ...selected,
        status: data.status,
        owner_notes: data.owner_notes,
      };

      setRequests((current) =>
        current.map((request) =>
          request.id === selected.id ? updatedRequest : request
        )
      );

      setSelected(updatedRequest);
      setStatus(updatedRequest.status);
      setSuccessMessage("تم حفظ التعديلات بنجاح.");
    } catch {
      setErrorMessage("تعذر حفظ التعديلات. حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  async function convertToClient() {
    if (!selected || selected.status === "rejected") return;

    const confirmed = window.confirm(
      "سيتم إنشاء عميل جديد وطلب مرتبط به اعتماداً على بيانات هذا الطلب. هل تريد المتابعة؟"
    );

    if (!confirmed) return;

    setConverting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const { data, error } = await supabase.rpc(
        "convert_store_request_to_client_order",
        {
          p_request_id: selected.id,
        }
      );

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error("لم يتم إرجاع بيانات العميل والطلب.");
      }

      const updatedRequest = {
        ...selected,
        status: "converted",
      };

      setRequests((current) =>
        current.map((request) =>
          request.id === selected.id ? updatedRequest : request
        )
      );

      setSelected(updatedRequest);
      setStatus("converted");

      setSuccessMessage(
        "تم تحويل الطلب بنجاح. أُضيف العميل إلى صفحة العملاء والطلب إلى صفحة الطلبات."
      );
    } catch (error) {
      console.error("Store request conversion error:", error);
      setErrorMessage(
        "تعذر تحويل الطلب. تأكد من اتصالك وحاول مرة أخرى."
      );
    } finally {
      setConverting(false);
    }
  }

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">
        طلبات المتاجر
      </h1>

      <p className="mt-1 text-sm text-navy/60">
        عرض وإدارة طلبات إنشاء المتاجر الإلكترونية
      </p>

      {errorMessage && !selected && (
        <p className="mt-4 rounded-xl bg-red-50 p-4 text-red-600">
          {errorMessage}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-navy/60">جاري تحميل الطلبات...</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-5 shadow-sm">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b text-navy/60">
                <th className="p-3">الاسم</th>
                <th className="p-3">الهاتف</th>
                <th className="p-3">النشاط التجاري</th>
                <th className="p-3">المدينة</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">التاريخ</th>
                <th className="p-3">التفاصيل</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((request) => (
                <tr key={request.id} className="border-b last:border-0">
                  <td className="p-3">
                    <div className="font-medium">
                      {request.full_name}
                    </div>
                    <div className="text-xs text-navy/50">
                      {request.business_name}
                    </div>
                  </td>

                  <td className="p-3" dir="ltr">
                    {request.phone}
                  </td>

                  <td className="p-3">
                    {request.business_type || "—"}
                  </td>

                  <td className="p-3">
                    {request.city || "—"}
                  </td>

                  <td className="p-3">
                    {statusLabels[request.status] || request.status}
                  </td>

                  <td className="p-3">
                    {new Date(request.created_at).toLocaleDateString("ar-IQ")}
                  </td>

                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => openDetails(request)}
                      className="rounded-lg bg-navy px-3 py-2 text-white hover:bg-navy/90"
                    >
                      فتح
                    </button>
                  </td>
                </tr>
              ))}

              {requests.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-navy/50">
                    لا توجد طلبات متاجر حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-navy">
              تفاصيل الطلب
            </h2>

            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              إغلاق
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-navy/50">اسم العميل</p>
              <p className="font-medium">{selected.full_name}</p>
            </div>

            <div>
              <p className="text-sm text-navy/50">اسم النشاط التجاري</p>
              <p className="font-medium">{selected.business_name}</p>
            </div>

            <div>
              <p className="text-sm text-navy/50">رقم الهاتف</p>
              <p dir="ltr" className="text-right font-medium">
                {selected.phone}
              </p>
            </div>

            <div>
              <p className="text-sm text-navy/50">البريد الإلكتروني</p>
              <p className="font-medium">{selected.email || "—"}</p>
            </div>

            <div>
              <p className="text-sm text-navy/50">نوع النشاط</p>
              <p className="font-medium">{selected.business_type || "—"}</p>
            </div>

            <div>
              <p className="text-sm text-navy/50">المدينة</p>
              <p className="font-medium">{selected.city || "—"}</p>
            </div>

            <div>
              <p className="text-sm text-navy/50">الباقة المطلوبة</p>
              <p className="font-medium">
                {Array.isArray(selected.packages)
                  ? selected.packages[0]?.name || "—"
                  : selected.packages?.name || "—"}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-sm text-navy/50">رسالة العميل</p>
            <p className="mt-1 whitespace-pre-wrap rounded-xl bg-gray-50 p-3">
              {selected.message || "لا توجد رسالة."}
            </p>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium">
              حالة الطلب
            </label>

            <select
              value={status}
              disabled={selected.status === "converted"}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-xl border p-3 outline-none focus:border-navy disabled:bg-gray-100"
            >
              <option value="new">جديد</option>
              <option value="contacted">تم التواصل</option>
              <option value="converted">تحول إلى عميل</option>
              <option value="rejected">مرفوض</option>
            </select>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium">
              ملاحظات الإدارة
            </label>

            <textarea
              value={ownerNotes}
              onChange={(event) => setOwnerNotes(event.target.value)}
              rows={4}
              placeholder="اكتب ملاحظاتك حول هذا الطلب..."
              className="w-full rounded-xl border p-3 outline-none focus:border-navy"
            />
          </div>

          {errorMessage && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {successMessage}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={saveChanges}
              disabled={saving || converting}
              className="rounded-xl bg-navy px-6 py-3 font-medium text-white hover:bg-navy/90 disabled:opacity-50"
            >
              {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
            </button>

            {selected.status !== "rejected" && (
              <button
                type="button"
                onClick={convertToClient}
                disabled={saving || converting}
                className="rounded-xl bg-green-700 px-6 py-3 font-medium text-white hover:bg-green-800 disabled:opacity-50"
              >
                {converting
                  ? "جاري إنشاء العميل والطلب..."
                  : selected.status === "converted"
                    ? "التحقق من العميل والطلب"
                    : "تحويل إلى عميل وإنشاء طلب"}
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
