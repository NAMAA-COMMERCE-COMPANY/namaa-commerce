
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireOwner() {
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

  return user;
}
