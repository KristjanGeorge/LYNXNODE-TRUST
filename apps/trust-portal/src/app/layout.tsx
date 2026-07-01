import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LynxNode Trust Portal',
  description: 'Trust Provider Portal — NEUROTOKEN Compliance Dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-trust-950 text-white antialiased">{children}</body>
    </html>
  );
}
