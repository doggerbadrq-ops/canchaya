"use client";

import { useReportWebVitals } from "next/web-vitals";

// En desarrollo imprime LCP, INP, CLS, FCP y TTFB en la consola del navegador.
// En producción las métricas las recoge Speed Insights.
export function WebVitals() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[web-vitals] ${metric.name}: ${Math.round(metric.value * 100) / 100} (${metric.rating})`);
    }
  });
  return null;
}
