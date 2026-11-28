# ⚽ CanchaYa

**Reserva canchas deportivas en Lima en minutos.** Fútbol, pádel, tenis, vóley y básquet, con horarios disponibles en tiempo real y confirmación inmediata.

> Proyecto oficial del **Programa de Especialización en Despliegue Continuo de Software con Vercel**.
> El mismo proyecto evoluciona sesión tras sesión: cada sesión tiene su propia rama con el avance acumulado.

---

## 🚀 Empezar

Requisitos: **Node.js 20+** y **Git**.

```bash
git clone https://github.com/<tu-usuario>/canchaya.git
cd canchaya
npm install
npm run dev
```

Abre <http://localhost:3000>.

| Script              | Qué hace                              |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Servidor de desarrollo                |
| `npm run build`     | Build de producción (lo que corre Vercel) |
| `npm start`         | Sirve el build de producción          |
| `npm run lint`      | ESLint                                |
| `npm run typecheck` | Verifica tipos con TypeScript         |
| `npm test`          | Tests unitarios con Vitest            |

## 🧱 Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Vitest** para tests
- Desde la sesión 2: **Supabase** (Postgres) + **Vercel Serverless Functions**
- Desde la sesión 4: **Sentry**, **Vercel Analytics** y **Speed Insights**

## 🌳 Mapa de ramas del curso

Cada rama `sesion-XX` contiene **todo lo de las sesiones anteriores + lo nuevo**. Para empezar una sesión, partes de la rama de la sesión anterior.

| Rama | Sesión | Qué agrega |
| --- | --- | --- |
| `main` | Punto de partida | App funcionando con datos de demo (reservas en `localStorage`) |
| `sesion-01` | Control de versiones con GitHub | Git Flow, Conventional Commits, plantilla de PR, GitHub Actions (CI), feature "compartir por WhatsApp" |
| `sesion-02` | Despliegue con Vercel | Supabase, API serverless (`/api/*`), variables de entorno, preview deployments |
| `sesion-03` | Dominio y configuración web | `vercel.json` (redirects 301/302, rewrites, headers de caché), subdominio `admin.` |
| `sesion-04` | Monitoreo y observabilidad | Sentry, Vercel Analytics, Speed Insights, logs estructurados, `/api/health` para uptime |
| `sesion-05` | Seguridad y performance | Headers de seguridad (CSP), validación con Zod, rate limiting, CORS, RLS, `next/image`, lazy loading, bundle analysis, memoization |

Ramas de práctica (sesión 1):

- `practica/commits-desordenados` → commits mal escritos para reescribir con Conventional Commits.
- `practica/conflicto-titulo-a` y `practica/conflicto-titulo-b` → cambian la misma línea del titular; al fusionar ambas en `develop` se genera un conflicto real.

## 📁 Estructura

```
src/
├── app/                 # Rutas (App Router)
│   ├── page.tsx         # Landing
│   ├── canchas/         # Listado y detalle de canchas
│   └── mis-reservas/    # Reservas del usuario
├── components/          # Componentes de UI
└── lib/                 # Lógica: canchas, turnos, precios, reservas
public/images/canchas/   # Fotos de las canchas
docs/                    # Guías por sesión
```

## 🤝 Contribuir

Lee [`CONTRIBUTING.md`](CONTRIBUTING.md) (se agrega en la sesión 1).
