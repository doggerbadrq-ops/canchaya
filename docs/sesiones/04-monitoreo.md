# Sesión 4 — Monitoreo y observabilidad

**Duración:** 2 h · **Rama de inicio:** `sesion-03` · **Rama de fin:** `sesion-04`

**Objetivo:** enterarnos de los errores **antes** que el usuario. Configuramos Sentry, Vercel Analytics, Speed Insights, logs estructurados y monitoreo de uptime.

## Qué cambia en el código

| Archivo | Qué hace |
| --- | --- |
| `instrumentation-client.ts` | Sentry en el navegador (React) + Session Replay en errores |
| `instrumentation.ts` + `sentry.server.config.ts` / `sentry.edge.config.ts` | Sentry en Serverless Functions y Edge |
| `next.config.ts` | `withSentryConfig`: source maps + túnel `/monitoring` |
| `src/app/error.tsx`, `global-error.tsx` | Pantallas de error que reportan a Sentry |
| `src/app/debug` + `/api/debug-sentry` | Laboratorio para generar errores a propósito |
| `src/lib/server/logger.ts` | Logs en JSON (`evento`, `nivel`, `ms`, email enmascarado) |
| `src/app/api/health` | Verifica la BD; responde **503** si falla |
| `layout.tsx` | `<Analytics />`, `<SpeedInsights />` y Web Vitals en consola |
| `Reservador.tsx` | Evento personalizado `track("reserva_creada")` |

## Agenda

| Min | Tema |
| --- | --- |
| 0–10 | ¿Por qué monitorear? Una app sin monitoreo está ciega |
| 10–40 | Sentry: crear proyecto, DSN y primer error capturado |
| 40–55 | Alertas por email y Slack |
| 55–70 | Vercel Analytics: tráfico, visitantes y rutas |
| 70–85 | Core Web Vitals con Speed Insights (LCP, **INP**, CLS) |
| 85–105 | Logs en producción: leer y filtrar |
| 105–120 | Uptime monitoring con UptimeRobot / Better Stack |

---

## 1. Sentry: primer error capturado

1. <https://sentry.io> → **Create project** → plataforma **Next.js** → nombre `canchaya`.
2. Copia el **DSN** y agrégalo en Vercel como `NEXT_PUBLIC_SENTRY_DSN` (los 3 entornos).
3. Opcional, para ver tu código original en el stack trace: `SENTRY_ORG`, `SENTRY_PROJECT` y `SENTRY_AUTH_TOKEN` (*Sensitive*).
4. Redeploy → abre `/debug` en el **preview** y prueba los 4 botones.

| Botón | Dónde ocurre | Qué ver en Sentry |
| --- | --- | --- |
| Error en el navegador | Cliente | Navegador, SO, URL, breadcrumbs (clics previos) |
| Error de render | Cliente (React) | Session Replay del error |
| Error en el servidor | Serverless Function | Stack trace del `route.ts`, región, release (commit) |
| Evento manual | Cliente | `captureMessage` con nivel *warning* |

> En producción `/api/debug-sentry` devuelve 404, salvo que definas `HABILITAR_DEBUG=true`.

**Tip:** `release = VERCEL_GIT_COMMIT_SHA`, así Sentry dice **en qué deploy** apareció el error. Si algo falla, cruza con **Instant Rollback** (sesión 2).

## 2. Alertas y notificaciones

- **Alerts → Create Alert → Issues** → "A new issue is created" → email.
- Regla de volumen: "más de 10 eventos en 5 minutos" en `environment:production`.
- **Settings → Integrations → Slack** → canal `#canchaya-alertas`.

**Ejercicio:** cada alumno crea una alerta y dispara el botón 3 desde su preview.

## 3. Vercel Analytics

**Project → Analytics → Enable**. El componente `<Analytics />` ya está en el layout.

- Visitantes únicos, páginas vistas, rutas más visitadas, países, dispositivos y referrers.
- **Evento personalizado:** `reserva_creada` con `deporte`, `distrito` y `precio`. Puedes armar el funnel `/canchas` → `/canchas/[id]` → `reserva_creada`.

> Los eventos personalizados requieren plan Pro. En Hobby se ven las páginas vistas.

> En local verás un 404 de `/_vercel/insights/script.js`: es normal, ese script solo existe en Vercel.

## 4. Core Web Vitals

| Métrica | Mide | Bueno |
| --- | --- | --- |
| **LCP** (Largest Contentful Paint) | Cuánto tarda en verse lo principal | ≤ 2.5 s |
| **INP** (Interaction to Next Paint) | Qué tan rápido responde a clics y teclas | ≤ 200 ms |
| **CLS** (Cumulative Layout Shift) | Cuánto "salta" el contenido | ≤ 0.1 |

> **INP reemplazó a FID** como Core Web Vital en marzo de 2024.

- **Speed Insights → Enable**: datos de usuarios reales por ruta y por dispositivo.
- En `npm run dev` abre la consola: `[web-vitals] LCP: …`.
- 🔎 Mira el LCP de `/canchas/[id]`: la foto de 1.4 MB lo dispara. Lo arreglamos en la sesión 5.

## 5. Logs en producción

**Project → Logs**. Cada request a `/api/*` deja líneas JSON:

```json
{"nivel":"info","evento":"reserva_creada","entorno":"production","canchaId":"padel-surco","hora":20,"email":"an***@correo.pe","ms":143}
```

Filtros útiles:

- `evento:reserva_creada` → ¿cuántas reservas hubo?
- `nivel:error` o status `500` → ¿qué está fallando?
- `evento:turno_ocupado` → ¿hay demanda que no estamos cubriendo?
- Ruta `/api/reservas`, status `409`, últimas 24 h.

> Nunca registres datos sensibles (contraseñas, tokens, emails completos). Por eso `enmascararEmail()`.

**Ejercicio:** provoca un `409` reservando el mismo turno dos veces y encuéntralo en Logs.

## 6. Uptime monitoring

**UptimeRobot** (gratis, chequeo cada 5 min) o **Better Stack** (status page bonita):

1. Nuevo monitor HTTP(s) → `https://canchaya.pe/api/health`.
2. Palabra clave esperada: `"status":"ok"` (o solo status 200).
3. Alerta por email o Telegram.
4. Crea una **status page pública**: `status.canchaya.pe` (CNAME, como en la sesión 3).

**Demo:** en un preview, pon una `SUPABASE_URL` inválida → `/api/health` responde **503** → la alerta llega.

---

## ✅ Al terminar la sesión

- Errores de cliente y servidor llegan a Sentry con release y entorno.
- Al menos una alerta configurada (email o Slack).
- Analytics y Speed Insights activos.
- `/api/health` monitoreado cada minuto.
