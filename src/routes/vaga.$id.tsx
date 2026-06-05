import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Building2, MapPin, Briefcase, Calendar } from "lucide-react";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/vaga/$id")({
  loader: async ({ params }) => {
    const { data: vaga } = await supabase.from("vagas").select("*, empresas(id, razao_social, logo_url, sector, profiles!inner(status))").eq("id", params.id).maybeSingle();
    if (!vaga || vaga.empresas?.profiles?.status !== "active" || vaga.status !== "active") throw notFound();
    return { vaga };
  },
  head: ({ loaderData }) => {
    const v = loaderData?.vaga; if (!v) return {};
    const title = `${v.title} — ${v.empresas?.razao_social} | PrestadorNow`;
    const desc = (v.description || "").slice(0, 160);
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "article" }, { property: "og:url", content: `/vaga/${v.id}` },
      ],
      links: [{ rel: "canonical", href: `/vaga/${v.id}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "JobPosting",
          title: v.title, description: v.description, datePosted: v.created_at,
          validThrough: v.expires_at || undefined,
          employmentType: v.contract_type,
          hiringOrganization: { "@type": "Organization", name: v.empresas?.razao_social, logo: v.empresas?.logo_url },
          jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: v.city, addressRegion: v.state, addressCountry: "BR" } },
        }),
      }],
    };
  },
  component: VagaDetail,
});

function VagaDetail() {
  const { vaga } = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link to="/vagas" className="text-sm text-muted-foreground hover:text-foreground">← Voltar para vagas</Link>
      <div className="card-pn mt-3 p-6 md:p-8">
        <div className="flex flex-wrap items-start gap-4">
          <Link to="/empresa/$id" params={{ id: vaga.empresas.id }} className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand/10 text-brand">
            {vaga.empresas?.logo_url ? <img src={vaga.empresas.logo_url} alt={vaga.empresas.razao_social} className="h-full w-full rounded-xl object-cover" /> : <Building2 className="h-7 w-7" />}
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold md:text-3xl">{vaga.title}</h1>
            <Link to="/empresa/$id" params={{ id: vaga.empresas.id }} className="text-brand hover:underline">{vaga.empresas?.razao_social}</Link>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold uppercase">{vaga.contract_type}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{vaga.city}/{vaga.state}</span>
              {vaga.salary_range && <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" />{vaga.salary_range}</span>}
              <span className="inline-flex items-center gap-1"><Calendar className="h-4 w-4" />Publicada {fmtDate(vaga.created_at)}</span>
            </div>
          </div>
        </div>
        <section className="mt-6">
          <h2 className="text-lg font-bold">Descrição</h2>
          <p className="mt-2 whitespace-pre-line text-foreground/80">{vaga.description}</p>
        </section>
        {vaga.requirements && (
          <section className="mt-6">
            <h2 className="text-lg font-bold">Requisitos</h2>
            <p className="mt-2 whitespace-pre-line text-foreground/80">{vaga.requirements}</p>
          </section>
        )}
        <div className="mt-8 rounded-xl bg-secondary p-5 text-sm">
          Para se candidatar, entre em contato direto com a empresa pelo perfil.
        </div>
      </div>
    </div>
  );
}
