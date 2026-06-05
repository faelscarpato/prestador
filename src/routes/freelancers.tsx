import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ListingFilters, type Filters } from "@/components/ListingFilters";
import { Lightbulb, MapPin, Calendar } from "lucide-react";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/freelancers")({
  head: () => ({
    meta: [
      { title: "Serviços Freelancer | PrestadorNow" },
      { name: "description", content: "Pedidos de projetos freelancer abertos. Encontre clientes ou publique seu projeto." },
      { property: "og:title", content: "Freelancers | PrestadorNow" },
      { property: "og:url", content: "/freelancers" },
    ],
    links: [{ rel: "canonical", href: "/freelancers" }],
  }),
  component: FreelancersList,
});

function FreelancersList() {
  const [f, setF] = useState<Filters>({ q: "", cat: "", city: "", state: "" });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"], queryFn: async () => (await supabase.from("categories").select("id,name,slug").order("name")).data ?? [],
  });
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["freelance", f],
    queryFn: async () => {
      let q = supabase.from("freelance_requests")
        .select("id, title, description, city, state, budget_range, deadline, created_at, category_id")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(50);
      if (f.q) q = q.ilike("title", `%${f.q}%`);
      if (f.cat) q = q.eq("category_id", f.cat);
      if (f.city) q = q.ilike("city", `%${f.city}%`);
      if (f.state) q = q.ilike("state", `%${f.state}%`);
      const { data } = await q;
      return data ?? [];
    },
  });
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Projetos Freelancer</h1>
          <p className="mt-1 text-muted-foreground">Pedidos de serviços abertos por clientes.</p>
        </div>
        <Link to="/cadastro" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Publicar projeto</Link>
      </header>
      <ListingFilters initial={f} categories={categories} onChange={setF} />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {isLoading ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="card-pn h-40 animate-pulse bg-muted/40" />) : items.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">Nenhum projeto aberto.</div>
        ) : items.map((p: any) => (
          <Link key={p.id} to="/freelance/$id" params={{ id: p.id }} className="card-pn card-pn-hover p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand"><Lightbulb className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  {p.budget_range && <span className="rounded-full bg-secondary px-2 py-0.5 font-semibold">{p.budget_range}</span>}
                  {p.city && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{p.city}/{p.state}</span>}
                  {p.deadline && <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />Até {fmtDate(p.deadline)}</span>}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
