# Sesión 1 — Control de versiones con GitHub

**Duración:** 2 h · **Rama de inicio:** `main` · **Rama de fin:** `sesion-01`

**Objetivo:** que todos tengan el repo de CanchaYa clonado, trabajen con Git Flow, abran y revisen PRs, y dejen el CI corriendo con ramas protegidas.

## Agenda

| Min | Tema | Práctica |
| --- | --- | --- |
| 0–10 | Presentación de CanchaYa y del curso | Demo de la app en local |
| 10–25 | ¿Por qué Git? + conceptos fundamentales | Clonar, explorar historial, `git reset` |
| 25–40 | Git Flow | Crear `feature/…` desde `develop` |
| 40–55 | Conventional Commits | Reescribir commits de `practica/commits-desordenados` |
| 55–75 | Pull Requests + revisión de código | PR en parejas, revisar al compañero |
| 75–90 | Conflictos de merge | `practica/conflicto-titulo-a` vs `-b` |
| 90–100 | `.gitignore` | Configurarlo desde cero |
| 100–112 | GitHub Actions | Ver el CI en un PR, romperlo y arreglarlo |
| 112–120 | Protección de ramas | Reglas en `main` y `develop` |

---

## 1. ¿Por qué Git? Simular un error y revertirlo

```bash
git clone https://github.com/<org>/canchaya.git && cd canchaya
npm install && npm run dev
```

Simula un desastre: borra el archivo de turnos y haz commit.

```bash
git switch -c experimento
git rm src/lib/slots.ts
git commit -m "chore: borrar archivo (error a propósito)"
npm run build          # 💥 falla
git log --oneline -3
git reset --hard HEAD~1  # volvemos al commit anterior
npm run build          # ✅
```

Contrasta con `git revert` (crea un commit inverso; es lo correcto si ya hiciste push):

```bash
git revert HEAD
```

## 2. Conceptos fundamentales

| Concepto | Comando | En CanchaYa |
| --- | --- | --- |
| repositorio | `git clone` | el repo del curso |
| commit | `git commit` | `feat(turnos): generar turnos…` |
| branch | `git switch -c` | `feature/compartir-whatsapp` |
| merge | `git merge` | `Merge pull request #1…` |
| pull / push | `git pull` / `git push` | sincronizar con GitHub |

Explorar el historial real del proyecto:

```bash
git log --oneline --graph --all
git log --oneline --grep "turnos" # busca el commit de turnos
git show <hash> --stat           # ¿qué archivos tocó?
git blame src/lib/slots.ts       # ¿quién escribió cada línea?
git log -p -- src/lib/slots.ts   # historia de un archivo
```

## 3. Git Flow — crear y fusionar una feature branch

```bash
git switch develop && git pull
git switch -c feature/<tu-nombre>-filtro-precio
```

**Ejercicio sugerido:** agregar un filtro "Precio máximo" en `src/components/CanchasExplorer.tsx`.

```bash
git add -A
git commit -m "feat(canchas): filtrar por precio máximo"
git push -u origin feature/<tu-nombre>-filtro-precio
```

Ver el flujo completo en `CONTRIBUTING.md`.

## 4. Conventional Commits — reescribir commits mal escritos

```bash
git switch practica/commits-desordenados
git log --oneline -4        # "cambios", "arregle", "asdf ya funciona" 😬
git rebase -i HEAD~3
```

En el editor: deja el primero en `pick`, los otros dos en `squash` (o `fixup`), y escribe un solo mensaje:

```
feat(footer): mostrar horario de atención y correo de contacto
```

> ⚠️ Reescribir historia solo en ramas tuyas que nadie más usa. Si ya hiciste push: `git push --force-with-lease`.

## 5. Pull Requests

1. En GitHub: **Compare & pull request** → base `develop`.
2. Título en Conventional Commits.
3. La plantilla (`.github/pull_request_template.md`) se carga sola: complétala.
4. Asigna a tu compañero como *reviewer*.

## 6. Revisión de código (en parejas)

- Revisa el PR de tu compañero en la pestaña **Files changed**.
- Deja al menos: 1 pregunta, 1 sugerencia (`suggestion`), 1 comentario positivo.
- Marca **Approve** o **Request changes**. Quien abrió el PR responde y hace *Squash and merge*.

## 7. Conflictos de merge

```bash
git switch develop
git switch -c practica/conflicto-<tu-nombre>
git merge practica/conflicto-titulo-a   # ✅ entra limpio
git merge practica/conflicto-titulo-b   # 💥 CONFLICT en src/app/page.tsx
git status
```

Resuelve:

- **Manual:** edita los marcadores `<<<<<<<`, `=======`, `>>>>>>>`.
- **Visual:** en VS Code / Cursor usa *Accept Current / Incoming / Both* o el *Merge Editor*.

```bash
git add src/app/page.tsx
git commit            # mensaje de merge por defecto
npm run build         # siempre verificar después de resolver
```

## 8. `.gitignore` desde cero

```bash
mkdir /tmp/demo-gitignore && cd /tmp/demo-gitignore && git init
npm init -y && npm i lodash
echo "API_KEY=super-secreta" > .env
git status     # 😱 node_modules y .env aparecen como archivos a subir
```

Crea `.gitignore` con: `node_modules/`, `.env*` (pero no `.env.example`), `.next/`, `dist/`, `.DS_Store`, `*.log`. Compara con el de CanchaYa.

Si ya subiste un archivo por error:

```bash
git rm --cached .env
```

…y **rota la clave**, porque ya quedó en el historial.

## 9. GitHub Actions

El workflow está en `.github/workflows/ci.yml`: lint → tipos → tests → build en cada push y PR a `main`/`develop`.

**Ejercicio:** rompe un test a propósito en tu feature branch (cambia `120` por `121` en `src/lib/slots.test.ts`), haz push y mira el PR en rojo. Arréglalo y mira cómo se pone verde.

## 10. Protección de ramas

GitHub → **Settings → Branches → Add branch ruleset** para `main` (y `develop`):

- ✅ Require a pull request before merging → 1 aprobación
- ✅ Require status checks to pass → `Lint, tipos, tests y build`
- ✅ Block force pushes
- ✅ Require conversation resolution

Prueba: `git push origin main` directo → rechazado.

---

## ✅ Al terminar la sesión

- Todos tienen el repo clonado y corriendo.
- Cada alumno tiene al menos 1 PR fusionado en `develop`.
- `main` y `develop` están protegidas y el CI corre en cada PR.
- Para la próxima sesión: crear cuenta en **Vercel** y **Supabase** (ambas gratis) con el login de GitHub.
