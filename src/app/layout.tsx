import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import "./globals.css";

const titulo = Fraunces({ variable: "--font-titulo", subsets: ["latin"], weight: ["600", "700"] });
const corpo = Nunito({ variable: "--font-corpo", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Amigo Secreto",
  description: "Nosso amigo secreto de Natal",
};

export const viewport: Viewport = { themeColor: "#1c4f3a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${corpo.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <div className="neve" aria-hidden />
        <div className="relative z-10 flex min-h-full flex-col">{children}</div>
      </body>
    </html>
  );
}
