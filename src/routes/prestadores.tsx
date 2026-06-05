import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ListingFilters, type Filters } from "@/components/ListingFilters";
import { initials } from "@/lib/format";
import { Star, MapPin, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/prestadores")({
  head: () => ({
    meta: [
      { title: "Prestadores de Serviços | PrestadorNow" },
      { name: "description", content: "Encontre prestadores de serviços verificados na sua cidade. Compare especialidades, portfólio e avaliações." },
      { property: "og:title", content: "Prestadores | PrestadorNow" },
      { property: "og:description", content: "Profissionais verificados perto de você." },
      { property: "og:url", content: "/prestadores" },
    ],
    links: [{ rel: "canonical", href: "/prestadores" }],
  }),
  component: PrestadoresList,
});

function PrestadoresList() {
  const [f, setF] = useState<Filters>({ q: "", cat: "", city: "", state: "" });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("id,name,slug").order("name")).data ?? [],
  });
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["prestadores", f],
    queryFn: async () => {
      let q = supabase
        .from("prestadores")
        .select("id, user_id, specialty, services, gallery_urls, rating_avg, is_featured, total_views, category_id, profiles!inner(id, full_name, avatar_url, city, state, status, bio)")
        .eq("profiles.status", "active")
        .order("is_featured", { ascending: false })
        .order("rating_avg", { ascending: false })
        .limit(48);
      if (f.cat) q = q.eq("category_id", f.cat);
      if (f.city) q = q.ilike("profiles.city", `%${f.city}%`);
      if (f.state) q = q.ilike("profiles.state", `%${f.state}%`);
      if (f.q) q = q.or(`specialty.ilike.%${f.q}%`);
      const { data } = await q;
      return data ?? [];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5">
        <h1 className="text-3xl font-bold">Prestadores de Serviços</h1>
        <p className="mt-1 text-muted-foreground">Profissionais verificados perto de você.</p>
      </header>
      <ListingFilters initial={f} categories={categories} onChange={setF} />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading ? Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card-pn h-56 animate-pulse bg-muted/40" />
        )) : items.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">Nenhum prestador encontrado.</div>
        ) : items.map((p: any) => (
          <Link key={p.id} to="/prestador/$id" params={{ id: p.user_id }} className="card-pn card-pn-hover overflow-hidden">
            <div className="relative h-32 bg-gradient-to-br from-brand/30 via-brand/10 to-brand-dark/20">
              {p.gallery_urls?.[0] && <img src={p.gallery_urls[0]} alt={p.profiles.full_name + " " + (p.specialty || "")} className="h-full w-full object-cover" loading="lazy" />}
              {p.is_featured && <span className="absolute right-2 top-2 rounded-full bg-warning px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">Destaque</span>}
            </div>
            <div className="p-4">
              <div className="flex items-center gap-3">
                {p.profiles.avatar_url ? <img src={p.profiles.avatar_url} alt={p.profiles.full_name} className="h-11 w-11 rounded-full object-cover" /> : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">{initials(p.profiles.full_name)}</div>
                )}
                <div className="min-w-0">
                  <div className="truncate font-semibold">{p.profiles.full_name}</div>
                  <div className="truncate text-xs text-muted-foreground">{p.specialty || "Prestador"}</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{p.profiles.city || "—"}{p.profiles.state ? `/${p.profiles.state}` : ""}</span>
                <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" />{Number(p.rating_avg || 0).toFixed(1)}</span>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-success"><CheckCircle2 className="h-3 w-3" /> Verificado</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
