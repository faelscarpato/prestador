import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar | PrestadorNow" },
      { name: "description", content: "Acesse sua conta PrestadorNow." },
    ],
    links: [{ rel: "canonical", href: "/login" }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Bem-vindo de volta!");
    // Roles will determine destination on dashboard
    const { data: roles } = await supabase.from("user_roles").select("role").limit(1);
    if (roles?.some((r) => r.role === "admin")) navigate({ to: "/admin" });
    else navigate({ to: "/dashboard" });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center px-4 py-12">
      <Link to="/"><img src={logo} alt="PrestadorNow" className="h-8 w-auto" width={1536} height={1024} /></Link>
      <div className="card-pn mt-8 w-full p-7">
        <h1 className="text-2xl font-bold">Entrar</h1>
        <p className="mt-1 text-sm text-muted-foreground">Acesse seu painel.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">E-mail</label>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Senha</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring"
            />
          </div>
          <button disabled={loading} className="h-11 w-full rounded-lg bg-brand font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60">
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Não tem conta? <Link to="/cadastro" className="font-semibold text-brand hover:underline">Cadastre-se</Link>
        </p>
      </div>
    </div>
  );
}
