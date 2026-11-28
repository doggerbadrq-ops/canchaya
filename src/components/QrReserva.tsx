"use client";

import { useEffect, useState } from "react";

/**
 * Lazy loading de una librería: `qrcode` solo se descarga cuando el usuario
 * confirma una reserva (no en la carga inicial de la página).
 */
export function QrReserva({ texto }: { texto: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    import("qrcode")
      .then((QRCode) => QRCode.toDataURL(texto, { width: 160, margin: 1, color: { dark: "#101828" } }))
      .then((url) => activo && setSrc(url))
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [texto]);

  if (!src) return <div className="mx-auto h-40 w-40 animate-pulse rounded-lg bg-slate-200" />;
  // eslint-disable-next-line @next/next/no-img-element -- data URL generado en el navegador
  return <img src={src} alt="Código QR de la reserva" width={160} height={160} className="mx-auto rounded-lg bg-white p-1" />;
}
