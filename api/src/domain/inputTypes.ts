export type CredentialsInput = { email: string; password: string };
export type RegisterInput = CredentialsInput & { name: string };

export type ClientInput = {
  name: string;
  email?: string | undefined;
  phone?: string | undefined;
  document?: string | undefined;
  notes?: string | undefined;
};

export type ProposalInput = {
  clientId: string;
  title: string;
  notes?: string | undefined;
  paymentTerms?: string | undefined;
  validUntil?: string | undefined;
  discountCents: number;
  items: Array<{
    description: string;
    unit: string;
    quantity: string;
    unitPriceCents: number;
  }>;
};

export type SendProposalInput = {
  recipientEmail?: string | undefined;
  message?: string | undefined;
};
