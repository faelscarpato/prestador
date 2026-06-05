// One-time admin seeder. Idempotent.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const ADMIN_EMAIL = "engelabai@gmail.com";
const ADMIN_PASSWORD = "Rs9546@Fael";

Deno.serve(async () => {
  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const sb = createClient(url, key, { auth: { persistSession: false } });

  const { count } = await sb.from("user_roles").select("*", { count: "exact", head: true }).eq("role", "admin");
  if ((count ?? 0) > 0) {
    return new Response(JSON.stringify({ ok: true, skipped: "admin already seeded" }), { headers: { "content-type": "application/json" } });
  }

  let userId: string | null = null;
  const { data: created, error: cErr } = await sb.auth.admin.createUser({
    email: ADMIN_EMAIL, password: ADMIN_PASSWORD, email_confirm: true,
    user_metadata: { full_name: "Administrador" },
  });
  if (cErr && !/already|registered/i.test(cErr.message)) {
    return new Response(JSON.stringify({ ok: false, error: cErr.message }), { status: 500 });
  }
  if (created?.user) userId = created.user.id;
  if (!userId) {
    const { data: list } = await sb.auth.admin.listUsers({ page: 1, perPage: 200 });
    userId = list?.users.find((u) => u.email === ADMIN_EMAIL)?.id ?? null;
  }
  if (!userId) return new Response(JSON.stringify({ ok: false, error: "user not resolved" }), { status: 500 });

  await sb.from("profiles").upsert({ id: userId, email: ADMIN_EMAIL, full_name: "Administrador", status: "active" });
  await sb.from("user_roles").insert({ user_id: userId, role: "admin" });

  return new Response(JSON.stringify({ ok: true, userId }), { headers: { "content-type": "application/json" } });
});
