# Cómo contribuir a CanchaYa

## Flujo de ramas (Git Flow)

```
main      ●────────────────────●──────────●   producción (lo que ve el usuario)
           \                  / \        /
release     \          ●────●    \      /     release/x.y.z (estabilizar antes de salir)
             \        /           \    /
develop       ●──●──●──────●───────●──●       integración del equipo
                  \       /         \/
feature            ●──●──●     hotfix/…       feature/…, fix/…, chore/…
```

| Rama | Sale de | Se fusiona en | Para qué |
| --- | --- | --- | --- |
| `main` | — | — | Producción. Protegida: solo entra por PR aprobado. |
| `develop` | `main` | `main` (vía release) | Integración del trabajo del equipo. |
| `feature/<tema>` | `develop` | `develop` | Funcionalidades nuevas. |
| `release/<versión>` | `develop` | `main` y `develop` | Preparar una versión. |
| `hotfix/<tema>` | `main` | `main` y `develop` | Arreglo urgente en producción. |

```bash
git switch develop && git pull
git switch -c feature/filtro-precio
# … trabajas y haces commits …
git push -u origin feature/filtro-precio
# abre un PR hacia develop en GitHub
```

## Mensajes de commit: Conventional Commits

```
<tipo>(<alcance opcional>): <descripción en imperativo, minúsculas>
```

| Tipo | Cuándo |
| --- | --- |
| `feat` | Nueva funcionalidad para el usuario |
| `fix` | Corrección de un bug |
| `docs` | Solo documentación |
| `style` | Formato, sin cambio de lógica |
| `refactor` | Cambio de código sin cambiar comportamiento |
| `test` | Agregar o corregir tests |
| `chore` | Tareas de mantenimiento (deps, config) |
| `ci` | Cambios en GitHub Actions |
| `perf` | Mejora de rendimiento |

✅ `feat(reservas): permitir compartir la reserva por WhatsApp`
✅ `fix(turnos): bloquear horarios que ya pasaron`
❌ `cambios` · ❌ `arregle` · ❌ `asdf ya funciona`

Un cambio que rompe compatibilidad se marca con `!`: `feat(api)!: cambiar formato de fecha`.

## Pull Requests

1. Un PR = un cambio. Si el título necesita "y", probablemente son dos PRs.
2. Completa la plantilla (qué cambia, cómo probarlo, preview).
3. Pide al menos **1 revisión**. El CI debe estar en verde.
4. Fusiona con **Squash and merge** para dejar un solo commit con el título del PR.

## Revisión de código

- Comenta el código, no a la persona: "¿Qué pasa si `email` viene vacío?" en lugar de "esto está mal".
- Distingue lo bloqueante de lo opcional: usa el prefijo `nit:` para detalles menores.
- Si apruebas, di qué te gustó. Si pides cambios, propone una alternativa.
