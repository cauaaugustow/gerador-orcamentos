export type User = {
  id: string;
  name: string;
  email: string;
};

export type Client = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  document: string | null;
  createdAt: string;
};

export type ProposalItem = {
  id: string;
  description: string;
  quantity: string;
  unit: string;
  unitPriceCents: number;
  totalCents: number;
};

export type Proposal = {
  id: string;
  code: number;
  title: string;
  status: string;
  totalCents: number;
  subtotalCents: number;
  discountCents: number;
  createdAt: string;
  validUntil: string | null;
  notes: string | null;
  paymentTerms: string | null;
  client: Client;
  items?: ProposalItem[];
};

export type ItemInput = {
  description: string;
  unit: string;
  quantity: string;
  unitPrice: string;
};

export type View = "overview" | "clients" | "proposals";

export type AuthMode = "login" | "register";
