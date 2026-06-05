import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { whatsappPaymentLink, PLANS, type AccountType } from "@/lib/constants";
import { MessageCircle, LogOut, Eye, Star, Users, Briefcase, Lightbulb, Plus, Trash2, Image as ImgIcon, Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Meu Painel | PrestadorNow" }] }),
  component: Dashboard,
});

function Dashboard() {
  const qc = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null)); }, []);

  const { data: profile } = useQuery({
    queryKey: ["my-profile", userId], enabled: !!userId,
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId!).maybeSingle()).data,
  });

  const signOut = async () => { await supabase.auth.signOut(); toast.success("Sessão encerrada."); window.location.href = "/"; };

  if (!profile) return <div className="mx-auto max-w-5xl px-4 py-12 text-muted-foreground">Carregando…</div>;
  const status = profile.status as string;
  const statusInfo: Record<string, { label: string; cls: string }> = {
    pending_payment: { label: "Aguardando pagamento", cls: "bg-warning/15 text-warning" },
    pending_approval: { label: "Em análise", cls: "bg-warning/15 text-warning" },
    active: { label: "Ativo", cls: "bg-success/15 text-success" },
    suspended: { label: "Suspenso", cls: "bg-danger/15 text-danger" },
    expired: { label: "Expirado", cls: "bg-muted text-muted-foreground" },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Olá, {profile.full_name || "👋"}</h1>
          <div className="mt-1 flex items-center gap-2">
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusInfo[status]?.cls}`}>{statusInfo[status]?.label || status}</span>
            <span className="text-xs text-muted-foreground">{profile.type ? PLANS[profile.type as AccountType]?.label : "Conta nova"}</span>
          </div>
        </div>
        <button onClick={signOut} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-semibold hover:bg-secondary">
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </div>

      {(status === "pending_payment" || status === "pending_approval") && profile.type && (
        <div className="card-pn mt-6 border-l-4 border-warning p-5">
          <h3 className="font-bold">Seu cadastro ainda não está visível</h3>
          <p className="mt-1 text-sm text-muted-foreground">Envie o comprovante de pagamento pelo WhatsApp para que nossa equipe ative seu perfil.</p>
          <a href={whatsappPaymentLink({ type: profile.type, fullName: profile.full_name || "", email: profile.email })} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-success px-5 py-2.5 text-sm font-semibold text-white">
            <MessageCircle className="h-4 w-4" /> Enviar comprovante
          </a>
        </div>
      )}

      {profile.type === "prestador" && <PrestadorDashboard userId={profile.id} qc={qc} />}
      {profile.type === "empresa" && <EmpresaDashboard userId={profile.id} qc={qc} />}
      {profile.type === "freelancer" && <FreelancerDashboard userId={profile.id} qc={qc} />}
      {!profile.type && (
        <div className="card-pn mt-6 p-6">
          <h2 className="text-lg font-bold">Complete seu cadastro</h2>
          <p className="mt-1 text-sm text-muted-foreground">Escolha o tipo da sua conta para liberar seu painel.</p>
          <Link to="/cadastro" className="mt-4 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white">Escolher tipo</Link>
        </div>
      )}
    </div>
  );
}

function KpiGrid({ items }: { items: { label: string; value: any; icon: any; tint?: string }[] }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((m) => (
        <div key={m.label} className="card-pn p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">{m.label}</span>
            <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${m.tint || "bg-brand/10 text-brand"}`}><m.icon className="h-4 w-4" /></span>
          </div>
          <div className="mt-2 text-2xl font-extrabold">{m.value}</div>
        </div>
      ))}
    </div>
  );
}

function PrestadorDashboard({ userId, qc }: { userId: string; qc: any }) {
  const { data: prestador } = useQuery({
    queryKey: ["my-prestador", userId],
    queryFn: async () => {
      let { data } = await supabase.from("prestadores").select("*").eq("user_id", userId).maybeSingle();
      if (!data) {
        const ins = await supabase.from("prestadores").insert({ user_id: userId }).select().single();
        data = ins.data;
      }
      return data;
    },
  });
  const [newImg, setNewImg] = useState("");
  const [svcName, setSvcName] = useState(""); const [svcPrice, setSvcPrice] = useState("");
  if (!prestador) return null;

  const gallery: string[] = prestador.gallery_urls ?? [];
  const services: any[] = (prestador.services as any[]) ?? [];

  const addImg = async () => {
    if (!newImg.trim()) return;
    const next = [...gallery, newImg.trim()];
    await supabase.from("prestadores").update({ gallery_urls: next }).eq("id", prestador.id);
    setNewImg(""); qc.invalidateQueries({ queryKey: ["my-prestador"] }); toast.success("Imagem adicionada");
  };
  const delImg = async (i: number) => {
    const next = gallery.filter((_, k) => k !== i);
    await supabase.from("prestadores").update({ gallery_urls: next }).eq("id", prestador.id);
    qc.invalidateQueries({ queryKey: ["my-prestador"] });
  };
  const addSvc = async () => {
    if (!svcName.trim()) return;
    const next = [...services, { name: svcName.trim(), price: svcPrice.trim() }];
    await supabase.from("prestadores").update({ services: next }).eq("id", prestador.id);
    setSvcName(""); setSvcPrice(""); qc.invalidateQueries({ queryKey: ["my-prestador"] }); toast.success("Serviço cadastrado");
  };
  const delSvc = async (i: number) => {
    const next = services.filter((_, k) => k !== i);
    await supabase.from("prestadores").update({ services: next }).eq("id", prestador.id);
    qc.invalidateQueries({ queryKey: ["my-prestador"] });
  };

  return (
    <>
      <KpiGrid items={[
        { label: "Visualizações", value: prestador.total_views ?? 0, icon: Eye },
        { label: "Contatos", value: prestador.total_contacts ?? 0, icon: MessageCircle, tint: "bg-success/10 text-success" },
        { label: "Avaliação", value: Number(prestador.rating_avg || 0).toFixed(1), icon: Star, tint: "bg-warning/10 text-warning" },
        { label: "Serviços", value: services.length, icon: Briefcase, tint: "bg-accent text-accent-foreground" },
      ]} />

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="card-pn p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><ImgIcon className="h-5 w-5" /> Galeria / Portfólio</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {gallery.map((u, i) => (
              <div key={i} className="group relative">
                <img src={u} alt="" className="aspect-square w-full rounded-lg object-cover" />
                <button onClick={() => delImg(i)} className="absolute right-1 top-1 rounded bg-danger/90 p-1 opacity-0 transition group-hover:opacity-100"><Trash2 className="h-3 w-3 text-white" /></button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <input value={newImg} onChange={(e) => setNewImg(e.target.value)} placeholder="URL da imagem" className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm" />
            <button onClick={addImg} className="rounded-lg bg-brand px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /></button>
          </div>
        </section>

        <section className="card-pn p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Briefcase className="h-5 w-5" /> Meus serviços</h2>
          <ul className="mt-3 space-y-2">
            {services.map((s, i) => (
              <li key={i} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                <span>{s.name}</span>
                <span className="flex items-center gap-2">
                  {s.price && <span className="font-semibold text-brand">{s.price}</span>}
                  <button onClick={() => delSvc(i)}><Trash2 className="h-4 w-4 text-danger" /></button>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-[1fr_120px_auto] gap-2">
            <input value={svcName} onChange={(e) => setSvcName(e.target.value)} placeholder="Nome do serviço" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
            <input value={svcPrice} onChange={(e) => setSvcPrice(e.target.value)} placeholder="R$" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
            <button onClick={addSvc} className="rounded-lg bg-brand px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /></button>
          </div>
        </section>
      </div>
    </>
  );
}

function EmpresaDashboard({ userId, qc }: { userId: string; qc: any }) {
  const { data: empresa } = useQuery({
    queryKey: ["my-empresa", userId],
    queryFn: async () => {
      let { data } = await supabase.from("empresas").select("*").eq("user_id", userId).maybeSingle();
      if (!data) { const ins = await supabase.from("empresas").insert({ user_id: userId, razao_social: "Minha Empresa" }).select().single(); data = ins.data; }
      return data;
    },
  });
  const { data: vagas = [] } = useQuery({
    queryKey: ["my-vagas", empresa?.id], enabled: !!empresa,
    queryFn: async () => (await supabase.from("vagas").select("*").eq("empresa_id", empresa!.id).order("created_at", { ascending: false })).data ?? [],
  });
  const [v, setV] = useState({ title: "", description: "", city: "", state: "", contract_type: "CLT", salary_range: "" });
  if (!empresa) return null;

  const createVaga = async () => {
    if (!v.title || !v.description) { toast.error("Preencha título e descrição"); return; }
    const { error } = await supabase.from("vagas").insert({ ...v, empresa_id: empresa.id, status: "active" } as any);
    if (error) { toast.error(error.message); return; }
    setV({ title: "", description: "", city: "", state: "", contract_type: "CLT", salary_range: "" });
    qc.invalidateQueries({ queryKey: ["my-vagas"] }); toast.success("Vaga publicada");
  };
  const toggleVaga = async (id: string, status: string) => {
    await supabase.from("vagas").update({ status: status === "active" ? "paused" : "active" } as any).eq("id", id);
    qc.invalidateQueries({ queryKey: ["my-vagas"] });
  };
  const delVaga = async (id: string) => {
    await supabase.from("vagas").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["my-vagas"] });
  };

  const totalViews = vagas.reduce((a: number, x: any) => a + (x.total_views || 0), 0);
  const ativas = vagas.filter((x: any) => x.status === "active").length;
  return (
    <>
      <KpiGrid items={[
        { label: "Vagas ativas", value: ativas, icon: Briefcase },
        { label: "Total vagas", value: vagas.length, icon: Briefcase, tint: "bg-accent text-accent-foreground" },
        { label: "Views totais", value: totalViews, icon: Eye, tint: "bg-success/10 text-success" },
        { label: "Empresa", value: empresa.razao_social.slice(0, 12), icon: Building2, tint: "bg-warning/10 text-warning" },
      ]} />

      <section className="card-pn mt-8 p-6">
        <h2 className="text-lg font-bold">Publicar nova vaga</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} placeholder="Título" className="h-11 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2" />
          <textarea value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} placeholder="Descrição" rows={3} className="rounded-lg border border-input bg-background p-3 text-sm md:col-span-2" />
          <input value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} placeholder="Cidade" className="h-11 rounded-lg border border-input bg-background px-3 text-sm" />
          <input value={v.state} onChange={(e) => setV({ ...v, state: e.target.value.toUpperCase().slice(0, 2) })} placeholder="UF" className="h-11 rounded-lg border border-input bg-background px-3 text-sm uppercase" />
          <select value={v.contract_type} onChange={(e) => setV({ ...v, contract_type: e.target.value })} className="h-11 rounded-lg border border-input bg-background px-3 text-sm">
            {["CLT", "PJ", "Estagio", "Temporario", "Freelancer"].map((o) => <option key={o}>{o}</option>)}
          </select>
          <input value={v.salary_range} onChange={(e) => setV({ ...v, salary_range: e.target.value })} placeholder="Faixa salarial" className="h-11 rounded-lg border border-input bg-background px-3 text-sm" />
        </div>
        <button onClick={createVaga} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Publicar</button>
      </section>

      <section className="card-pn mt-6 p-6">
        <h2 className="text-lg font-bold">Minhas vagas</h2>
        <ul className="mt-3 space-y-2">
          {vagas.length === 0 && <li className="text-sm text-muted-foreground">Sem vagas ainda.</li>}
          {vagas.map((x: any) => (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm">
              <div>
                <div className="font-semibold">{x.title}</div>
                <div className="text-xs text-muted-foreground">{x.contract_type} · {x.city}/{x.state} · {x.total_views || 0} views · <span className={x.status === "active" ? "text-success" : "text-muted-foreground"}>{x.status}</span></div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleVaga(x.id, x.status)} className="rounded border border-border px-3 py-1 text-xs font-semibold">{x.status === "active" ? "Pausar" : "Ativar"}</button>
                <button onClick={() => delVaga(x.id)} className="rounded bg-danger px-3 py-1 text-xs font-semibold text-white"><Trash2 className="h-3 w-3" /></button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function FreelancerDashboard({ userId, qc }: { userId: string; qc: any }) {
  const { data: reqs = [] } = useQuery({
    queryKey: ["my-freelance", userId],
    queryFn: async () => (await supabase.from("freelance_requests").select("*").eq("user_id", userId).order("created_at", { ascending: false })).data ?? [],
  });
  const [r, setR] = useState({ title: "", description: "", budget_range: "", deadline: "", city: "", state: "" });
  const create = async () => {
    if (!r.title || !r.description) { toast.error("Preencha título e descrição"); return; }
    const payload: any = { ...r, user_id: userId, status: "active" };
    if (!payload.deadline) delete payload.deadline;
    const { error } = await supabase.from("freelance_requests").insert(payload);
    if (error) { toast.error(error.message); return; }
    setR({ title: "", description: "", budget_range: "", deadline: "", city: "", state: "" });
    qc.invalidateQueries({ queryKey: ["my-freelance"] }); toast.success("Pedido publicado");
  };
  const del = async (id: string) => { await supabase.from("freelance_requests").delete().eq("id", id); qc.invalidateQueries({ queryKey: ["my-freelance"] }); };
  const ativos = reqs.filter((x: any) => x.status === "active").length;
  const totalViews = reqs.reduce((a: number, x: any) => a + (x.total_views || 0), 0);
  const totalInt = reqs.reduce((a: number, x: any) => a + (x.total_interests || 0), 0);
  return (
    <>
      <KpiGrid items={[
        { label: "Pedidos ativos", value: ativos, icon: Lightbulb },
        { label: "Total publicado", value: reqs.length, icon: Lightbulb, tint: "bg-accent text-accent-foreground" },
        { label: "Visualizações", value: totalViews, icon: Eye, tint: "bg-success/10 text-success" },
        { label: "Interesses", value: totalInt, icon: Users, tint: "bg-warning/10 text-warning" },
      ]} />
      <section className="card-pn mt-8 p-6">
        <h2 className="text-lg font-bold">Publicar novo pedido</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input value={r.title} onChange={(e) => setR({ ...r, title: e.target.value })} placeholder="Título" className="h-11 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2" />
          <textarea value={r.description} onChange={(e) => setR({ ...r, description: e.target.value })} placeholder="Descrição" rows={3} className="rounded-lg border border-input bg-background p-3 text-sm md:col-span-2" />
          <input value={r.budget_range} onChange={(e) => setR({ ...r, budget_range: e.target.value })} placeholder="Orçamento" className="h-11 rounded-lg border border-input bg-background px-3 text-sm" />
          <input value={r.deadline} onChange={(e) => setR({ ...r, deadline: e.target.value })} type="date" className="h-11 rounded-lg border border-input bg-background px-3 text-sm" />
          <input value={r.city} onChange={(e) => setR({ ...r, city: e.target.value })} placeholder="Cidade" className="h-11 rounded-lg border border-input bg-background px-3 text-sm" />
          <input value={r.state} onChange={(e) => setR({ ...r, state: e.target.value.toUpperCase().slice(0, 2) })} placeholder="UF" className="h-11 rounded-lg border border-input bg-background px-3 text-sm uppercase" />
        </div>
        <button onClick={create} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Publicar</button>
      </section>
      <section className="card-pn mt-6 p-6">
        <h2 className="text-lg font-bold">Meus pedidos</h2>
        <ul className="mt-3 space-y-2">
          {reqs.length === 0 && <li className="text-sm text-muted-foreground">Sem pedidos ainda.</li>}
          {reqs.map((x: any) => (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm">
              <div>
                <div className="font-semibold">{x.title}</div>
                <div className="text-xs text-muted-foreground">{x.budget_range || "—"} · {x.total_views || 0} views · {x.total_interests || 0} interesses</div>
              </div>
              <button onClick={() => del(x.id)} className="rounded bg-danger px-3 py-1 text-xs font-semibold text-white"><Trash2 className="h-3 w-3" /></button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
