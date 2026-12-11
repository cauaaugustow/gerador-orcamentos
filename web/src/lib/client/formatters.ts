export const statusNames: Record<string, string> = {
  DRAFT: "Rascunho",
  SENT: "Enviado",
  APPROVED: "Aprovado",
  REJECTED: "Recusado",
  EXPIRED: "Expirado",
};

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function formatFullDate(value: Date = new Date()): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
  }).format(value);
}

export function formatProposalCode(code: number): string {
  return String(code).padStart(4, "0");
}

export function toCents(value: string): number {
  return Math.round(Number(value.replace(",", ".")) * 100);
}
