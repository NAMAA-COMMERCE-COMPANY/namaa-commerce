
import { createClient } from "@/lib/supabase/server";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("projects")
    .select(`
      id,
      name,
      status,
      store_url,
      start_date,
      due_date,
      launched_at,
      clients (
        full_name,
        phone
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main dir="rtl">
        <h1 className="text-2xl font-bold text-navy">المشاريع</h1>
        <p className="mt-4 text-red-600">
          تعذر تحميل بيانات المشاريع.
        </p>
      </main>
    );
  }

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

  return (
    <main dir="rtl">
      <h1 className="text-2xl font-bold text-navy">المشاريع</h1>

      <p className="mt-1 text-sm text-navy/60">
        إدارة ومتابعة مشاريع العملاء
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-5 shadow-sm">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-navy/60">
              <th className="p-3">اسم المشروع</th>
              <th className="p-3">العميل</th>
              <th className="p-3">الحالة</th>
              <th className="p-3">تاريخ البدء</th>
              <th className="p-3">موعد التسليم</th>
              <th className="p-3">المتجر</th>
            </tr>
          </thead>

          <tbody>
            {projects?.map((project) => {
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

                  <td className="p-3">
                    {statusLabels[project.status] || project.status}
                  </td>

                  <td className="p-3">
                    {formatDate(project.start_date)}
                  </td>

                  <td className="p-3">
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
                </tr>
              );
            })}

            {projects?.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-navy/50">
                  لا توجد مشاريع حالياً.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
