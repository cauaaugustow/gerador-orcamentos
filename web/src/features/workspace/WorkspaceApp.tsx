"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { LoadingScreen } from "@/components/shared/LoadingScreen";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AuthScreen } from "@/features/auth/AuthScreen";
import { ClientsView } from "@/features/clients/ClientsView";
import { OverviewView } from "@/features/overview/OverviewView";
import { ProposalDetail } from "@/features/proposals/ProposalDetail";
import { ProposalsView } from "@/features/proposals/ProposalsView";
import { apiRequest } from "@/lib/client/api";
import { toCents } from "@/lib/client/formatters";
import type { AuthMode, Client, ItemInput, Proposal, User, View } from "@/types/domain";

const defaultItem: ItemInput = {
  description: "",
  unit: "un",
  quantity: "1",
  unitPrice: "0.00",
};

export function WorkspaceApp() {
  const [user, setUser] = useState<User | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [view, setView] = useState<View>("overview");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [showClientForm, setShowClientForm] = useState(false);
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [items, setItems] = useState<ItemInput[]>([{ ...defaultItem }]);

  const refresh = useCallback(async () => {
    const [nextClients, nextProposals] = await Promise.all([
      apiRequest<Client[]>("/clients"),
      apiRequest<Proposal[]>("/proposals"),
    ]);
    setClients(nextClients);
    setProposals(nextProposals);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const current = await apiRequest<User>("/me");
        if (!active) return;
        setUser(current);
        await refresh();
      } catch (cause) {
        if (active && cause instanceof Error && cause.message !== "Entre para continuar") {
          setError(cause.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form);
    try {
      const result = await apiRequest<{ user: User }>(`/auth/${authMode}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setUser(result.user);
      await refresh();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await apiRequest("/auth/logout", { method: "POST" });
    setUser(null);
    setClients([]);
    setProposals([]);
    setView("overview");
    setSelectedProposal(null);
    setError("");
  }

  async function createClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(
      [...form].filter(([, value]) => String(value).trim() !== ""),
    );
    try {
      await apiRequest("/clients", { method: "POST", body: JSON.stringify(payload) });
      await refresh();
      setShowClientForm(false);
      formElement.reset();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function createProposal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const validUntil = String(form.get("validUntil") || "");
    const payload = {
      clientId: String(form.get("clientId")),
      title: String(form.get("title")),
      notes: String(form.get("notes") || ""),
      paymentTerms: String(form.get("paymentTerms") || ""),
      ...(validUntil ? { validUntil: new Date(`${validUntil}T12:00:00`).toISOString() } : {}),
      discountCents: toCents(String(form.get("discount") || "0")),
      items: items.map((item) => ({
        description: item.description,
        unit: item.unit,
        quantity: item.quantity.replace(",", "."),
        unitPriceCents: toCents(item.unitPrice),
      })),
    };
    try {
      const proposal = await apiRequest<Proposal>("/proposals", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await refresh();
      setShowProposalForm(false);
      setItems([{ ...defaultItem }]);
      setSelectedProposal(proposal);
      setView("proposals");
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function openProposal(id: string) {
    setError("");
    try {
      setSelectedProposal(await apiRequest<Proposal>(`/proposals/${id}`));
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  function navigate(next: View) {
    setView(next);
    setSelectedProposal(null);
    setShowClientForm(false);
    setShowProposalForm(false);
    setError("");
  }

  function openNewProposal() {
    navigate("proposals");
    setShowProposalForm(true);
  }

  function openNewClient() {
    navigate("clients");
    setShowClientForm(true);
  }

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <AuthScreen
        mode={authMode}
        busy={busy}
        error={error}
        onSubmit={authenticate}
        onToggleMode={() => {
          setAuthMode(authMode === "login" ? "register" : "login");
          setError("");
        }}
      />
    );
  }

  return (
    <div className="block min-h-screen md:grid md:grid-cols-[205px_minmax(0,1fr)] lg:grid-cols-[248px_minmax(0,1fr)]">
      <Sidebar
        user={user}
        view={view}
        onNavigate={navigate}
        onNewProposal={openNewProposal}
        onLogout={logout}
      />

      <main className="min-w-0">
        <Topbar view={view} />

        {error && (
          <div className="mx-5 mt-4 md:mx-7 lg:mx-11 lg:mt-5">
            <Alert variant="destructive" className="flex items-center justify-between gap-4">
              <AlertDescription>{error}</AlertDescription>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Fechar aviso"
                className="shrink-0 opacity-80 hover:opacity-100"
              >
                <X className="size-4" />
              </button>
            </Alert>
          </div>
        )}

        {selectedProposal ? (
          <ProposalDetail
            proposal={selectedProposal}
            onBack={() => setSelectedProposal(null)}
            onProposalUpdated={(updated) => {
              setSelectedProposal(updated);
              setProposals((current) =>
                current.map((item) => (item.id === updated.id ? { ...item, status: updated.status } : item)),
              );
            }}
          />
        ) : view === "overview" ? (
          <OverviewView
            user={user}
            clients={clients}
            proposals={proposals}
            onNewProposal={openNewProposal}
            onViewAllProposals={() => navigate("proposals")}
            onOpenProposal={openProposal}
          />
        ) : view === "clients" ? (
          <ClientsView
            clients={clients}
            busy={busy}
            showForm={showClientForm}
            onToggleForm={() => setShowClientForm(!showClientForm)}
            onCloseForm={() => setShowClientForm(false)}
            onCreateClient={createClient}
          />
        ) : (
          <ProposalsView
            clients={clients}
            proposals={proposals}
            items={items}
            busy={busy}
            showForm={showProposalForm}
            onItemsChange={setItems}
            onToggleForm={() => setShowProposalForm(!showProposalForm)}
            onCloseForm={() => setShowProposalForm(false)}
            onCreateProposal={createProposal}
            onCreateClientFirst={openNewClient}
            onOpenProposal={openProposal}
          />
        )}
      </main>
    </div>
  );
}
