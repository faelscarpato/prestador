import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Building2, Globe, MapPin } from "lucide-react";

export const Route = createFileRoute("/empresa/$id")({
  loader: async ({ params }) => {
    const { data: empresa } = await supabase.from("empresas").select("*, profiles!inner(id, full_name, city, state, status)").eq("id", params.id).maybeSingle();
    if (!empresa || empresa.profiles.status !== "active") throw notFound();
    const { data: vagas } = await supabase.from("vagas").select("id, title, city, state, contract_type, salary_range, created_at").eq("empresa_id", params.id).eq("status", "active").order("created_at", { ascending: false });
    return { empresa, vagas: vagas ?? [] };
  },
  head: ({ loaderData }) => {
    const e = loaderData?.empresa; if (!e) return {};
    const title = `${e.razao_social} | PrestadorNow`;
    const desc = (e.description || `Conheça a ${e.razao_social} e suas vagas abertas.`).slice(0, 160);
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "profile" }, { property: "og:url", content: `/empresa/${e.id}` },
        ...(e.logo_url ? [{ property: "og:image", content: e.logo_url }] : []),
      ],
      links: [{ rel: "canonical", href: `/empresa/${e.id}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "Organization",
          name: e.razao_social, url: e.website || undefined, logo: e.logo_url || undefined,
          description: e.description || undefined,
          address: { "@type": "PostalAddress", addressLocality: e.profiles.city, addressRegion: e.profiles.state, addressCountry: "BR" },
        }),
      }],
    };
  },
  component: PerfilEmpresa,
});

function PerfilEmpresa() {
  const { empresa, vagas } = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="card-pn flex flex-col gap-4 p-6 md:flex-row md:items-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          {empresa.logo_url ? <img src={empresa.logo_url} alt={empresa.razao_social} className="h-full w-full rounded-2xl object-cover" /> : <Building2 className="h-10 w-10" />}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold md:text-3xl">{empresa.razao_social}</h1>
          <p className="text-muted-foreground">{empresa.sector || "Empresa"}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{empresa.profiles.city}/{empresa.profiles.state}</span>
            {empresa.website && <a href={empresa.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand hover:underline"><Globe className="h-4 w-4" />Site</a>}
          </div>
        </div>
      </div>
      {empresa.description && <p className="mt-6 whitespace-pre-line text-foreground/80">{empresa.description}</p>}
      <h2 className="mt-10 text-xl font-bold">Vagas abertas ({vagas.length})</h2>
      <div className="mt-3 space-y-3">
        {vagas.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma vaga aberta.</p> : vagas.map((v: any) => (
          <Link key={v.id} to="/vaga/$id" params={{ id: v.id }} className="card-pn card-pn-hover flex items-center justify-between p-4">
            <div>
              <div className="font-semibold">{v.title}</div>
              <div className="text-xs text-muted-foreground">{v.contract_type} · {v.city}/{v.state} {v.salary_range ? `· ${v.salary_range}` : ""}</div>
            </div>
            <span className="text-sm font-semibold text-brand">Ver vaga →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
