import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-20 hidden border-t border-border bg-card md:block">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4">
        <div>
          <h3 className="text-base font-bold text-foreground">PrestadorNow</h3>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Encontre prestadores verificados, vagas reais e freelancers em todo o Brasil.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-foreground">Plataforma</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/prestadores" className="hover:text-foreground">Prestadores</Link></li>
            <li><Link to="/vagas" className="hover:text-foreground">Vagas</Link></li>
            <li><Link to="/freelancers" className="hover:text-foreground">Freelancers</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-foreground">Empresa</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/sobre" className="hover:text-foreground">Sobre</Link></li>
            <li><Link to="/contato" className="hover:text-foreground">Contato</Link></li>
            <li><Link to="/termos" className="hover:text-foreground">Termos</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-foreground">Conta</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/login" className="hover:text-foreground">Entrar</Link></li>
            <li><Link to="/cadastro" className="hover:text-foreground">Cadastre-se</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PrestadorNow — Feito no Brasil 🇧🇷
      </div>
    </footer>
  );
}
