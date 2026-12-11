import type { FormEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ClientFormProps = {
  busy: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
};

export function ClientForm({ busy, onSubmit, onCancel }: ClientFormProps) {
  return (
    <Card className="mb-7 p-5 md:p-7">
      <form onSubmit={onSubmit}>
        <div className="mb-5 flex items-start justify-between">
          <h2 className="text-xl font-bold">Cadastrar cliente</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCancel}
            aria-label="Fechar formulário"
            className="size-8 text-[#8c9e9d]"
          >
            <X className="size-5" />
          </Button>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-5">
          <div className="grid gap-2">
            <Label htmlFor="client-name">Nome *</Label>
            <Input
              id="client-name"
              name="name"
              required
              maxLength={200}
              placeholder="Nome ou razão social"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-email">E-mail</Label>
            <Input
              id="client-email"
              type="email"
              name="email"
              placeholder="cliente@exemplo.com"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-phone">Telefone</Label>
            <Input
              id="client-phone"
              name="phone"
              maxLength={40}
              placeholder="(00) 00000-0000"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-document">CPF ou CNPJ</Label>
            <Input
              id="client-document"
              name="document"
              maxLength={40}
              placeholder="Documento"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="client-notes">Observações</Label>
          <Textarea
            id="client-notes"
            name="notes"
            maxLength={5000}
            rows={3}
            placeholder="Informações importantes sobre este cliente"
          />
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Salvando..." : "Salvar cliente"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
