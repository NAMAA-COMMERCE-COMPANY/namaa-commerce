"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  name: string;
  clients:
    | {
        full_name: string;
        business_name: string | null;
      }
    | {
        full_name: string;
        business_name: string | null;
      }[]
    | null;
};

export default function StoreAccessPage() {
  const supabase = useMemo(() => createClient(), []);

  const [projects, setProjects] = useState<Project[]>([]);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("projects")
        .select("id, name, clients(full_name, business_name)")
        .order("created_at", { ascending: false });

      if (error) {
        setError("تعذر تحميل المشاريع.");
      } else {
        setProjects((data || []) as Project[]);
      }

      setLoading(false);
    }

    load();
  }, [supabase]);

  async function createLink(projectId: string) {
    setWorking(projectId);
    setError("");
    setMessage("");

    const { data, error } = await supabase.functions.invoke(
      "store-manager",
      {
        body: {
          action: "create_link",
          project_id: projectId,
        },
      }
    );

    if (error || !data?.token) {
      setError(
        data?.error ||
          "تعذر إنشاء رابط الإدارة. تأكد من تسجيل دخول المالك."
      );
    } else {
      const url = `${window.location.origin}/store/manage/${data.token}`;

      setLinks((current) => ({
        ...current,
        [projectId]: url,
      }));

      setMessage(
        "تم إنشاء رابط جديد. انسخه وأرسله إلى العميل، ولن يظهر المفتاح مرة أخرى."
      );
    }

    setWorking("");
  }

  async function revokeLink(projectId: string) {
    if (
      !window.confirm(
        "سيتم إيقاف الرابط الحالي فوراً. هل تريد المتابعة؟"
      )
    ) {
      return;
    }

    setWorking(projectId);
    setError("");
    setMessage("");

    const { data, error } = await supabase.functions.invoke(
      "store-manager",
      {
        body: {
          action: "revoke_link",
          project_id: projectId,
        },
      }
    );

    if (error || !data?.ok) {
      setError(data?.error || "تعذر إيقاف الرابط.");
    } else {
      setLinks((current) => {
        const next = { ...current };
        delete next[projectId];
        return next;
      });

      setMessage("تم إيقاف الرابط.");
    }

    setWorking("");
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("تم نسخ الرابط.");
    } catch {
      setError(
        "تعذر النسخ تلقائياً. اضغط مطولاً على الرابط وانسخه."
      );
    }
  }

  return (
    <main dir="rtl" className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-navy">
          روابط إدارة متاجر العملاء
        </h1>

        <p className="mt-2 text-sm text-navy/60">
          أنشئ رابطاً خاصاً لكل عميل أو أوقف رابطاً سابقاً.
        </p>
      </header>

      {message && (
        <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p>جارٍ تحميل المشاريع...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-center text-gray-500">
          لا توجد مشاريع بعد. أضف مشروعاً للعميل أولاً من صفحة المشاريع.
        </div>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => {
            const client = Array.isArray(project.clients)
              ? project.clients[0]
              : project.clients;

            return (
              <section
                key={project.id}
                className="space-y-3 rounded-2xl bg-white p-5 shadow-sm"
              >
                <div>
                  <h2 className="font-bold text-navy">
                    {project.name}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {client?.business_name ||
                      client?.full_name ||
                      "عميل"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={!!working}
                    onClick={() => createLink(project.id)}
                    className="rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {working === project.id
                      ? "جارٍ الإنشاء..."
                      : "إنشاء / تجديد رابط"}
                  </button>

                  <button
                    disabled={!!working}
                    onClick={() => revokeLink(project.id)}
                    className="rounded-xl border border-red-200 px-4 py-3 text-sm text-red-700 disabled:opacity-50"
                  >
                    إيقاف الرابط الحالي
                  </button>
                </div>

                {links[project.id] && (
                  <div className="space-y-2">
                    <input
                      readOnly
                      value={links[project.id]}
                      dir="ltr"
                      className="w-full rounded-lg border p-3 text-left text-sm"
                    />

                    <button
                      onClick={() =>
                        copyLink(links[project.id])
                      }
                      className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
                    >
                      نسخ رابط العميل
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
