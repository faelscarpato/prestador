import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Search, MapPin, CheckCircle2, Sparkles, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PrestadorNow | Encontre Prestadores de Serviços e Vagas perto de você" },
      { name: "description", content: "Plataforma de prestadores de serviços, vagas de emprego e freelancers. Encontre profissionais verificados na sua cidade." },
      { property: "og:title", content: "PrestadorNow | Encontre profissionais perto de você" },
      { property: "og:description", content: "Plataforma de prestadores de serviços, vagas de emprego e freelancers verificados." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

function Home() {
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id, name, slug").order("name");
      return data ?? [];
    },
  });

  const [type, setType] = useState("prestadores");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [city, setCity] = useState("");

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (cat) params.set("cat", cat);
    if (city) params.set("city", city);
    window.location.href = `/${type}?${params.toString()}`;
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-brand-dark text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,107,43,0.15),_transparent_60%)]" />
        <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-40 text-center sm:px-6 md:pt-24 md:pb-52">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand/15 px-4 py-1.5 text-xs font-semibold text-brand ring-1 ring-brand/30">
            <Sparkles className="h-3.5 w-3.5" /> Plataforma de serviços #1 do Brasil
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            Encontre o profissional certo,<br className="hidden md:block" />
            <span className="text-brand"> na hora certa.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/70 sm:text-lg">
            Prestadores verificados, vagas reais e serviços freelancer em um só lugar.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/prestadores"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:brightness-110"
            >
              Buscar serviços <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/cadastro"
              className="rounded-lg border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              Cadastre-se — é simples
            </Link>
          </div>
        </div>
      </section>

      {/* SEARCH CARD floating */}
      <section className="relative -mt-28 px-4 md:-mt-32 md:px-6">
        <form
          onSubmit={onSearch}
          className="mx-auto grid max-w-5xl gap-3 rounded-2xl bg-card p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)] md:grid-cols-[1.4fr_1fr_1fr_1fr_auto] md:p-5"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="O que você procura?"
              className="h-12 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-12 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring"
          >
            <option value="prestadores">Prestadores</option>
            <option value="vagas">Vagas</option>
            <option value="freelancers">Freelancers</option>
          </select>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="h-12 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring"
          >
            <option value="">Categoria</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Cidade"
              className="h-12 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring"
            />
          </div>
          <button className="h-12 rounded-lg bg-brand px-6 text-sm font-semibold text-white shadow-md shadow-brand/30 transition hover:brightness-110">
            Buscar
          </button>
        </form>
      </section>

      {/* DESTAQUES */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold sm:text-3xl">Prestadores em destaque</h2>
          <Link to="/prestadores" className="text-sm font-semibold text-brand hover:underline">
            Ver todos →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card-pn card-pn-hover p-5">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-brand/30 to-brand-dark/20" />
                <div>
                  <div className="font-semibold">Em breve</div>
                  <div className="text-xs text-muted-foreground">Sua cidade</div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand">
                  <CheckCircle2 className="h-3 w-3" /> Verificado
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3 w-3 fill-warning text-warning" /> Novo
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="mx-auto mt-24 max-w-5xl px-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">Como funciona</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { n: 1, t: "Crie seu cadastro grátis", d: "Conta criada em menos de 2 minutos." },
            { n: 2, t: "Ative com o comprovante", d: "Envie o comprovante de pagamento pelo WhatsApp." },
            { n: 3, t: "Apareça na sua região", d: "Seu perfil fica visível para milhares de pessoas." },
          ].map((s) => (
            <div key={s.n} className="card-pn p-6 text-center">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-3xl font-extrabold text-brand">
                {s.n}
              </div>
              <h3 className="mt-4 font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-brand p-10 text-white md:p-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.18),_transparent_50%)]" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold leading-tight md:text-4xl">
                Pronto para começar a faturar mais?
              </h2>
              <p className="mt-2 max-w-lg text-white/90">
                Cadastre-se agora e tenha seu perfil aprovado em até 24 horas.
              </p>
            </div>
            <Link
              to="/cadastro"
              className="rounded-lg bg-brand-dark px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-125"
            >
              Cadastrar agora →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
