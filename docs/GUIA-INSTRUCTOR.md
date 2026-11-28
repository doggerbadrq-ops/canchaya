# Guía del instructor — CanchaYa

Programa de Especialización en Despliegue Continuo de Software con Vercel · 10 h · 5 sesiones de 2 h.

## Cómo publicar el repo para un nuevo grupo

1. Mantén este repo como **plantilla privada** (Settings → General → *Template repository*).
2. Para cada grupo crea un repo nuevo desde la plantilla **solo con `main`**
   (o empuja únicamente `main` y `develop`).
3. Al inicio de cada sesión, empuja la rama de la sesión anterior para que todos partan igual:
   ```bash
   git push grupo sesion-01   # al empezar la sesión 2
   ```
4. Invita a los alumnos como colaboradores (o usa una organización de GitHub con un equipo "alumnos").

## Distribución del temario (6 módulos en 5 sesiones)

| Sesión | Módulos | Rama de inicio → fin | Guía |
| --- | --- | --- | --- |
| 1 | 1. Control de versiones con GitHub | `main` → `sesion-01` | `docs/sesiones/01-git-github.md` |
| 2 | 2. Despliegue con Vercel | `sesion-01` → `sesion-02` | `docs/sesiones/02-vercel.md` |
| 3 | 3. Dominio y configuración web | `sesion-02` → `sesion-03` | `docs/sesiones/03-dominio.md` |
| 4 | 4. Monitoreo y observabilidad | `sesion-03` → `sesion-04` | `docs/sesiones/04-monitoreo.md` |
| 5 | 5. Seguridad + 6. Optimización | `sesion-04` → `sesion-05` | `docs/sesiones/05-seguridad-performance.md` |

> Nota de temario: en Core Web Vitals, **FID fue reemplazado por INP** (Interaction to Next Paint) en marzo de 2024. Las guías ya usan INP.

## "Deudas" sembradas a propósito en `main`

Están marcadas con `TODO(sesión N)` para que se puedan encontrar con `git grep "TODO(sesión"`:

- Imágenes `<img>` de 1.4 MB sin optimizar → sesión 5 (`next/image`, Lighthouse).
- `import _ from "lodash"` completo en un componente cliente → sesión 5 (bundle analysis).
- Filtro de canchas recalculado en cada render → sesión 5 (`useMemo` / `useCallback`).
- Reservas en `localStorage` → sesión 2 (Supabase + API serverless).
