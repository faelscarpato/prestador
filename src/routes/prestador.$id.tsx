import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, MessageCircle, Star, CheckCircle2, Mail } from "lucide-react";
import { initials } from "@/lib/format";

export const Route = createFileRoute("/prestador/$id")({
  loader: async ({ params }) => {
    const { data: prof } = await supabase.from("profiles").select("id, full_name, avatar_url, cover_url, city, state, bio, phone_whatsapp, status, email").eq("id", params.id).eq("status", "active").maybeSingle();
    if (!prof) throw notFound();
    const { data: prestador } = await supabase.from("prestadores").select("*, categories(name, slug)").eq("user_id", params.id).maybeSingle();
    return { prof, prestador };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.prof; if (!p) return {};
    const title = `${p.full_name} — ${loaderData.prestador?.specialty || "Prestador"} | PrestadorNow`;
    const desc = (p.bio || `${p.full_name}, ${loaderData.prestador?.specialty || "prestador"} em ${p.city}/${p.state}.`).slice(0, 160);
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "profile" }, { property: "og:url", content: `/prestador/${p.id}` },
        ...(p.avatar_url ? [{ property: "og:image", content: p.avatar_url }] : []),
      ],
      links: [{ rel: "canonical", href: `/prestador/${p.id}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "Person",
          name: p.full_name, image: p.avatar_url || undefined,
          jobTitle: loaderData.prestador?.specialty,
          address: { "@type": "PostalAddress", addressLocality: p.city, addressRegion: p.state, addressCountry: "BR" },
          aggregateRating: loaderData.prestador?.rating_avg ? {
            "@type": "AggregateRating", ratingValue: loaderData.prestador.rating_avg, reviewCount: 1,
          } : undefined,
        }),
      }],
    };
  },
  component: PerfilPrestador,
});

function PerfilPrestador() {
  const { prof, prestador } = Route.useLoaderData();
  useQuery({
    queryKey: ["view-inc", prof.id], queryFn: async () => {
      if (prestador?.id) await supabase.from("prestadores").update({ total_views: (prestador.total_views || 0) + 1 }).eq("id", prestador.id);
      return true;
    },
  });
  const wa = prof.phone_whatsapp ? `https://wa.me/${prof.phone_whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${prof.full_name}! Vi seu perfil no PrestadorNow.`)}` : null;
  const services: any[] = Array.isArray(prestador?.services) ? prestador!.services as any[] : [];
  const gallery: string[] = prestador?.gallery_urls ?? [];

  return (
    <div>
      <div className="relative h-48 bg-gradient-to-br from-brand-dark via-brand-dark to-brand md:h-64">
        {prof.cover_url && <img src={prof.cover_url} alt="" className="h-full w-full object-cover opacity-70" />}
      </div>
      <div className="mx-auto -mt-16 max-w-5xl px-4 sm:px-6">
        <div className="card-pn flex flex-col gap-4 p-6 md:flex-row md:items-end">
          {prof.avatar_url ? <img src={prof.avatar_url} alt={prof.full_name} className="h-28 w-28 rounded-2xl border-4 border-card object-cover shadow-md" /> : (
            <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-card bg-brand/15 text-3xl font-bold text-brand shadow-md">{initials(prof.full_name)}</div>
          )}
          <div className="flex-1">
            <h1 className="text-2xl font-bold md:text-3xl">{prof.full_name}</h1>
            <p className="text-muted-foreground">{prestador?.specialty || "Prestador"}{prestador?.categories?.name ? ` · ${prestador.categories.name}` : ""}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{prof.city}/{prof.state}</span>
              <span className="inline-flex items-center gap-1 text-success font-semibold"><CheckCircle2 className="h-4 w-4" /> Verificado</span>
              {prestador?.rating_avg ? <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-warning text-warning" />{Number(prestador.rating_avg).toFixed(1)}</span> : null}
            </div>
          </div>
          <div className="flex gap-2">
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-success px-5 py-2.5 text-sm font-semibold text-white"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
            <a href={`mailto:${prof.email}`} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold"><Mail className="h-4 w-4" /></a>
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <section className="card-pn p-6">
              <h2 className="text-lg font-bold">Sobre</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-foreground/80">{prof.bio || "Sem descrição."}</p>
            </section>
            <section className="card-pn p-6">
              <h2 className="text-lg font-bold">Portfólio</h2>
              {gallery.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Galeria vazia.</p> : (
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {gallery.map((u, i) => (
                    <img key={i} src={u} alt={`${prof.full_name} portfólio ${i + 1} em ${prof.city}`} className="aspect-square w-full rounded-xl object-cover" loading="lazy" />
                  ))}
                </div>
              )}
            </section>
          </div>
          <aside className="space-y-4">
            <section className="card-pn p-6">
              <h2 className="text-lg font-bold">Serviços</h2>
              {services.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Sem serviços cadastrados.</p> : (
                <ul className="mt-3 space-y-2 text-sm">
                  {services.map((s, i) => (
                    <li key={i} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <span>{s.name || s.title}</span>
                      {s.price && <span className="font-semibold text-brand">{s.price}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
