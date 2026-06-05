import { createFileRoute } from "@tanstack/react-router";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { MessageCircle } from "lucide-react";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato | PrestadorNow" },
      { name: "description", content: "Fale com a equipe do PrestadorNow." },
    ],
    links: [{ rel: "canonical", href: "/contato" }],
  }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-bold">Fale conosco</h1>
      <p className="mt-3 text-muted-foreground">Prefere falar direto? Chame no WhatsApp.</p>
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-success px-6 py-3 font-semibold text-white shadow-md hover:brightness-110"
      >
        <MessageCircle className="h-5 w-5" /> Chamar no WhatsApp
      </a>
    </div>
  ),
});
