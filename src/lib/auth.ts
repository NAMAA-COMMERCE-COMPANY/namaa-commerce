import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// getUser() يتحقق من الجلسة لدى خادم Supabase، ولا يكتفي بقراءة الكوكي.
// استدعِها في كل صفحة داخل /dashboard وكل Server Action لاحقًا.
export async function requireOwner() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();

  if (
    error ||
    !data.user ||
    !ownerEmail ||
    data.user.email?.toLowerCase() !== ownerEmail
  ) {
    redirect("/login");
  }
  return data.user;
}
