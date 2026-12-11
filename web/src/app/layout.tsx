import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orça | Gerador de orçamentos",
  description: "Organize clientes e crie orçamentos em minutos.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
