# Sesión 2 — Despliegue con Vercel

**Duración:** 2 h · **Rama de inicio:** `sesion-01` · **Rama de fin:** `sesion-02`

**Objetivo:** CanchaYa en producción en Vercel, con reservas reales en Supabase, variables por entorno y un Preview Deployment por cada PR.

## Qué cambia en el código

| Antes (sesión 1) | Ahora (sesión 2) |
| --- | --- |
| Reservas en `localStorage` | Reservas en **Supabase** (Postgres) |
| Todo corre en el navegador | **Serverless Functions** en `src/app/api/**/route.ts` |
| Sin configuración | `.env.example` + variables en Vercel por entorno |
| — | `/api/health` muestra entorno, commit y rama del deploy |
| — | Banda amarilla automática en los **Preview** |

Endpoints:

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/api/canchas` | Catálogo |
| GET | `/api/canchas/:id/disponibilidad?fecha=YYYY-MM-DD` | Turnos libres/ocupados |
| POST | `/api/reservas` | Crea reserva (400 inválida · 409 turno tomado) |
| GET | `/api/reservas?email=` | Reservas de un usuario |
| DELETE | `/api/reservas/:id?email=` | Cancela una reserva |
| GET | `/api/health` | Estado del despliegue |

## Agenda

| Min | Tema |
| --- | --- |
| 0–10 | ¿Qué es Vercel? Build → Deploy → Edge Network |
| 10–25 | Conectar GitHub con Vercel e importar el repo |
| 25–35 | Configuración del proyecto (preset, root, build, output) |
| 35–55 | Supabase + variables de entorno (Production / Preview / Development) |
| 55–75 | Preview Deployments: un PR = una URL |
| 75–90 | Serverless Functions: recorrido por `/api` y logs |
| 90–105 | Deploy automático vs manual (CLI) y rollback |
| 105–120 | Edge Network y Analytics (avance de la sesión 4) |

---

## 1. Crear la base de datos en Supabase

1. <https://supabase.com> → **New project** (región: `South America (São Paulo)`).
2. **SQL Editor → New query** → pega `supabase/migrations/001_reservas.sql` → **Run**.
3. **Project Settings → API**: copia `Project URL` y la clave `service_role`.

> 🔐 La `service_role` salta todas las reglas de seguridad: **solo en el servidor**, nunca con `NEXT_PUBLIC_`.

Local:

```bash
cp .env.example .env.local    # y pega tus valores
npm run dev
curl localhost:3000/api/health   # "baseDeDatos": "supabase"
```

Sin `.env.local` la app sigue funcionando con una base en memoria (`"baseDeDatos": "memoria"`).

## 2. Importar el repo en Vercel

1. <https://vercel.com/new> → **Continue with GitHub** → elige `canchaya` → **Import**.
2. Vercel detecta todo solo:

| Campo | Valor | Por qué |
| --- | --- | --- |
| Framework Preset | Next.js | Detectado por `next` en `package.json` |
| Root Directory | `./` | Cambiarlo si fuera un monorepo (`apps/web`) |
| Build Command | `npm run build` | Script del `package.json` |
| Output Directory | `.next` | Lo maneja el preset |
| Install Command | `npm install` | Respeta `.npmrc` |

3. **Production Branch:** `main` (Settings → Environments → Production).

## 3. Variables de entorno

**Settings → Environment Variables**:

| Variable | Production | Preview | Development |
| --- | --- | --- | --- |
| `SUPABASE_URL` | proyecto prod | proyecto prod (o uno de staging) | igual |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ *Sensitive* | ✅ | ✅ |
| `NEXT_PUBLIC_ANUNCIO` | `🎉 10% de descuento en tu primera reserva` | *(vacío)* | `🛠️ Entorno de desarrollo` |

- Las `NEXT_PUBLIC_*` se **incrustan en el build**: si cambias su valor, hay que **redeployar**.
- Traer las variables a tu máquina: `npx vercel link && npx vercel env pull .env.local`.

**Demo:** cambia `NEXT_PUBLIC_ANUNCIO` en Production → *Redeploy* → la banda verde cambia.

## 4. Preview Deployments

```bash
git switch develop && git pull
git switch -c feature/<tu-nombre>-texto-hero
# cambia algo visible en src/app/page.tsx
git commit -am "feat(landing): ajustar texto del hero"
git push -u origin HEAD
```

Abre el PR: el bot de Vercel comenta con la **URL del preview** (la banda amarilla dice "PREVIEW · rama …").
Pega la URL en la plantilla del PR y pide al compañero que revise **la app**, no solo el código.

Extra: **Vercel Toolbar → Comments** para comentar directo sobre el preview.

## 5. Serverless Functions

- Cada `route.ts` dentro de `src/app/api` se despliega como una función.
- Probar en el preview: `https://<preview>.vercel.app/api/health`.
- Ver logs: **Project → Logs** (filtra por `/api/reservas`, status `409`).
- ⚠️ Sin Supabase, la base en memoria **no sirve en Vercel**: cada invocación puede caer en otra instancia.

## 6. Deploy automático vs manual + rollback

| Disparador | Resultado |
| --- | --- |
| push / merge a `main` | Deploy a **Production** |
| push a cualquier otra rama / PR | **Preview** |
| `npx vercel` | Preview manual desde tu máquina |
| `npx vercel --prod` | Production manual |

**Rollback:** Deployments → elige el deploy anterior que estaba bien → **⋯ → Instant Rollback**. Es instantáneo porque no reconstruye: solo apunta el dominio a otro build.

**Ejercicio:** mergea un cambio que "rompe" el titular, verifica en producción y haz rollback en menos de 30 s.

## 7. Edge Network

- Los assets estáticos (`/_next/static`, `/images`) se sirven desde la CDN global de Vercel.
- Mira el header `x-vercel-cache: HIT` en DevTools → Network.
- `/api/health` muestra `region`: dónde corrió la función.

---

## ✅ Al terminar la sesión

- Producción en `https://canchaya-<equipo>.vercel.app` con reservas en Supabase.
- Cada PR tiene su Preview con banda amarilla.
- Todos hicieron al menos un rollback.
- Para la próxima sesión: decidir si comprar un dominio (≈ USD 10/año) o usar uno del instructor.
