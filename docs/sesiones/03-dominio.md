# Sesión 3 — Dominio y configuración web

**Duración:** 2 h · **Rama de inicio:** `sesion-02` · **Rama de fin:** `sesion-03`

**Objetivo:** CanchaYa con dominio propio, HTTPS, subdominios (`admin.` y `api.`) y reglas de redirección, reescritura y headers en `vercel.json`.

## Qué cambia en el código

| Archivo | Qué hace |
| --- | --- |
| `vercel.json` | Redirects 301/302, rewrite `/api/v1/*`, headers de caché y seguridad básica |
| `src/proxy.ts` | `admin.dominio.com` → `/admin` · `api.dominio.com` → `/api` |
| `src/app/admin/page.tsx` | Panel con las reservas del día |

## Agenda

| Min | Tema |
| --- | --- |
| 0–15 | Registro de dominios: registradores y criterios |
| 15–35 | DNS: A, CNAME, MX, TXT (con `dig`) |
| 35–55 | Conectar el dominio a Vercel (registros vs nameservers) |
| 55–70 | Subdominios `admin.` y `api.` |
| 70–75 | HTTPS automático |
| 75–95 | Redirecciones 301/302 en `vercel.json` |
| 95–110 | Rewrites y headers (seguridad y caché) |
| 110–120 | Cloudflare como capa adicional |

---

## 1. Registro de dominios

| Criterio | Qué mirar |
| --- | --- |
| Precio de **renovación** | El primer año suele ser promocional; la renovación es lo que pagas siempre |
| Privacidad WHOIS | Que venga incluida |
| DNS | Panel cómodo, propagación rápida, DNSSEC |
| Extensiones | `.com`, `.pe`, `.com.pe`, `.app` (`.app` y `.dev` obligan HTTPS) |
| Transferencia | Que sea fácil llevarte el dominio a otro registrador |

- **Cloudflare Registrar:** vende al precio de costo, sin margen; exige usar el DNS de Cloudflare.
- **Namecheap:** buen precio, privacidad gratis, panel simple.
- **GoDaddy:** muy conocido, pero la renovación y los extras suelen salir más caros.
- **`.pe` / `.com.pe`:** se compran a través de registradores acreditados por **PUNTO.pe**.

> Revisen los precios en vivo en clase: cambian seguido.

## 2. DNS en 5 minutos

| Registro | Apunta a | Ejemplo |
| --- | --- | --- |
| **A** | una IPv4 | `canchaya.pe → 76.76.21.21` |
| **CNAME** | otro nombre | `www → cname.vercel-dns.com` |
| **MX** | servidor de correo | `canchaya.pe → aspmx.l.google.com` (prioridad 1) |
| **TXT** | texto libre (verificaciones, SPF, DKIM) | `v=spf1 include:_spf.google.com ~all` |

```bash
dig canchaya.pe A +short
dig www.canchaya.pe CNAME +short
dig canchaya.pe MX +short
dig canchaya.pe TXT +short
```

> Un dominio raíz (`canchaya.pe`) no puede ser CNAME: por eso usa un registro **A**.

## 3. Conectar el dominio a Vercel

**Project → Settings → Domains → Add** → `canchaya.pe` (Vercel sugiere también `www` con redirect).

**Opción A: registros DNS** (mantienes el DNS en tu registrador)

| Tipo | Nombre | Valor |
| --- | --- | --- |
| A | `@` | el valor que muestra Vercel (típicamente `76.76.21.21`) |
| CNAME | `www` | el valor que muestra Vercel (ej. `cname.vercel-dns.com`) |

**Opción B: nameservers** (Vercel administra todo el DNS)

```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

Usa siempre los valores exactos que te muestra el panel de Vercel. Cuando ves ✅ *Valid Configuration*, está listo.

## 4. Subdominios

Agrega en Domains `admin.canchaya.pe` y `api.canchaya.pe` (CNAME al valor de Vercel). Los dos apuntan **al mismo proyecto**; `src/proxy.ts` decide qué mostrar según el host:

```
admin.canchaya.pe        → /admin
api.canchaya.pe/health   → /api/health
```

Pruébalo en local sin dominio:

```bash
npm run dev
open http://admin.localhost:3000
curl http://api.localhost:3000/health
```

## 5. HTTPS

Vercel emite y renueva solo un certificado **Let's Encrypt** por cada dominio. Comprueba: candado en el navegador → certificado → emisor *Let's Encrypt*. No se configura nada.

## 6. Redirecciones (`vercel.json`)

| Origen | Destino | Tipo | Para qué |
| --- | --- | --- | --- |
| `/reservar` | `/canchas` | **301 / 308** permanente | URL vieja que ya está en Google |
| `/cancha/:id` | `/canchas/:id` | permanente | Cambio de estructura de URLs |
| `/promo` | `/canchas?utm_…` | **302 / 307** temporal | Campaña con fecha de fin |
| `/soporte` | `https://wa.me/…` | temporal | Link corto para redes |

```bash
curl -I https://canchaya.pe/reservar   # 308 Permanent Redirect
curl -I https://canchaya.pe/promo      # 307 Temporary Redirect
```

> Vercel usa **308/307** (equivalentes modernos de 301/302 que conservan el método HTTP). Si necesitas exactamente 301, usa `"statusCode": 301`.

> Los redirects de `vercel.json` se aplican **en Vercel**, no en `npm run dev`.

## 7. Rewrites y headers

- **Rewrite** `/api/v1/:path*` → `/api/:path*`: versionar la API sin mover archivos. El usuario ve `/api/v1/…`, no hay redirect.
- **Headers de caché:**
  - `/images/*` → `max-age=86400`: el navegador guarda las fotos 1 día.
  - `/api/canchas` → `s-maxage=300`: la CDN de Vercel cachea 5 minutos (`x-vercel-cache: HIT`).
- **Headers de seguridad básicos:** `X-Content-Type-Options` y `Referrer-Policy`. La CSP completa viene en la sesión 5.

```bash
curl -sI https://canchaya.pe/api/canchas | grep -i -E "cache|x-vercel"
```

## 8. Cloudflare como capa adicional

- Mueve los nameservers a Cloudflare y crea los mismos registros A/CNAME hacia Vercel.
- **Nube gris (DNS only):** es lo que recomienda Vercel. Cloudflare solo resuelve DNS.
- **Nube naranja (proxy):** suma WAF, protección DDoS y caché de Cloudflare. Implica:
  - SSL/TLS en modo **Full (strict)**.
  - Dos CDNs en cadena: cuidado con cachear HTML o respuestas de `/api`.
  - Vercel ya no ve la IP real del cliente, salvo vía `CF-Connecting-IP`.

**Recomendación del curso:** nube gris por defecto. Activa el proxy solo si necesitas reglas WAF de Cloudflare.

---

## ✅ Al terminar la sesión

- `https://canchaya.pe` (o el dominio del grupo) con HTTPS.
- `admin.` y `api.` funcionando.
- Redirects y headers verificados con `curl -I`.
- ⚠️ El panel `/admin` está **abierto**: lo protegemos en la sesión 5.
