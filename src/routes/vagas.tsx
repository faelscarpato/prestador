import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ListingFilters, type Filters } from "@/components/ListingFilters";
import { Briefcase, MapPin, Building2 } from "lucide-react";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/vagas")({
  head: () => ({
    meta: [
      { title: "Vagas de Emprego | PrestadorNow" },
      { name: "description", content: "Vagas CLT, PJ, estágio e temporárias. Encontre oportunidades reais perto de você." },
      { property: "og:title", content: "Vagas | PrestadorNow" },
      { property: "og:url", content: "/vagas" },
    ],
    links: [{ rel: "canonical", href: "/vagas" }],
  }),
  component: VagasList,
});

function VagasList() {
  const [f, setF] = useState<Filters>({ q: "", cat: "", city: "", state: "" });
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["vagas", f],
    queryFn: async () => {
      let q = supabase.from("vagas")
        .select("id, title, description, city, state, salary_range, contract_type, is_featured, created_at, empresa_id, empresas(id, razao_social, logo_url, sector)")
        .eq("status", "active")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(50);
      if (f.q) q = q.ilike("title", `%${f.q}%`);
      if (f.city) q = q.ilike("city", `%${f.city}%`);
      if (f.state) q = q.ilike("state", `%${f.state}%`);
      const { data } = await q;
      return data ?? [];
    },
  });
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5">
        <h1 className="text-3xl font-bold">Vagas de Emprego</h1>
        <p className="mt-1 text-muted-foreground">Oportunidades publicadas por empresas verificadas.</p>
      </header>
      <ListingFilters initial={f} categories={[]} onChange={setF} />
      <div className="mt-6 space-y-3">
        {isLoading ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="card-pn h-28 animate-pulse bg-muted/40" />) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">Nenhuma vaga aberta no momento.</div>
        ) : items.map((v: any) => (
          <Link key={v.id} to="/vaga/$id" params={{ id: v.id }} className="card-pn card-pn-hover flex flex-wrap items-start gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
              {v.empresas?.logo_url ? <img src={v.empresas.logo_url} alt={v.empresas.razao_social} className="h-full w-full rounded-xl object-cover" /> : <Building2 className="h-6 w-6" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold">{v.title}</h3>
                {v.is_featured && <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-bold uppercase text-warning">Destaque</span>}
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase text-foreground/70">{v.contract_type}</span>
              </div>
              <div className="mt-1 text-sm text-muted-foreground">{v.empresas?.razao_social || "Empresa"}</div>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{v.city || "—"}{v.state ? `/${v.state}` : ""}</span>
                {v.salary_range && <span className="inline-flex items-center gap-1"><Briefcase className="h-3 w-3" />{v.salary_range}</span>}
                <span>Publicada {fmtDate(v.created_at)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
