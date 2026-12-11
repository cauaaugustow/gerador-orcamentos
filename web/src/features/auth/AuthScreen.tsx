import type { FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthMode } from "@/types/domain";

type AuthScreenProps = {
  mode: AuthMode;
  busy: boolean;
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onToggleMode: () => void;
};

export function AuthScreen({ mode, busy, error, onSubmit, onToggleMode }: AuthScreenProps) {
  const isLogin = mode === "login";

  return (
    <main className="grid min-h-screen grid-cols-1 bg-card md:grid-cols-[52%_48%]">
      <section className="relative flex min-h-[280px] flex-col overflow-hidden bg-[radial-gradient(circle_at_94%_77%,#2e6864_0,#174e4f_36%,#123d40_75%)] p-7 text-white md:min-h-screen md:px-[8%] md:py-11">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-[180px] -bottom-[190px] size-[490px] rounded-full border border-white/15"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-[280px] -bottom-[280px] size-[700px] rounded-full border border-white/15"
        />

        <BrandLogo light />

        <div className="relative z-10 my-10 max-w-[650px] md:my-auto">
          <span className="text-[11px] font-extrabold tracking-[0.15em] text-[#f3b583]">
            SEU NEGÓCIO EM MOVIMENTO
          </span>
          <h1 className="my-3 text-[34px] leading-[1.11] font-extrabold tracking-[-0.065em] md:my-6 md:text-[clamp(46px,5.3vw,78px)]">
            Orçamentos claros.
            <br />
            <em className="text-[#efb17c] not-italic">Negócios fechados.</em>
          </h1>
          <p className="hidden max-w-[500px] text-[17px] leading-[1.7] text-[#d5e3df] md:block">
            Clientes, propostas e valores organizados em um só lugar. Mais tempo para fazer o que
            você faz melhor.
          </p>
          <div className="my-11 hidden h-px w-16 bg-[#e6ad82] md:block" />
          <span className="hidden text-[13px] text-[#d5e3df] md:inline">
            Simples de criar. Fácil de acompanhar.
          </span>
        </div>

        <div className="relative z-10 hidden text-[10px] font-bold tracking-[0.18em] text-[#9fbfba] md:block">
          GESTÃO DE ORÇAMENTOS PARA QUEM FAZ ACONTECER
        </div>
      </section>

      <section className="grid place-items-center px-6 py-10 md:p-9">
        <div className="w-full max-w-[410px]">
          <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
            BEM-VINDO AO ORÇA
          </span>
          <h2 className="mt-3 mb-2 text-[28px] leading-tight font-extrabold md:text-[34px]">
            {isLogin ? "Entre na sua conta" : "Crie sua conta"}
          </h2>
          <p className="mb-8 text-sm text-muted-foreground">
            {isLogin
              ? "Acesse seus clientes e orçamentos."
              : "Comece a organizar seus orçamentos hoje."}
          </p>

          <form onSubmit={onSubmit} className="grid gap-5">
            {!isLogin && (
              <div className="grid gap-2">
                <Label htmlFor="auth-name">Seu nome</Label>
                <Input
                  id="auth-name"
                  name="name"
                  required
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Como podemos chamar você?"
                />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="auth-email">E-mail</Label>
              <Input
                id="auth-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="voce@empresa.com.br"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="auth-password">Senha</Label>
              <Input
                id="auth-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder="Mínimo de 8 caracteres"
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button disabled={busy} size="lg" className="mt-2 w-full justify-between" type="submit">
              {busy ? "Aguarde..." : isLogin ? "Entrar" : "Criar conta"}
              <ArrowRight className="size-[18px]" strokeWidth={1.8} />
            </Button>
          </form>

          <p className="my-6 text-center text-[13px] text-muted-foreground">
            {isLogin ? "Ainda não tem uma conta?" : "Já tem uma conta?"}{" "}
            <button
              type="button"
              onClick={onToggleMode}
              className="font-extrabold text-primary hover:underline"
            >
              {isLogin ? "Cadastre-se" : "Entrar"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
