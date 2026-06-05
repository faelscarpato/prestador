import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// One-time idempotent admin seeder for engelabai@gmail.com.
// Disabled once an admin exists. Safe to leave deployed.
export const Route = createFileRoute("/api/public/seed-admin")({
  server: {
    handlers: {
      GET: async () => {
        const ADMIN_EMAIL = "engelabai@gmail.com";
        const ADMIN_PASSWORD = "Rs9546@Fael";

        // Bail if any admin role already exists
        const { count } = await supabaseAdmin
          .from("user_roles").select("*", { count: "exact", head: true }).eq("role", "admin");
        if ((count ?? 0) > 0) {
          return new Response(JSON.stringify({ ok: true, skipped: "admin already seeded" }), {
            headers: { "content-type": "application/json" },
          });
        }

        // Create or fetch the user
        let userId: string | null = null;
        const { data: created, error: cErr } = await supabaseAdmin.auth.admin.createUser({
          email: ADMIN_EMAIL,
          password: ADMIN_PASSWORD,
          email_confirm: true,
          user_metadata: { full_name: "Administrador" },
        });
        if (cErr && !/already/i.test(cErr.message)) {
          return new Response(JSON.stringify({ ok: false, error: cErr.message }), { status: 500 });
        }
        if (created?.user) userId = created.user.id;
        if (!userId) {
          // already exists — find via listUsers
          const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
          userId = list?.users.find((u) => u.email === ADMIN_EMAIL)?.id ?? null;
        }
        if (!userId) {
          return new Response(JSON.stringify({ ok: false, error: "user not resolved" }), { status: 500 });
        }

        await supabaseAdmin.from("profiles").upsert({
          id: userId, email: ADMIN_EMAIL, full_name: "Administrador", status: "active",
        });
        await supabaseAdmin.from("user_roles").insert({ user_id: userId, role: "admin" });

        return new Response(JSON.stringify({ ok: true, userId }), {
          headers: { "content-type": "application/json" },
        });
      },
    },
  },
});
