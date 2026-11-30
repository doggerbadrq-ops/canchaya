import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AvisoEntorno } from "@/components/AvisoEntorno";
import { WebVitals } from "@/components/WebVitals";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CanchaYa — Reserva tu cancha en minutos",
    template: "%s · CanchaYa",
  },
  description:
    "Encuentra y reserva canchas de fútbol, pádel, tenis, vóley y básquet en Lima. Horarios en tiempo real y confirmación inmediata.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-PE">
      <body className="flex min-h-screen flex-col">
        <AvisoEntorno />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WebVitals />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
