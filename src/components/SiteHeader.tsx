import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const navItems = [
  { to: "/prestadores", label: "Prestadores" },
  { to: "/vagas", label: "Vagas" },
  { to: "/freelancers", label: "Freelancers" },
  { to: "/sobre", label: "Sobre" },
];

export function SiteHeader() {
  const [authed, setAuthed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setAuthed(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setAuthed(!!s));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/85 backdrop-blur supports-[backdrop-filter]:bg-card/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-dark text-[13px] font-extrabold tracking-tight text-white shadow-md shadow-brand/25"
          >
            PN
          </span>
          <span className="text-lg font-extrabold tracking-tight text-foreground">
            Prestador<span className="text-brand">Now</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          {navItems.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              className={`text-sm font-medium transition-colors ${
                pathname.startsWith(i.to) ? "text-brand" : "text-foreground/80 hover:text-foreground"
              }`}
            >
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {authed ? (
            <Link to="/dashboard" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110">
              Meu painel
            </Link>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-foreground/80 transition hover:text-foreground">Entrar</Link>
              <Link to="/cadastro" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110">Cadastre-se</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
