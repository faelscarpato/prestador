import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Users, Briefcase, Building2, Lightbulb, DollarSign,
  Check, X, Search, ChevronDown, Trash2, Eye,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin | PrestadorNow" }] }),
  component: AdminPage,
});

// ─── Abas disponíveis ────────────────────────────────────────
type Tab =
  | "overview"
  | "users"
  | "prestadores"
  | "empresas"
  | "vagas"
  | "freelance"
  | "payments";

function AdminPage() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setIsAdmin(false); return; }
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);
      setIsAdmin(roles?.some((r) => r.role === "admin") ?? false);
    });
  }, []);

  if (isAdmin === null) return (
    <div className="mx-auto max-w-5xl px-4 py-12 text-muted-foreground">Verificando acesso…</div>
  );
  if (!isAdmin) return (
    <div className="mx-auto max-w-5xl px-4 py-12 text-danger font-semibold">Acesso negado.</div>
  );

  const TABS: { id: Tab; label: string; icon: any }[] = [
    { id: "overview", label: "Visão geral", icon: DollarSign },
    { id: "users", label: "Usuários", icon: Users },
    { id: "prestadores", label: "Prestadores", icon: Briefcase },
    { id: "empresas", label: "Empresas", icon: Building2 },
    { id: "vagas", label: "Vagas", icon: Building2 },
    { id: "freelance", label: "Freelance", icon: Lightbulb },
    { id: "payments", label: "Pagamentos", icon: DollarSign },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Painel Administrativo</h1>

      {/* Navegação por abas */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-muted/40 p-1 mb-8">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${tab === t.id
                ? "bg-background shadow text-foreground"
                : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <OverviewTab />}
      {tab === "users" && <UsersTab />}
      {tab === "prestadores" && <PrestadoresTab />}
      {tab === "empresas" && <EmpresasTab />}
      {tab === "vagas" && <VagasTab />}
      {tab === "freelance" && <FreelanceTab />}
      {tab === "payments" && <PaymentsTab />}
    </div>
  );
}

// ─── VISÃO GERAL ─────────────────────────────────────────────
function OverviewTab() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [profiles, prestadores, empresas, vagas, freelance, payments] = await Promise.all([
        supabase.from("profiles").select("id, status, type", { count: "exact" }),
        supabase.from("prestadores").select("id", { count: "exact" }),
        supabase.from("empresas").select("id", { count: "exact" }),
        supabase.from("vagas").select("id, status", { count: "exact" }),
        supabase.from("freelance_requests").select("id, status", { count: "exact" }),
        supabase.from("payment_transactions").select("amount, status"),
      ]);
      const totalRevenue = (payments.data ?? [])
        .filter((p: any) => p.status === "confirmed")
        .reduce((a: number, p: any) => a + Number(p.amount), 0);
      const pending = (profiles.data ?? []).filter((p: any) => p.status === "pending_approval").length;
      const activeUsers = (profiles.data ?? []).filter((p: any) => p.status === "active").length;
      const activeVagas = (vagas.data ?? []).filter((v: any) => v.status === "active").length;
      return {
        totalUsers: profiles.count ?? 0,
        activeUsers,
        pending,
        totalPrestadores: prestadores.count ?? 0,
        totalEmpresas: empresas.count ?? 0,
        totalVagas: vagas.count ?? 0,
        activeVagas,
        totalFreelance: freelance.count ?? 0,
        totalRevenue,
      };
    },
  });

  if (!stats) return <div className="text-muted-foreground text-sm">Carregando…</div>;

  const cards = [
    { label: "Usuários", value: stats.totalUsers, sub: `${stats.activeUsers} ativos`, color: "text-brand" },
    { label: "Aguardando aprovação", value: stats.pending, sub: "pendentes", color: "text-warning" },
    { label: "Prestadores", value: stats.totalPrestadores, sub: "cadastrados", color: "text-success" },
    { label: "Empresas", value: stats.totalEmpresas, sub: "cadastradas", color: "text-success" },
    { label: "Vagas", value: stats.totalVagas, sub: `${stats.activeVagas} ativas`, color: "text-brand" },
    { label: "Pedidos Freelance", value: stats.totalFreelance, sub: "publicados", color: "text-accent-foreground" },
    { label: "Receita confirmada", value: `R$ ${stats.totalRevenue.toFixed(2)}`, sub: "total", color: "text-success" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="card-pn p-5">
          <div className="text-xs text-muted-foreground">{c.label}</div>
          <div className={`mt-1 text-2xl font-bold ${c.color}`}>{c.value}</div>
          <div className="text-xs text-muted-foreground">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}

// ─── HOOK GENÉRICO DE BUSCA ───────────────────────────────────
function useSearch(items: any[], fields: string[]) {
  const [q, setQ] = useState("");
  const filtered = q.trim()
    ? items.filter((item) =>
      fields.some((f) => String(item[f] ?? "").toLowerCase().includes(q.toLowerCase()))
    )
    : items;
  return { q, setQ, filtered };
}

// ─── ABA: USUÁRIOS ────────────────────────────────────────────
function UsersTab() {
  const qc = useQueryClient();
  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () =>
      (await supabase.from("profiles").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const { q, setQ, filtered } = useSearch(users, ["full_name", "email", "type", "status"]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("profiles").update({ status } as any).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-users"] });
    toast.success("Status atualizado");
  };

  const STATUS_COLORS: Record<string, string> = {
    active: "bg-success/15 text-success",
    pending_payment: "bg-warning/15 text-warning",
    pending_approval: "bg-warning/15 text-warning",
    suspended: "bg-danger/15 text-danger",
    expired: "bg-muted text-muted-foreground",
  };

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome, email, tipo…"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm" />
        </div>
        <span className="text-sm text-muted-foreground">{filtered.length} resultados</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Nome</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Tipo</th>
              <th className="px-4 py-3 text-left">Plano</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Cadastro</th>
              <th className="px-4 py-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((u: any) => (
              <tr key={u.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{u.full_name || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-4 py-3">{u.type || "—"}</td>
                <td className="px-4 py-3">{u.plan || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[u.status] ?? ""}`}>
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">
                  {new Date(u.created_at).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {u.status === "pending_approval" && (
                      <button onClick={() => updateStatus(u.id, "active")}
                        className="inline-flex items-center gap-1 rounded bg-success px-2 py-1 text-xs font-semibold text-white">
                        <Check className="h-3 w-3" /> Aprovar
                      </button>
                    )}
                    {u.status === "active" && (
                      <button onClick={() => updateStatus(u.id, "suspended")}
                        className="inline-flex items-center gap-1 rounded bg-warning px-2 py-1 text-xs font-semibold text-white">
                        Suspender
                      </button>
                    )}
                    {u.status === "suspended" && (
                      <button onClick={() => updateStatus(u.id, "active")}
                        className="inline-flex items-center gap-1 rounded bg-success px-2 py-1 text-xs font-semibold text-white">
                        Reativar
                      </button>
                    )}
                    {u.status === "expired" && (
                      <button onClick={() => updateStatus(u.id, "active")}
                        className="inline-flex items-center gap-1 rounded bg-brand px-2 py-1 text-xs font-semibold text-white">
                        Renovar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum usuário encontrado.</p>
        )}
      </div>
    </section>
  );
}
function PrestadoresTab() {
  const { data: rows = [] } = useQuery({
    queryKey: ["admin-prestadores"],
    queryFn: async () =>
      (
        await supabase
          .from("prestadores")
          .select("*, profiles(full_name, email, status, city, state, plan)")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const { q, setQ, filtered } = useSearch(
    rows.map((r: any) => ({
      ...r,
      full_name: r.profiles?.full_name,
      email: r.profiles?.email,
    })),
    ["full_name", "email", "specialty"]
  );

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome, email, especialidade…"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm" />
        </div>
        <span className="text-sm text-muted-foreground">{filtered.length} resultados</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Nome</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Especialidade</th>
              <th className="px-4 py-3 text-left">Serviços</th>
              <th className="px-4 py-3 text-left">Localização</th>
              <th className="px-4 py-3 text-left">Plano</th>
              <th className="px-4 py-3 text-left">Views</th>
              <th className="px-4 py-3 text-left">Destaque</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((p: any) => {
              const services: any[] = (p.services as any[]) ?? [];
              return (
                <tr key={p.id} className="hover:bg-muted/20 align-top">
                  <td className="px-4 py-3 font-medium">{p.profiles?.full_name || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{p.profiles?.email}</td>
                  <td className="px-4 py-3">{p.specialty || "—"}</td>
                  <td className="px-4 py-3">
                    {services.length === 0 ? (
                      <span className="text-muted-foreground text-xs">Sem serviços</span>
                    ) : (
                      <ul className="space-y-0.5">
                        {services.map((s: any, i: number) => (
                          <li key={i} className="text-xs">
                            {s.name}
                            {s.price && (
                              <span className="ml-1 text-muted-foreground">· {s.price}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {p.profiles?.city || "—"}{p.profiles?.state ? `/${p.profiles.state}` : ""}
                  </td>
                  <td className="px-4 py-3 text-xs">{p.profiles?.plan || "—"}</td>
                  <td className="px-4 py-3 text-xs">{p.total_views || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      p.is_featured ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"
                    }`}>
                      {p.is_featured ? "Sim" : "Não"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum prestador encontrado.</p>
        )}
      </div>
    </section>
  );
}
function EmpresasTab() {
  const { data: rows = [] } = useQuery({
    queryKey: ["admin-empresas"],
    queryFn: async () =>
      (
        await supabase
          .from("empresas")
          .select("*, profiles(full_name, email, status, plan)")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const { q, setQ, filtered } = useSearch(
    rows.map((r: any) => ({
      ...r,
      full_name: r.profiles?.full_name,
      email: r.profiles?.email,
    })),
    ["razao_social", "cnpj", "sector", "email"]
  );

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por razão social, CNPJ, setor…"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm" />
        </div>
        <span className="text-sm text-muted-foreground">{filtered.length} resultados</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Razão Social</th>
              <th className="px-4 py-3 text-left">CNPJ</th>
              <th className="px-4 py-3 text-left">Setor</th>
              <th className="px-4 py-3 text-left">Responsável</th>
              <th className="px-4 py-3 text-left">Plano</th>
              <th className="px-4 py-3 text-left">Views</th>
              <th className="px-4 py-3 text-left">Destaque</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((e: any) => (
              <tr key={e.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">
                  <div className="flex items-center gap-2">
                    {e.logo_url && (
                      <img src={e.logo_url} alt="" className="h-7 w-7 rounded object-contain border border-border" />
                    )}
                    {e.razao_social}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{e.cnpj || "—"}</td>
                <td className="px-4 py-3">{e.sector || "—"}</td>
                <td className="px-4 py-3 text-xs">
                  <div>{e.profiles?.full_name || "—"}</div>
                  <div className="text-muted-foreground">{e.profiles?.email}</div>
                </td>
                <td className="px-4 py-3 text-xs">{e.profiles?.plan || "—"}</td>
                <td className="px-4 py-3 text-xs">{e.total_views || 0}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${e.is_featured ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"
                    }`}>
                    {e.is_featured ? "Sim" : "Não"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma empresa encontrada.</p>
        )}
      </div>
    </section>
  );
}
function VagasTab() {
  const qc = useQueryClient();
  const { data: rows = [] } = useQuery({
    queryKey: ["admin-vagas"],
    queryFn: async () =>
      (
        await supabase
          .from("vagas")
          .select("*, empresas(razao_social)")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const { q, setQ, filtered } = useSearch(
    rows.map((r: any) => ({ ...r, razao_social: r.empresas?.razao_social })),
    ["title", "razao_social", "city", "state", "contract_type"]
  );

  const toggleStatus = async (id: string, status: string) => {
    const next = status === "active" ? "paused" : "active";
    await supabase.from("vagas").update({ status: next } as any).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-vagas"] });
    toast.success("Status atualizado");
  };

  const del = async (id: string) => {
    await supabase.from("vagas").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-vagas"] });
    toast.success("Vaga removida");
  };

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por título, empresa, cidade…"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm" />
        </div>
        <span className="text-sm text-muted-foreground">{filtered.length} resultados</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Título</th>
              <th className="px-4 py-3 text-left">Empresa</th>
              <th className="px-4 py-3 text-left">Tipo</th>
              <th className="px-4 py-3 text-left">Local</th>
              <th className="px-4 py-3 text-left">Salário</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Views</th>
              <th className="px-4 py-3 text-left">Publicada</th>
              <th className="px-4 py-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((v: any) => (
              <tr key={v.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium max-w-[180px] truncate">{v.title}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{v.empresas?.razao_social || "—"}</td>
                <td className="px-4 py-3 text-xs">{v.contract_type}</td>
                <td className="px-4 py-3 text-xs">{v.city || "—"}{v.state ? `/${v.state}` : ""}</td>
                <td className="px-4 py-3 text-xs">{v.salary_range || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${v.status === "active"
                      ? "bg-success/15 text-success"
                      : v.status === "paused"
                        ? "bg-warning/15 text-warning"
                        : "bg-muted text-muted-foreground"
                    }`}>
                    {v.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs">{v.total_views || 0}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(v.created_at).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => toggleStatus(v.id, v.status)}
                        className="rounded border border-border px-2 py-1 text-xs font-semibold hover:bg-accent"
                      >
                        {v.status === "active" ? "Pausar" : "Ativar"}
                      </button>
                      <button
                        onClick={() => del(v.id)}
                        className="rounded bg-danger px-2 py-1 text-xs font-semibold text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma vaga encontrada.</p>
        )}
      </div>
    </section>
  );
}
function FreelanceTab() {
  const qc = useQueryClient();
  const { data: rows = [] } = useQuery({
    queryKey: ["admin-freelance"],
    queryFn: async () =>
      (
        await supabase
          .from("freelance_requests")
          .select("*, profiles(full_name, email)")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const { q, setQ, filtered } = useSearch(
    rows.map((r: any) => ({
      ...r,
      full_name: r.profiles?.full_name,
      email: r.profiles?.email,
    })),
    ["title", "full_name", "email", "city", "state"]
  );

  const del = async (id: string) => {
    await supabase.from("freelance_requests").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-freelance"] });
    toast.success("Pedido removido");
  };

  const toggle = async (id: string, status: string) => {
    const next = status === "active" ? "closed" : "active";
    await supabase.from("freelance_requests").update({ status: next } as any).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-freelance"] });
    toast.success("Status atualizado");
  };

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por título, nome, cidade…"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm"
          />
        </div>
        <span className="text-sm text-muted-foreground">{filtered.length} resultados</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Título</th>
              <th className="px-4 py-3 text-left">Solicitante</th>
              <th className="px-4 py-3 text-left">Orçamento</th>
              <th className="px-4 py-3 text-left">Local</th>
              <th className="px-4 py-3 text-left">Prazo</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Views</th>
              <th className="px-4 py-3 text-left">Interesses</th>
              <th className="px-4 py-3 text-left">Publicado</th>
              <th className="px-4 py-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((f: any) => (
              <tr key={f.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium max-w-[160px] truncate">{f.title}</td>
                <td className="px-4 py-3 text-xs">
                  <div>{f.profiles?.full_name || "—"}</div>
                  <div className="text-muted-foreground">{f.profiles?.email}</div>
                </td>
                <td className="px-4 py-3 text-xs">{f.budget_range || "—"}</td>
                <td className="px-4 py-3 text-xs">
                  {f.city || "—"}{f.state ? `/${f.state}` : ""}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {f.deadline ? new Date(f.deadline).toLocaleDateString("pt-BR") : "—"}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${f.status === "active"
                      ? "bg-success/15 text-success"
                      : "bg-muted text-muted-foreground"
                    }`}>
                    {f.status === "active" ? "Ativo" : "Encerrado"}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs">{f.total_views || 0}</td>
                <td className="px-4 py-3 text-xs">{f.total_interests || 0}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(f.created_at).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggle(f.id, f.status)}
                      className="rounded border border-border px-2 py-1 text-xs font-semibold hover:bg-accent"
                    >
                      {f.status === "active" ? "Encerrar" : "Reabrir"}
                    </button>
                    <button
                      onClick={() => del(f.id)}
                      className="rounded bg-danger px-2 py-1 text-xs font-semibold text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum pedido encontrado.</p>
        )}
      </div>
    </section>
  );
}

function PaymentsTab() {
  const qc = useQueryClient();

  const { data: payments = [] } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () =>
      (
        await supabase
          .from("payment_transactions")
          .select("*")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const { q, setQ, filtered } = useSearch(payments, [
    "user_email", "user_name", "kind", "method", "status",
  ]);

  const [form, setForm] = useState({
    user_email: "",
    user_name: "",
    amount: "",
    kind: "manual" as string,
    method: "",
    note: "",
    status: "pending" as string,
  });
  const [lookingUp, setLookingUp] = useState(false);

  const lookupUser = async () => {
    if (!form.user_email) return;
    setLookingUp(true);
    const { data } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("email", form.user_email)
      .maybeSingle();
    setLookingUp(false);
    if (data?.full_name) setForm((f) => ({ ...f, user_name: data.full_name! }));
  };

  const submit = async () => {
    if (!form.user_email || !form.amount) {
      toast.error("Preencha email e valor");
      return;
    }
    const { data: prof } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", form.user_email)
      .maybeSingle();

    const { error } = await supabase.from("payment_transactions").insert({
      user_id: prof?.id ?? null,
      user_email: form.user_email,
      user_name: form.user_name || null,
      amount: Number(form.amount),
      kind: form.kind,
      method: form.method || null,
      note: form.note || null,
      status: form.status,
    } as any);

    if (error) { toast.error(error.message); return; }
    toast.success("Transação registrada!");
    setForm({
      user_email: "", user_name: "", amount: "",
      kind: "manual", method: "", note: "", status: "pending",
    });
    qc.invalidateQueries({ queryKey: ["admin-payments"] });
  };

  const updatePaymentStatus = async (id: string, status: string) => {
    await supabase.from("payment_transactions").update({ status } as any).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-payments"] });
    toast.success("Status atualizado");
  };

  const totalConfirmed = payments
    .filter((p: any) => p.status === "confirmed")
    .reduce((a: number, p: any) => a + Number(p.amount), 0);

  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-warning/15 text-warning",
    confirmed: "bg-success/15 text-success",
    rejected: "bg-danger/15 text-danger",
  };

  return (
    <section className="space-y-8">

      {/* ── KPIs ── */}
      <div className="flex flex-wrap gap-4">
        <div className="card-pn p-5 min-w-[160px]">
          <div className="text-xs text-muted-foreground">Receita confirmada</div>
          <div className="mt-1 text-2xl font-bold text-success">
            R$ {totalConfirmed.toFixed(2)}
          </div>
        </div>
        <div className="card-pn p-5 min-w-[160px]">
          <div className="text-xs text-muted-foreground">Total de transações</div>
          <div className="mt-1 text-2xl font-bold text-brand">{payments.length}</div>
        </div>
        <div className="card-pn p-5 min-w-[160px]">
          <div className="text-xs text-muted-foreground">Pendentes</div>
          <div className="mt-1 text-2xl font-bold text-warning">
            {payments.filter((p: any) => p.status === "pending").length}
          </div>
        </div>
      </div>

      {/* ── FORMULÁRIO MANUAL ── */}
      <div className="card-pn p-6">
        <h2 className="mb-4 text-lg font-bold">Registrar pagamento manual</h2>
        <div className="grid gap-3 md:grid-cols-3">

          {/* Email */}
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">
              Email do usuário
            </label>
            <div className="mt-1 flex gap-2">
              <input
                value={form.user_email}
                onChange={(e) => setForm({ ...form, user_email: e.target.value })}
                onBlur={lookupUser}
                placeholder="usuario@email.com"
                className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
              />
              {lookingUp && (
                <span className="flex items-center text-xs text-muted-foreground">
                  Buscando…
                </span>
              )}
            </div>
          </div>

          {/* Nome */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">
              Nome (preenchido auto)
            </label>
            <input
              value={form.user_name}
              onChange={(e) => setForm({ ...form, user_name: e.target.value })}
              placeholder="Nome do usuário"
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          {/* Valor */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">
              Valor (R$)
            </label>
            <input
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              type="number"
              placeholder="0.00"
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          {/* Tipo */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Tipo</label>
            <select
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="manual">Manual</option>
              <option value="prestador_yearly">Prestador Anual</option>
              <option value="empresa_monthly">Empresa Mensal</option>
              <option value="freelance_request">Pedido Freelance</option>
            </select>
          </div>

          {/* Método */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Método</label>
            <input
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
              placeholder="Pix, Boleto, Cartão…"
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Status inicial</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="pending">Pendente</option>
              <option value="confirmed">Confirmado</option>
              <option value="rejected">Rejeitado</option>
            </select>
          </div>

          {/* Nota */}
          <div className="md:col-span-3">
            <label className="text-xs font-medium text-muted-foreground">Observação</label>
            <input
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Nota interna sobre o pagamento…"
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>

        <button
          onClick={submit}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Check className="h-4 w-4" />
          Registrar pagamento
        </button>
      </div>

      {/* ── LISTA DE TRANSAÇÕES ── */}
      <div>

        <div className="mb-4 flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por email, nome, tipo…"
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm"
            />
          </div>
          <span className="text-sm text-muted-foreground">
            {filtered.length} transações
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Usuário</th>
                <th className="px-4 py-3 text-left">Valor</th>
                <th className="px-4 py-3 text-left">Tipo</th>
                <th className="px-4 py-3 text-left">Método</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Nota</th>
                <th className="px-4 py-3 text-left">Data</th>
                <th className="px-4 py-3 text-left">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p: any) => (
                <tr key={p.id} className="hover:bg-muted/20">

                  {/* Usuário */}
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.user_name || "—"}</div>
                    <div className="text-xs text-muted-foreground">{p.user_email}</div>
                  </td>

                  {/* Valor */}
                  <td className="px-4 py-3 font-semibold text-success">
                    R$ {Number(p.amount).toFixed(2)}
                  </td>

                  {/* Tipo */}
                  <td className="px-4 py-3 text-xs">{p.kind}</td>

                  {/* Método */}
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {p.method || "—"}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      STATUS_COLORS[p.status] ?? "bg-muted text-muted-foreground"
                    }`}>
                      {p.status === "pending"   ? "Pendente"   :
                       p.status === "confirmed" ? "Confirmado" : "Rejeitado"}
                    </span>
                  </td>

                  {/* Nota */}
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-[140px] truncate">
                    {p.note || "—"}
                  </td>

                  {/* Data */}
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(p.created_at).toLocaleDateString("pt-BR")}
                  </td>

                  {/* Ações */}
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {p.status === "pending" && (
                        <>
                          <button
                            onClick={() => updatePaymentStatus(p.id, "confirmed")}
                            className="inline-flex items-center gap-1 rounded bg-success px-2 py-1 text-xs font-semibold text-white"
                          >
                            <Check className="h-3 w-3" /> Confirmar
                          </button>
                          <button
                            onClick={() => updatePaymentStatus(p.id, "rejected")}
                            className="inline-flex items-center gap-1 rounded bg-danger px-2 py-1 text-xs font-semibold text-white"
                          >
                            <X className="h-3 w-3" /> Rejeitar
                          </button>
                        </>
                      )}
                      {p.status === "confirmed" && (
                        <button
                          onClick={() => updatePaymentStatus(p.id, "pending")}
                          className="rounded border border-border px-2 py-1 text-xs font-semibold hover:bg-accent"
                        >
                          Reverter
                        </button>
                      )}
                      {p.status === "rejected" && (
                        <button
                          onClick={() => updatePaymentStatus(p.id, "pending")}
                          className="rounded border border-border px-2 py-1 text-xs font-semibold hover:bg-accent"
                        >
                          Reabrir
                        </button>
                      )}
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

                  {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhuma transação encontrada.
            </p>
          )}
        </div>
      </div >
    </section >
  );
}
