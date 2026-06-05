import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre | PrestadorNow" },
      { name: "description", content: "Conheça o PrestadorNow — plataforma brasileira que conecta prestadores, empresas e freelancers." },
    ],
    links: [{ rel: "canonical", href: "/sobre" }],
  }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-bold">Sobre o PrestadorNow</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Nossa missão é conectar quem precisa de serviços a profissionais de confiança,
        em qualquer cidade do Brasil, de forma simples e direta.
      </p>
      <div className="card-pn mt-8 p-6">
        <h2 className="font-bold">Como funciona</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Prestadores e empresas se cadastram, ativam o perfil enviando o comprovante de pagamento
          pelo WhatsApp, e passam a ser encontrados por milhares de pessoas na sua região.
        </p>
      </div>
    </div>
  ),
});
