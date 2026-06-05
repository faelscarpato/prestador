export const WHATSAPP_NUMBER = "5519995466902";

export const PLANS = {
  prestador: { label: "Prestador de Serviço", price: "R$ 30,00", subtitle: "Pagamento único, válido por 1 ano", planKey: "single_30" as const },
  empresa:   { label: "Empresa", price: "R$ 12,90/mês", subtitle: "Assinatura mensal, até 5 vagas ativas", planKey: "monthly_12" as const },
  freelancer:{ label: "Solicitante de Freelancer", price: "R$ 10,00 por projeto", subtitle: "Cobrado a cada publicação", planKey: "per_request_10" as const },
} as const;

export type AccountType = keyof typeof PLANS;

export function whatsappPaymentLink(opts: {
  type: AccountType;
  fullName: string;
  email: string;
}) {
  const plan = PLANS[opts.type];
  const msg = `Olá! Acabei de me cadastrar no PrestadorNow.\nTipo de conta: ${plan.label}\nNome: ${opts.fullName}\nE-mail: ${opts.email}\nPlano: ${plan.price} — ${plan.subtitle}\nSegue o comprovante de pagamento em anexo. 😊`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
