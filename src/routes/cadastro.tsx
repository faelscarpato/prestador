import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Briefcase, Building2, Lightbulb, CheckCircle2, MessageCircle } from "lucide-react";
import { PLANS, type AccountType, whatsappPaymentLink } from "@/lib/constants";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Cadastre-se | PrestadorNow" },
      { name: "description", content: "Crie sua conta no PrestadorNow em 3 passos simples." },
    ],
    links: [{ rel: "canonical", href: "/cadastro" }],
  }),
  component: CadastroPage,
});

const TYPES: { key: AccountType; icon: typeof Briefcase; title: string; desc: string }[] = [
  { key: "prestador",  icon: Briefcase,  title: "Prestador de Serviço", desc: "Ofereço serviços e quero ser encontrado." },
  { key: "empresa",    icon: Building2,  title: "Empresa",              desc: "Tenho vagas de emprego para divulgar." },
  { key: "freelancer", icon: Lightbulb,  title: "Preciso de Freelancer", desc: "Quero publicar um projeto e receber propostas." },
];

function CadastroPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [type, setType] = useState<AccountType | null>(null);
  const [form, setForm] = useState({
    fullName: "", email: "", password: "", whatsapp: "", city: "", state: "",
    cpf: "", cnpj: "", razao: "", sector: "", specialty: "", bio: "", terms: false,
  });

  const upd = (k: keyof typeof form, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!type) return;
    if (!form.terms) { toast.error("Aceite os termos para continuar."); return; }

    const displayName = type === "empresa" ? form.razao : form.fullName;
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: displayName },
      },
    });
    if (error) { toast.error(error.message); return; }
    if (!data.user) { toast.error("Não foi possível criar a conta."); return; }

    const plan = PLANS[type].planKey;
    const { error: pErr } = await supabase.from("profiles").update({
      full_name: displayName, phone_whatsapp: form.whatsapp, city: form.city, state: form.state,
      type, bio: form.bio || null, plan, status: "pending_payment",
    }).eq("id", data.user.id);
    if (pErr) { toast.error(pErr.message); return; }

    if (type === "prestador") {
      await supabase.from("prestadores").insert({ user_id: data.user.id, specialty: form.specialty });
    } else if (type === "empresa") {
      await supabase.from("empresas").insert({ user_id: data.user.id, razao_social: form.razao, cnpj: form.cnpj, sector: form.sector });
    }

    toast.success("Cadastro criado! Envie o comprovante para ativar.");
    setStep(3);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`h-1.5 flex-1 rounded-full ${step >= n ? "bg-brand" : "bg-border"}`} />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs font-semibold text-muted-foreground">
          <span className={step >= 1 ? "text-brand" : ""}>1. Perfil</span>
          <span className={step >= 2 ? "text-brand" : ""}>2. Dados</span>
          <span className={step >= 3 ? "text-brand" : ""}>3. Ativação</span>
        </div>
      </div>

      {step === 1 && (
        <div>
          <h1 className="text-3xl font-bold">Qual é o seu perfil?</h1>
          <p className="mt-1 text-muted-foreground">Escolha o que melhor descreve você.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {TYPES.map(({ key, icon: Icon, title, desc }) => (
              <button
                key={key}
                onClick={() => { setType(key); setStep(2); }}
                className={`card-pn card-pn-hover p-6 text-left ${type === key ? "ring-2 ring-brand" : ""}`}
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && type && (
        <form onSubmit={submit} className="card-pn p-7">
          <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-muted-foreground hover:text-foreground">← Trocar tipo</button>
          <h1 className="mt-3 text-2xl font-bold">Seus dados — {PLANS[type].label}</h1>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {type === "empresa" ? (
              <>
                <Field label="Razão Social *"><input required value={form.razao} onChange={(e) => upd("razao", e.target.value)} className={inputCls} /></Field>
                <Field label="CNPJ *"><input required value={form.cnpj} onChange={(e) => upd("cnpj", e.target.value)} className={inputCls} /></Field>
                <Field label="Setor *"><input required value={form.sector} onChange={(e) => upd("sector", e.target.value)} className={inputCls} /></Field>
              </>
            ) : (
              <>
                <Field label="Nome completo *"><input required value={form.fullName} onChange={(e) => upd("fullName", e.target.value)} className={inputCls} /></Field>
                <Field label="CPF *"><input required value={form.cpf} onChange={(e) => upd("cpf", e.target.value)} className={inputCls} /></Field>
              </>
            )}
            <Field label="E-mail *"><input type="email" required value={form.email} onChange={(e) => upd("email", e.target.value)} className={inputCls} /></Field>
            <Field label="Senha *"><input type="password" required minLength={6} value={form.password} onChange={(e) => upd("password", e.target.value)} className={inputCls} /></Field>
            <Field label="WhatsApp *"><input required value={form.whatsapp} onChange={(e) => upd("whatsapp", e.target.value)} className={inputCls} /></Field>
            <Field label="Cidade *"><input required value={form.city} onChange={(e) => upd("city", e.target.value)} className={inputCls} /></Field>
            <Field label="Estado (UF) *"><input required maxLength={2} value={form.state} onChange={(e) => upd("state", e.target.value.toUpperCase())} className={inputCls} /></Field>
            {type === "prestador" && (
              <Field label="Especialidade *"><input required value={form.specialty} onChange={(e) => upd("specialty", e.target.value)} className={inputCls} /></Field>
            )}
            {type !== "freelancer" && (
              <div className="sm:col-span-2">
                <Field label={type === "empresa" ? "Descrição da empresa *" : "Bio / Descrição *"}>
                  <textarea required rows={4} value={form.bio} onChange={(e) => upd("bio", e.target.value)} className={inputCls + " min-h-[100px] py-2"} />
                </Field>
              </div>
            )}
          </div>
          <label className="mt-5 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.terms} onChange={(e) => upd("terms", e.target.checked)} className="h-4 w-4 accent-[var(--brand-primary)]" />
            Li e aceito os <Link to="/termos" className="font-semibold text-brand hover:underline">termos de uso</Link>.
          </label>
          <button className="mt-6 h-12 w-full rounded-lg bg-brand font-semibold text-white shadow-sm transition hover:brightness-110">
            Criar conta e ir para ativação
          </button>
        </form>
      )}

      {step === 3 && type && (
        <div className="card-pn p-7">
          <h1 className="text-2xl font-bold">Quase lá! Ative seu cadastro 🎉</h1>
          <div className="mt-5 rounded-xl bg-secondary p-5">
            <div className="text-xs font-semibold uppercase text-muted-foreground">Resumo</div>
            <div className="mt-2 text-sm">
              <div><strong>Tipo:</strong> {PLANS[type].label}</div>
              <div><strong>Plano:</strong> {PLANS[type].price} — {PLANS[type].subtitle}</div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-border bg-card p-5">
            <h3 className="font-bold">📱 Como ativar seu cadastro</h3>
            <ol className="mt-3 space-y-2 text-sm text-foreground/85">
              <li>1. Realize o pagamento via Pix ou transferência</li>
              <li>2. Clique no botão abaixo e envie o comprovante pelo WhatsApp</li>
              <li>3. Nossa equipe confirma em até 24 horas</li>
              <li className="flex items-center gap-1.5">4. Você receberá um e-mail quando for aprovado <CheckCircle2 className="h-4 w-4 text-success" /></li>
            </ol>
          </div>

          <a
            href={whatsappPaymentLink({ type, fullName: form.fullName || form.razao, email: form.email })}
            target="_blank" rel="noopener noreferrer"
            className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-success font-semibold text-white shadow-md transition hover:brightness-110"
          >
            <MessageCircle className="h-5 w-5" /> Enviar comprovante pelo WhatsApp
          </a>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Seu perfil ficará visível após a confirmação do pagamento e aprovação da nossa equipe.
          </p>
          <Link to="/dashboard" className="mt-4 block text-center text-sm font-semibold text-brand hover:underline">
            Ir para meu painel →
          </Link>
        </div>
      )}
    </div>
  );
}

const inputCls = "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-ring";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
