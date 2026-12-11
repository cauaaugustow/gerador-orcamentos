import type { FormEvent } from "react";
import { ArrowRight, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { Client, ItemInput } from "@/types/domain";

type ProposalFormProps = {
  clients: Client[];
  items: ItemInput[];
  busy: boolean;
  onItemsChange: (items: ItemInput[]) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  onCreateClientFirst: () => void;
};

export function ProposalForm({
  clients,
  items,
  busy,
  onItemsChange,
  onSubmit,
  onCancel,
  onCreateClientFirst,
}: ProposalFormProps) {
  function updateItem(index: number, field: keyof ItemInput, value: string) {
    onItemsChange(
      items.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)),
    );
  }

  function addItem() {
    onItemsChange([...items, { description: "", unit: "un", quantity: "1", unitPrice: "0.00" }]);
  }

  function removeItem(index: number) {
    onItemsChange(items.filter((_, i) => i !== index));
  }

  return (
    <Card className="mb-7 p-5 md:p-7">
      <form onSubmit={onSubmit}>
        <div className="mb-5 flex items-start justify-between">
          <div>
            <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
              NOVA PROPOSTA
            </span>
            <h2 className="mt-2 text-xl font-bold">Criar orçamento</h2>
          </div>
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

        {clients.length === 0 ? (
          <div className="rounded-lg bg-[#f7faf9] p-6 text-[13px] text-[#718784]">
            Cadastre um cliente antes de criar um orçamento.{" "}
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={onCreateClientFirst}
              className="mt-3 flex h-auto p-0 text-xs font-extrabold"
            >
              Cadastrar cliente <ArrowRight className="size-4" strokeWidth={1.8} />
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-5">
              <div className="grid gap-2">
                <Label htmlFor="proposal-client">Cliente *</Label>
                <Select id="proposal-client" name="clientId" required defaultValue="">
                  <option value="" disabled>
                    Selecione um cliente
                  </option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="proposal-title">Título do orçamento *</Label>
                <Input
                  id="proposal-title"
                  name="title"
                  required
                  maxLength={200}
                  placeholder="Ex.: Instalação elétrica"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="proposal-valid">Validade</Label>
                <Input id="proposal-valid" type="date" name="validUntil" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="proposal-discount">Desconto (R$)</Label>
                <Input
                  id="proposal-discount"
                  type="number"
                  name="discount"
                  min="0"
                  step="0.01"
                  defaultValue="0"
                />
              </div>
            </div>

            <Separator className="mt-8 mb-6" />

            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[15px] font-bold">Itens do orçamento</h3>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={addItem}
                disabled={items.length >= 100}
                className="h-auto p-0 text-xs font-extrabold"
              >
                <Plus className="size-4" strokeWidth={1.8} /> Adicionar item
              </Button>
            </div>

            <div className="mb-6 grid gap-3.5">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-[1fr_1fr_1fr_32px] items-end gap-2.5 md:grid-cols-[minmax(160px,2fr)_minmax(70px,0.65fr)_minmax(80px,0.7fr)_minmax(110px,0.9fr)_32px]"
                >
                  <div className="col-span-full grid gap-2 md:col-span-1">
                    <Label htmlFor={`item-desc-${index}`}>Descrição *</Label>
                    <Input
                      id={`item-desc-${index}`}
                      required
                      maxLength={500}
                      value={item.description}
                      onChange={(event) => updateItem(index, "description", event.target.value)}
                      placeholder="Serviço ou produto"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`item-unit-${index}`}>Unidade</Label>
                    <Input
                      id={`item-unit-${index}`}
                      required
                      maxLength={30}
                      value={item.unit}
                      onChange={(event) => updateItem(index, "unit", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`item-qty-${index}`}>Qtd.</Label>
                    <Input
                      id={`item-qty-${index}`}
                      required
                      type="number"
                      min="0.01"
                      max="9999.99"
                      step="0.01"
                      value={item.quantity}
                      onChange={(event) => updateItem(index, "quantity", event.target.value)}
                    />
                  </div>
                  <div className="col-span-2 grid gap-2 md:col-span-1">
                    <Label htmlFor={`item-price-${index}`}>Valor unit. (R$)</Label>
                    <Input
                      id={`item-price-${index}`}
                      required
                      type="number"
                      min="0"
                      max="1000000"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(event) => updateItem(index, "unitPrice", event.target.value)}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={items.length === 1}
                    onClick={() => removeItem(index)}
                    aria-label={`Remover item ${index + 1}`}
                    className="h-11 w-8 text-[#b9776d] hover:bg-transparent hover:text-destructive"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="mb-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-5">
              <div className="grid gap-2">
                <Label htmlFor="proposal-payment">Condições de pagamento</Label>
                <Textarea
                  id="proposal-payment"
                  name="paymentTerms"
                  maxLength={5000}
                  rows={3}
                  placeholder="Ex.: 50% na aprovação e 50% na entrega"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="proposal-notes">Observações</Label>
                <Textarea
                  id="proposal-notes"
                  name="notes"
                  maxLength={5000}
                  rows={3}
                  placeholder="Detalhes adicionais"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancelar
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Criando..." : "Criar orçamento"}
              </Button>
            </div>
          </>
        )}
      </form>
    </Card>
  );
}
