# Sesión 5 — Seguridad en producción + Optimización y performance

**Duración:** 2 h · **Rama de inicio:** `sesion-04` · **Rama de fin:** `sesion-05`

**Objetivo:** cerrar los huecos de seguridad que dejamos a propósito y hacer que CanchaYa cargue rápido, midiendo antes y después.

## Qué cambia en el código

| Seguridad | Performance |
| --- | --- |
| Headers HTTP con **CSP** en `next.config.ts` | `next/image` con AVIF/WebP y `sizes` responsivos |
| Validación con **Zod** (`.strict()` rechaza `"precio": 1`) | `preload` en la imagen LCP |
| **Rate limiting** por IP (429 + `Retry-After`) | Sin `lodash`: JavaScript nativo |
| **CORS** con lista blanca (`ALLOWED_ORIGINS`) | `useMemo`, `useCallback` y `memo` en el listado |
| **Basic Auth** en `/admin` (`ADMIN_USER` / `ADMIN_PASSWORD`) | QR de la reserva cargado bajo demanda (`next/dynamic`) |
| **RLS** en Supabase (`002_seguridad.sql`) | `npm run analyze` (bundle analyzer de Turbopack) |
| `npm audit` en CI + Dependabot | Caché: imágenes 30 días, `/api/canchas` en CDN |

## Agenda

| Min | Tema |
| --- | --- |
| 0–5 | La seguridad es responsabilidad del desarrollador |
| 5–15 | Secretos: `NEXT_PUBLIC_` vs privadas; buscar fugas en el bundle |
| 15–30 | Headers de seguridad y CSP |
| 30–40 | CORS en la API, Supabase y Edge Functions |
| 40–50 | Rate limiting |
| 50–55 | `npm audit` y dependencias desactualizadas |
| 55–60 | Checklist de lanzamiento |
| 60–70 | ¿Por qué importa el rendimiento? Lighthouse **antes** |
| 70–85 | Imágenes: `next/image`, AVIF/WebP, lazy loading |
| 85–95 | Code splitting y lazy loading de componentes |
| 95–105 | Bundle analysis |
| 105–112 | Memoization en React |
| 112–120 | Estrategias de caché + Lighthouse **después** |

---

# Parte 1 · Seguridad

## 1. Variables de entorno y secretos

| Variable | ¿Llega al navegador? | Ejemplo |
| --- | --- | --- |
| `NEXT_PUBLIC_*` | **Sí**, queda incrustada en el JavaScript | `NEXT_PUBLIC_ANUNCIO`, `NEXT_PUBLIC_SENTRY_DSN` |
| sin prefijo | No, solo en el servidor | `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD` |

**Demo de la fuga:** renombra temporalmente `SUPABASE_SERVICE_ROLE_KEY` a `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`, haz el build y busca:

```bash
npm run build && grep -rl "eyJ" .next/static/   # 😱 la clave está en un .js público
```

Defensas que ya tiene el proyecto:

- `import "server-only"` en `src/lib/server/*`: el build **falla** si un componente cliente lo importa.
- `.env*.local` en `.gitignore`.
- En Vercel, marca las claves como **Sensitive** (nadie puede volver a leerlas desde el panel).
- Si una clave se filtró: **rótala**. Borrar el commit no basta.

## 2. Headers de seguridad HTTP

```bash
curl -sI https://canchaya.pe | grep -iE "content-security|x-frame|x-content|strict|permissions"
```

| Header | Protege contra |
| --- | --- |
| `Content-Security-Policy` | XSS: solo se ejecutan scripts de orígenes permitidos |
| `X-Frame-Options: DENY` + `frame-ancestors 'none'` | Clickjacking (meter tu web en un iframe) |
| `X-Content-Type-Options: nosniff` | Que el navegador "adivine" el tipo de un archivo |
| `Strict-Transport-Security` | Que alguien fuerce HTTP en lugar de HTTPS |
| `Permissions-Policy` | Uso de cámara, micrófono o geolocalización |

**Demo CSP:** en la consola de producción ejecuta
`const s=document.createElement('script');s.src='https://example.com/x.js';document.body.append(s)`
→ *Refused to load the script…* ✅

Califica el sitio en <https://securityheaders.com>. Objetivo: **A**.

> `'unsafe-inline'` sigue en `script-src` porque Next.js inyecta scripts inline. El siguiente nivel es una CSP con **nonces** generados en `proxy.ts` (hace todas las páginas dinámicas).

## 3. CORS

- CORS lo aplica el **navegador**: decide si `https://otra-web.com` puede leer la respuesta de nuestra API.
- **No es autenticación**: `curl` ignora CORS.
- Nunca uses `Access-Control-Allow-Origin: *` en endpoints con datos de usuarios.

```bash
curl -sI -X OPTIONS -H "Origin: https://app.canchaya.pe" https://canchaya.pe/api/canchas | grep -i access-control
curl -sI -X OPTIONS -H "Origin: https://malo.com"       https://canchaya.pe/api/canchas | grep -i access-control   # (nada)
```

**Supabase:** la API REST de Supabase ya maneja CORS. La protección real son la **RLS** y no exponer la `service_role`.

**Supabase Edge Functions:** ahí CORS lo programas tú:

```ts
const cors = { "Access-Control-Allow-Origin": "https://canchaya.pe", "Access-Control-Allow-Headers": "authorization, content-type" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
});
```

## 4. Rate limiting

```bash
for i in $(seq 1 7); do curl -s -o /dev/null -w "%{http_code} " -X POST https://canchaya.pe/api/reservas -H 'content-type: application/json' -d '{}'; done
# 400 400 400 400 400 429 429
```

- `POST /api/reservas`: 5 por minuto por IP. `GET /api/reservas`: 20 por minuto.
- La versión en memoria limita **por instancia**. En producción real:
  - **Vercel Firewall → Rate Limiting rules** (sin código), o
  - **Upstash Redis** + `@upstash/ratelimit` (límite global; se cambia solo en `rate-limit.ts`).

## 5. Dependencias desactualizadas

```bash
npm audit
npm audit --omit=dev --audit-level=high   # lo que corre el CI
npm outdated
```

🔎 **Caso real del proyecto:** `npm audit` reporta vulnerabilidades **moderadas** que vienen de `@sentry/nextjs@10` y propone `npm audit fix --force` → `@sentry/nextjs@11`, que es un **major**.

**Ejercicio:** en una rama `chore/sentry-v11`, actualiza, lee el *migration guide*, corre `npm run build` y abre un PR. El CI y el Preview te dicen si es seguro. Nunca uses `--force` directo en `main`.

Dependabot (`.github/dependabot.yml`) abre PRs semanales contra `develop`.

## 6. Checklist antes del lanzamiento

- [ ] Ninguna clave privada con `NEXT_PUBLIC_`; claves marcadas como *Sensitive* en Vercel
- [ ] `.env*` en `.gitignore`; `git log -p | grep -i "key\|secret"` sin resultados
- [ ] RLS activada en todas las tablas de Supabase
- [ ] Toda entrada validada en el servidor (Zod)
- [ ] Rate limiting en endpoints que escriben o buscan datos
- [ ] CORS con lista blanca, sin `*`
- [ ] Headers de seguridad: nota A en securityheaders.com
- [ ] `/admin` y `/debug` protegidos o deshabilitados en producción
- [ ] `npm audit` sin altas ni críticas
- [ ] Ramas protegidas + CI obligatorio (sesión 1)
- [ ] Sentry + alertas + uptime (sesión 4)
- [ ] Rollback probado (sesión 2)
- [ ] ⚠️ **Pendiente consciente:** "Mis reservas" busca por email sin login. El siguiente paso sería **Supabase Auth** (magic link) + políticas RLS por usuario (ver comentario en `002_seguridad.sql`).

---

# Parte 2 · Optimización y performance

## 7. Lighthouse: medir antes de optimizar

1. Haz checkout de `sesion-04`, deploy al preview y abre `/canchas` en Chrome **incógnito**.
2. DevTools → **Lighthouse** → Mobile → Analyze. Anota Performance, LCP, CLS y TBT.
3. Repite con el preview de `sesion-05`.

Medición de referencia del proyecto (build local, `/canchas`, sin compresión):

| | `sesion-04` | `sesion-05` |
| --- | --- | --- |
| Imágenes descargadas | ~8.5 MB (6 JPG de 1.4 MB) | ~15 KB (AVIF a la medida de la tarjeta) |
| Total de la página | ~9.5 MB | ~1 MB |

> Lighthouse también audita **Accesibilidad, SEO y Buenas prácticas**. Revisen los avisos de contraste y de `alt`.

## 8. Imágenes

- `next/image` genera **AVIF/WebP** según lo que acepte el navegador (`images.formats` en `next.config.ts`).
- `sizes` le dice al navegador qué ancho real tendrá la imagen → descarga la versión de 640 px, no la de 2400 px.
- **Lazy loading** por defecto: las tarjetas fuera de pantalla no se descargan hasta acercarse.
- `preload` en la imagen LCP (detalle de cancha y primeras 3 tarjetas).
- `fill` + contenedor con `aspect-[3/2]` → **CLS = 0** (el espacio está reservado).

```bash
curl -s -o /dev/null -w "%{content_type} %{size_download} bytes\n" -H "Accept: image/avif" \
  "https://canchaya.pe/_next/image?url=%2Fimages%2Fcanchas%2Fpadel-surco.jpg&w=640&q=75"
```

## 9. Code splitting y lazy loading de componentes

- Next.js divide el bundle **por ruta** automáticamente: `/admin` no descarga el código de `/canchas`.
- Lazy loading manual: el QR de la reserva usa `next/dynamic` + `import("qrcode")`. La librería **solo se descarga al confirmar**. Compruébalo en DevTools → Network → JS, filtrando por `qrcode` antes y después de reservar.

## 10. Bundle analysis

```bash
npm run analyze   # abre una UI interactiva con el peso de cada módulo
```

- En `sesion-04`: `lodash` completo (~70 KB sin comprimir) por usar solo `uniq` y `orderBy`. En `sesion-05`: eliminado.
- 🔎 **Ejercicio:** el módulo más pesado ahora es **Sentry Session Replay**. Prueben `Sentry.lazyLoadIntegration("replayIntegration")` o bajar el sample rate y midan de nuevo.

## 11. Memoization en React

En `CanchasExplorer.tsx`:

| Herramienta | Dónde | Para qué |
| --- | --- | --- |
| `useMemo` | `visibles`, `distritos` | No refiltrar ni reordenar en cada render |
| `useCallback` | `toggleFavorito` | Misma referencia de función entre renders |
| `memo` | `CanchaCard` | No re-renderizar tarjetas cuyas props no cambiaron |
| `useDeferredValue` | búsqueda | El input no se traba mientras se filtra (mejora **INP**) |

**Demo:** React DevTools → Profiler → *Highlight updates*. Marca una cancha como favorita: solo se repinta esa tarjeta.

> No memoices todo: tiene costo. Úsalo cuando el cálculo es caro o cuando pasas props a un componente con `memo`.

## 12. Estrategias de caché

| Recurso | Estrategia | Dónde |
| --- | --- | --- |
| `/_next/static/*` | Inmutable, 1 año (nombre con hash) | Automático en Vercel |
| Páginas de canchas | **SSG**: HTML generado en el build | `generateStaticParams` |
| Imágenes optimizadas | 30 días | `images.minimumCacheTTL` |
| `/images/*` originales | 1 día + `stale-while-revalidate` | `vercel.json` |
| `/api/canchas` | CDN 5 min (`s-maxage=300`) | `vercel.json` |
| Disponibilidad y reservas | **Sin caché** (cambian a cada rato) | `cache: "no-store"` |

**Invalidar:** un nuevo deploy invalida el HTML y los assets. Para datos, usa tiempos cortos + `stale-while-revalidate`, o `revalidatePath()` / `revalidateTag()` cuando cambia el contenido.

---

## ✅ Cierre del programa

- `main` ← merge de `develop` vía **release/1.0.0** → tag `v1.0.0` → producción.
- Checklist de seguridad completo.
- Lighthouse antes/después documentado en el PR.
