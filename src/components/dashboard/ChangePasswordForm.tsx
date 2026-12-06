
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ChangePasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    if (password.length < 8) {
      setIsError(true);
      setMessage("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.");
      return;
    }

    if (password !== confirmPassword) {
      setIsError(true);
      setMessage("كلمتا المرور غير متطابقتين.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setIsError(true);
        setMessage("تعذر تغيير كلمة المرور. حاول مرة أخرى.");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setMessage("تم تغيير كلمة المرور بنجاح.");
    } catch {
      setIsError(true);
      setMessage("حدث خطأ في الاتصال. تحقق من الإنترنت وحاول مجدداً.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-2xl bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-bold text-navy">
        تغيير كلمة المرور
      </h2>

      <div>
        <label className="mb-2 block text-sm font-medium text-navy">
          كلمة المرور الجديدة
        </label>
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-500"
          dir="ltr"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-navy">
          تأكيد كلمة المرور الجديدة
        </label>
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-blue-500"
          dir="ltr"
        />
      </div>

      {message && (
        <p
          role={isError ? "alert" : "status"}
          className={`text-sm ${isError ? "text-red-600" : "text-green-600"}`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-navy px-5 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "جارٍ تغيير كلمة المرور..." : "تغيير كلمة المرور"}
      </button>
    </form>
  );
}
