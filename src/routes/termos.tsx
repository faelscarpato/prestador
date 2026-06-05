import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Uso e Privacidade | PrestadorNow" },
      { name: "description", content: "Termos de uso, política de privacidade e LGPD do PrestadorNow." },
    ],
    links: [{ rel: "canonical", href: "/termos" }],
  }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-bold">Termos de Uso e Privacidade</h1>
      <div className="prose mt-6 max-w-none text-sm text-foreground/85">
        <h2 className="mt-6 text-lg font-bold">1. Uso da plataforma</h2>
        <p>O PrestadorNow conecta prestadores, empresas e solicitantes de freelancer. Ao usar, você concorda com estas regras.</p>
        <h2 className="mt-6 text-lg font-bold">2. Privacidade e LGPD</h2>
        <p>Coletamos dados estritamente necessários para o funcionamento da plataforma. Você pode solicitar exclusão a qualquer momento.</p>
        <h2 className="mt-6 text-lg font-bold">3. Pagamentos</h2>
        <p>Pagamentos são confirmados manualmente por nossa equipe via comprovante enviado pelo WhatsApp.</p>
        <h2 className="mt-6 text-lg font-bold">4. Moderação</h2>
        <p>Reservamo-nos o direito de suspender perfis que violem nossos princípios.</p>
      </div>
    </div>
  ),
});
