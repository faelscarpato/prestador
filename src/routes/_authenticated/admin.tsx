import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2, XCircle, ShieldCheck, Star, Tag, Wallet, Plus, Trash2, Building2, Briefcase, Lightbulb, Trophy } from "lucide-react";
import { brl, fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw redirect({ to: "/login" });
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
    if (!roles?.some((r) => r.role === "admin")) throw redirect({ to: "/login" });
  },
  head: () => ({ meta: [{ title: "Admin | PrestadorNow" }] }),
  component: Admin,
});

type Tab = "fila" | "categorias" | "financeiro" | "destaques" | "publicar" | "ranking";

function Admin() {
  const [tab, setTab] = useState<Tab>("fila");
  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "fila", label: "Fila", icon: CheckCircle2 },
    { id: "financeiro", label: "Financeiro", icon: Wallet },
    { id: "categorias", label: "Categorias", icon: Tag },
    { id: "destaques", label: "Destaques", icon: Star },
    { id: "publicar", label: "Publicação manual", icon: Plus },
    { id: "ranking", label: "Ranking", icon: Trophy },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
      <div className="flex items-center gap-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-dark text-white"><ShieldCheck className="h-5 w-5" /></div>
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Painel Administrador</h1>
          <p className="text-sm text-muted-foreground">Gestão completa da plataforma.</p>
        </div>
      </div>
      <Stats />
      <div className="mt-8 flex flex-wrap gap-2 border-b border-border">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`inline-flex items-center gap-1.5 rounded-t-lg px-4 py-2.5 text-sm font-semibold transition ${tab === t.id ? "bg-card text-brand border-b-2 border-brand" : "text-muted-foreground hover:text-foreground"}`}>
            <t.icon className="h-4 w-4" />{t.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tab === "fila" && <Fila />}
        {tab === "financeiro" && <Financeiro />}
        {tab === "categorias" && <Categorias />}
        {tab === "destaques" && <Destaques />}
        {tab === "publicar" && <PublicacaoManual />}
        {tab === "ranking" && <Ranking />}
      </div>
    </div>
  );
}

function Stats() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [a, b, c, d, e] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("type", "prestador"),
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("type", "empresa"),
        supabase.from("vagas").select("*", { count: "exact", head: true }),
        supabase.from("profiles").select("*", { count: "exact", head: true }).in("status", ["pending_payment", "pending_approval"]),
        supabase.from("payment_transactions" as any).select("amount").eq("status", "confirmed"),
      ]);
      const receita = (e.data as any[] || []).reduce((s, x) => s + Number(x.amount || 0), 0);
      return { p: a.count ?? 0, e: b.count ?? 0, v: c.count ?? 0, pend: d.count ?? 0, receita };
    },
  });
  const items = [
    { l: "Prestadores", v: data?.p ?? 0 },
    { l: "Empresas", v: data?.e ?? 0 },
    { l: "Vagas", v: data?.v ?? 0 },
    { l: "Pendentes", v: data?.pend ?? 0, accent: true },
    { l: "Receita confirmada", v: brl(data?.receita ?? 0), accent: true },
  ];
  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((s) => (
        <div key={s.l} className={`card-pn p-4 ${s.accent ? "ring-2 ring-brand/40" : ""}`}>
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{s.l}</div>
          <div className="mt-1 text-2xl font-extrabold">{s.v}</div>
        </div>
      ))}
    </div>
  );
}

function Fila() {
  const qc = useQueryClient();
  const { data: pending = [], isLoading } = useQuery({
    queryKey: ["admin-fila"],
    queryFn: async () => (await supabase.from("profiles").select("*").in("status", ["pending_payment", "pending_approval"]).order("created_at", { ascending: false })).data ?? [],
  });
  const approve = async (id: string) => {
    const { error } = await supabase.from("profiles").update({ status: "active" }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Perfil ativado"); qc.invalidateQueries();
  };
  const reject = async (id: string) => {
    const { error } = await supabase.from("profiles").update({ status: "suspended" }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Suspenso"); qc.invalidateQueries();
  };
  return (
    <div className="card-pn p-5">
      <h2 className="text-lg font-bold">Fila de aprovação</h2>
      <div className="mt-4 space-y-2">
        {isLoading ? <div className="text-sm text-muted-foreground">Carregando…</div> :
          pending.length === 0 ? <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Nenhum pendente 🎉</div> :
          pending.map((p: any) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold uppercase">{p.type || "—"}</span>
                  <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-[11px] font-semibold text-warning">{p.status}</span>
                </div>
                <div className="mt-1 font-semibold">{p.full_name || p.email}</div>
                <div className="text-xs text-muted-foreground">{p.email} · {p.city || "—"}/{p.state || "—"}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => approve(p.id)} className="inline-flex items-center gap-1 rounded-lg bg-success px-3 py-1.5 text-xs font-semibold text-white"><CheckCircle2 className="h-3.5 w-3.5" />Aprovar</button>
                <button onClick={() => reject(p.id)} className="inline-flex items-center gap-1 rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-white"><XCircle className="h-3.5 w-3.5" />Rejeitar</button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

function Financeiro() {
  const qc = useQueryClient();
  const { data: list = [] } = useQuery({
    queryKey: ["admin-pagamentos"],
    queryFn: async () => (await supabase.from("payment_transactions" as any).select("*").order("created_at", { ascending: false }).limit(100)).data ?? [],
  });
  const [f, setF] = useState({ user_email: "", user_name: "", amount: "", kind: "prestador_yearly", method: "Pix", note: "" });
  const create = async () => {
    if (!f.user_email || !f.amount) return toast.error("Email e valor são obrigatórios");
    const { data: prof } = await supabase.from("profiles").select("id").eq("email", f.user_email).maybeSingle();
    const { error } = await supabase.from("payment_transactions" as any).insert({
      user_id: prof?.id ?? null, user_email: f.user_email, user_name: f.user_name,
      amount: Number(f.amount), kind: f.kind as any, method: f.method, note: f.note, status: "pending",
    });
    if (error) return toast.error(error.message);
    setF({ user_email: "", user_name: "", amount: "", kind: "prestador_yearly", method: "Pix", note: "" });
    qc.invalidateQueries(); toast.success("Pagamento registrado");
  };
  const setStatus = async (id: string, status: "confirmed" | "rejected") => {
    const { error } = await supabase.from("payment_transactions" as any).update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(status === "confirmed" ? "Pagamento confirmado e perfil ativado" : "Pagamento rejeitado");
    qc.invalidateQueries();
  };

  return (
    <div className="space-y-6">
      <section className="card-pn p-5">
        <h2 className="text-lg font-bold">Registrar pagamento manual</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-6">
          <input value={f.user_email} onChange={(e) => setF({ ...f, user_email: e.target.value })} placeholder="Email do pagante" className="h-10 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2" />
          <input value={f.user_name} onChange={(e) => setF({ ...f, user_name: e.target.value })} placeholder="Nome" className="h-10 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2" />
          <input value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} placeholder="Valor" type="number" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
          <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="prestador_yearly">Prestador anual</option>
            <option value="empresa_monthly">Empresa mensal</option>
            <option value="freelance_request">Freelance</option>
            <option value="manual">Outro</option>
          </select>
          <input value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })} placeholder="Método" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
          <input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Observação" className="h-10 rounded-lg border border-input bg-background px-3 text-sm md:col-span-4" />
          <button onClick={create} className="rounded-lg bg-brand px-4 text-sm font-semibold text-white">Registrar</button>
        </div>
      </section>

      <section className="card-pn p-5">
        <h2 className="text-lg font-bold">Histórico de pagamentos</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr><th className="py-2">Data</th><th>Pagante</th><th>Tipo</th><th>Valor</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {list.map((p: any) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="py-2">{fmtDate(p.created_at)}</td>
                  <td>{p.user_name || p.user_email}</td>
                  <td className="text-xs">{p.kind}</td>
                  <td className="font-semibold">{brl(p.amount)}</td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.status === "confirmed" ? "bg-success/15 text-success" : p.status === "rejected" ? "bg-danger/15 text-danger" : "bg-warning/15 text-warning"}`}>{p.status}</span>
                  </td>
                  <td className="text-right">
                    {p.status === "pending" && (
                      <span className="flex justify-end gap-1">
                        <button onClick={() => setStatus(p.id, "confirmed")} className="rounded bg-success px-2 py-1 text-[11px] font-semibold text-white">Confirmar</button>
                        <button onClick={() => setStatus(p.id, "rejected")} className="rounded bg-danger px-2 py-1 text-[11px] font-semibold text-white">Rejeitar</button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-muted-foreground">Sem registros.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Categorias() {
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery({ queryKey: ["admin-cats"], queryFn: async () => (await supabase.from("categories").select("*").order("name")).data ?? [] });
  const [c, setC] = useState({ name: "", slug: "", color: "#FF6B2B" });
  const create = async () => {
    if (!c.name || !c.slug) return toast.error("Nome e slug obrigatórios");
    const { error } = await supabase.from("categories").insert(c);
    if (error) return toast.error(error.message);
    setC({ name: "", slug: "", color: "#FF6B2B" }); qc.invalidateQueries(); toast.success("Categoria criada");
  };
  const del = async (id: string) => { await supabase.from("categories").delete().eq("id", id); qc.invalidateQueries(); };
  return (
    <div className="card-pn p-5">
      <h2 className="text-lg font-bold">CRUD de categorias</h2>
      <div className="mt-3 grid gap-2 md:grid-cols-[1fr_1fr_140px_auto]">
        <input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} placeholder="Nome" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
        <input value={c.slug} onChange={(e) => setC({ ...c, slug: e.target.value })} placeholder="slug-url" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
        <input value={c.color} onChange={(e) => setC({ ...c, color: e.target.value })} type="color" className="h-10 rounded-lg border border-input bg-background px-2" />
        <button onClick={create} className="rounded-lg bg-brand px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /></button>
      </div>
      <ul className="mt-5 divide-y divide-border">
        {cats.map((x: any) => (
          <li key={x.id} className="flex items-center justify-between py-2">
            <span className="flex items-center gap-3">
              <span className="h-6 w-6 rounded" style={{ background: x.color || "#999" }} />
              <span className="font-medium">{x.name}</span>
              <span className="text-xs text-muted-foreground">{x.slug}</span>
            </span>
            <button onClick={() => del(x.id)}><Trash2 className="h-4 w-4 text-danger" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Destaques() {
  const qc = useQueryClient();
  const { data: prest = [] } = useQuery({ queryKey: ["admin-prest"], queryFn: async () => (await supabase.from("prestadores").select("id, specialty, is_featured, profiles(full_name, status)").limit(100)).data ?? [] });
  const { data: emp = [] } = useQuery({ queryKey: ["admin-emp"], queryFn: async () => (await supabase.from("empresas").select("id, razao_social, is_featured").limit(100)).data ?? [] });
  const { data: vag = [] } = useQuery({ queryKey: ["admin-vag"], queryFn: async () => (await supabase.from("vagas").select("id, title, is_featured").limit(100)).data ?? [] });
  const toggle = async (table: "prestadores" | "empresas" | "vagas", id: string, val: boolean) => {
    await supabase.from(table).update({ is_featured: !val } as any).eq("id", id); qc.invalidateQueries();
  };
  const Row = ({ id, label, val, table }: any) => (
    <li className="flex items-center justify-between rounded-lg border border-border p-2 text-sm">
      <span className="truncate">{label}</span>
      <button onClick={() => toggle(table, id, val)} className={`rounded px-3 py-1 text-xs font-semibold ${val ? "bg-warning text-white" : "border border-border"}`}>{val ? "★ Destaque" : "Definir"}</button>
    </li>
  );
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="card-pn p-4"><h3 className="mb-3 font-bold">Prestadores</h3><ul className="space-y-1">{prest.map((p: any) => <Row key={p.id} id={p.id} val={p.is_featured} label={p.profiles?.full_name || p.specialty} table="prestadores" />)}</ul></div>
      <div className="card-pn p-4"><h3 className="mb-3 font-bold">Empresas</h3><ul className="space-y-1">{emp.map((p: any) => <Row key={p.id} id={p.id} val={p.is_featured} label={p.razao_social} table="empresas" />)}</ul></div>
      <div className="card-pn p-4"><h3 className="mb-3 font-bold">Vagas</h3><ul className="space-y-1">{vag.map((p: any) => <Row key={p.id} id={p.id} val={p.is_featured} label={p.title} table="vagas" />)}</ul></div>
    </div>
  );
}

function PublicacaoManual() {
  const qc = useQueryClient();
  const [tipo, setTipo] = useState<"prestador" | "vaga" | "freelance">("prestador");
  const [email, setEmail] = useState("");
  const [data, setData] = useState<any>({});
  const submit = async () => {
    if (!email) return toast.error("Informe o email do usuário");
    const { data: prof } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
    if (!prof) return toast.error("Usuário não encontrado");
    if (tipo === "prestador") {
      const { error } = await supabase.from("prestadores").insert({ user_id: prof.id, specialty: data.specialty || "", services: [], gallery_urls: [] } as any);
      if (error) return toast.error(error.message);
    } else if (tipo === "vaga") {
      const { data: emp } = await supabase.from("empresas").select("id").eq("user_id", prof.id).maybeSingle();
      if (!emp) return toast.error("Usuário não tem empresa");
      const { error } = await supabase.from("vagas").insert({ empresa_id: emp.id, title: data.title, description: data.description, city: data.city, state: data.state, contract_type: data.contract_type || "CLT", status: "active" } as any);
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("freelance_requests").insert({ user_id: prof.id, title: data.title, description: data.description, budget_range: data.budget_range, status: "active" } as any);
      if (error) return toast.error(error.message);
    }
    setData({}); setEmail(""); qc.invalidateQueries(); toast.success("Publicação criada");
  };
  return (
    <div className="card-pn p-5">
      <h2 className="text-lg font-bold">Publicar manualmente (venda direta)</h2>
      <p className="text-sm text-muted-foreground">Crie publicação em nome de um usuário existente.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { id: "prestador", label: "Prestador", icon: Briefcase },
          { id: "vaga", label: "Vaga", icon: Building2 },
          { id: "freelance", label: "Freelance", icon: Lightbulb },
        ].map((o: any) => (
          <button key={o.id} onClick={() => setTipo(o.id)} className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-semibold ${tipo === o.id ? "border-brand bg-brand text-white" : "border-border"}`}>
            <o.icon className="h-4 w-4" />{o.label}
          </button>
        ))}
      </div>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email do usuário" className="mt-4 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" />
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        {tipo === "prestador" && (
          <input value={data.specialty || ""} onChange={(e) => setData({ ...data, specialty: e.target.value })} placeholder="Especialidade" className="h-11 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2" />
        )}
        {(tipo === "vaga" || tipo === "freelance") && (
          <>
            <input value={data.title || ""} onChange={(e) => setData({ ...data, title: e.target.value })} placeholder="Título" className="h-11 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2" />
            <textarea value={data.description || ""} onChange={(e) => setData({ ...data, description: e.target.value })} placeholder="Descrição" rows={3} className="rounded-lg border border-input bg-background p-3 text-sm md:col-span-2" />
          </>
        )}
        {tipo === "vaga" && (
          <>
            <input value={data.city || ""} onChange={(e) => setData({ ...data, city: e.target.value })} placeholder="Cidade" className="h-11 rounded-lg border border-input bg-background px-3 text-sm" />
            <input value={data.state || ""} onChange={(e) => setData({ ...data, state: e.target.value.toUpperCase().slice(0, 2) })} placeholder="UF" className="h-11 rounded-lg border border-input bg-background px-3 text-sm uppercase" />
            <select value={data.contract_type || "CLT"} onChange={(e) => setData({ ...data, contract_type: e.target.value })} className="h-11 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2">
              {["CLT", "PJ", "Estagio", "Temporario", "Freelancer"].map((o) => <option key={o}>{o}</option>)}
            </select>
          </>
        )}
        {tipo === "freelance" && (
          <input value={data.budget_range || ""} onChange={(e) => setData({ ...data, budget_range: e.target.value })} placeholder="Orçamento" className="h-11 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2" />
        )}
      </div>
      <button onClick={submit} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Criar publicação</button>
    </div>
  );
}

function Ranking() {
  const { data: topPrest = [] } = useQuery({
    queryKey: ["rank-prest"],
    queryFn: async () => (await supabase.from("prestadores").select("id, specialty, total_views, total_contacts, rating_avg, profiles(full_name)").order("total_views", { ascending: false }).limit(10)).data ?? [],
  });
  const { data: topEmp = [] } = useQuery({
    queryKey: ["rank-emp"],
    queryFn: async () => (await supabase.from("empresas").select("id, razao_social, total_views").order("total_views", { ascending: false }).limit(10)).data ?? [],
  });
  const { data: topVag = [] } = useQuery({
    queryKey: ["rank-vag"],
    queryFn: async () => (await supabase.from("vagas").select("id, title, total_views, empresas(razao_social)").order("total_views", { ascending: false }).limit(10)).data ?? [],
  });
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="card-pn p-4"><h3 className="mb-3 font-bold">Top Prestadores</h3><ol className="space-y-1 text-sm">{topPrest.map((p: any, i: number) => <li key={p.id} className="flex justify-between border-b border-border py-1"><span>{i + 1}. {p.profiles?.full_name || p.specialty}</span><span className="font-semibold text-brand">{p.total_views} 👁</span></li>)}</ol></div>
      <div className="card-pn p-4"><h3 className="mb-3 font-bold">Top Empresas</h3><ol className="space-y-1 text-sm">{topEmp.map((p: any, i: number) => <li key={p.id} className="flex justify-between border-b border-border py-1"><span>{i + 1}. {p.razao_social}</span><span className="font-semibold text-brand">{p.total_views} 👁</span></li>)}</ol></div>
      <div className="card-pn p-4"><h3 className="mb-3 font-bold">Top Vagas</h3><ol className="space-y-1 text-sm">{topVag.map((p: any, i: number) => <li key={p.id} className="flex justify-between border-b border-border py-1"><span className="truncate">{i + 1}. {p.title}</span><span className="font-semibold text-brand">{p.total_views} 👁</span></li>)}</ol></div>
    </div>
  );
}
