import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Explorador de Arquivos',
  description: 'Aplicação web moderna de explorador de arquivos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
