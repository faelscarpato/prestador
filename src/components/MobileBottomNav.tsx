import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Search, Briefcase, Lightbulb, User } from "lucide-react";

const items = [
  { to: "/", icon: Home, label: "Início" },
  { to: "/prestadores", icon: Search, label: "Buscar" },
  { to: "/vagas", icon: Briefcase, label: "Vagas" },
  { to: "/freelancers", icon: Lightbulb, label: "Freelas" },
  { to: "/dashboard", icon: User, label: "Conta" },
] as const;

export function MobileBottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {items.map(({ to, icon: Icon, label }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <li key={to}>
              <Link
                to={to}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active ? "text-brand" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
