import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, Calendar, Lightbulb } from "lucide-react";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/freelance/$id")({
  loader: async ({ params }) => {
    const { data } = await supabase.from("freelance_requests").select("*, categories(name), profiles!inner(id, full_name, status)").eq("id", params.id).maybeSingle();
    if (!data || data.status !== "active") throw notFound();
    return { req: data };
  },
  head: ({ loaderData }) => {
    const r = loaderData?.req; if (!r) return {};
    const title = `${r.title} | PrestadorNow`;
    return {
      meta: [
        { title }, { name: "description", content: (r.description || "").slice(0, 160) },
        { property: "og:title", content: title },
        { property: "og:url", content: `/freelance/${r.id}` },
      ],
      links: [{ rel: "canonical", href: `/freelance/${r.id}` }],
    };
  },
  component: FreelanceDetail,
});

function FreelanceDetail() {
  const { req } = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/freelancers" className="text-sm text-muted-foreground hover:text-foreground">← Voltar</Link>
      <div className="card-pn mt-3 p-6 md:p-8">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand"><Lightbulb className="h-6 w-6" /></div>
          <div>
            <h1 className="text-2xl font-bold">{req.title}</h1>
            <p className="text-sm text-muted-foreground">{req.categories?.name || "Projeto"} · por {req.profiles.full_name}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          {req.budget_range && <span className="rounded-full bg-brand/10 px-3 py-1 font-semibold text-brand">{req.budget_range}</span>}
          {req.city && <span className="inline-flex items-center gap-1 text-muted-foreground"><MapPin className="h-4 w-4" />{req.city}/{req.state}</span>}
          {req.deadline && <span className="inline-flex items-center gap-1 text-muted-foreground"><Calendar className="h-4 w-4" />Até {fmtDate(req.deadline)}</span>}
        </div>
        <p className="mt-6 whitespace-pre-line text-foreground/80">{req.description}</p>
        <div className="mt-8 rounded-xl bg-secondary p-5 text-sm">
          Faça login com sua conta de prestador para enviar uma proposta a este cliente.
        </div>
      </div>
    </div>
  );
}
