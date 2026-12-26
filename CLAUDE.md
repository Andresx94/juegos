# Juegos

Repositorio **público** con todos los juegos de Andres. Cada juego es una carpeta, con su propio `CLAUDE.md`, y se publica en `https://andresx94.github.io/juegos/<carpeta>/`.

| Juego | Carpeta | Estado |
| --- | --- | --- |
| Golden Chip | `golden-chip` | Hecho. Leer [golden-chip/CLAUDE.md](golden-chip/CLAUDE.md) |
| Subasta | `subasta` | Demo publicada. Leer [subasta/docs/plan.md](subasta/docs/plan.md) |

- Repo: `Andresx94/juegos`, rama `main`. Antes Golden Chip vivía en `Andresx94/golden-chip`, que queda como respaldo.
- **Es público:** nunca poner llaves, contraseñas, direcciones de servidores ni datos personales.
- **Servidor compartido:** `Andres\mesa-api`, otro repo, **privado**. Une a los amigos de una misma mesa. Cómo se usa: su README. Los juegos tienen que funcionar también sin él.

## Reglas

- Cada sesión trabaja en **un solo juego** y no toca la carpeta de otro. Lo común (raíz, publicación) se cambia avisando.
- Si dos sesiones trabajan a la vez, cada una usa su propio worktree.
- Trabajar en una rama, no directo en `main`.
- Un juego nuevo parte de [DISENADOR-WEB.md](../DISENADOR-WEB.md) (guía de Andres, fuera del repo): preguntas, plan, mock y después la app. Pasos técnicos en el [README](README.md).
- **Todos comparten el almacenamiento del navegador** porque están en el mismo sitio: cada juego guarda con su nombre (`<carpeta>:…`) y su service worker solo borra sus propias copias (`<carpeta>-…`).
- Respuestas y textos de la UI en español. Nada de servidor, cuentas ni historial si no hace falta.
- Livianos: React y CSS propio, sin librerías de animación ni de estilos.

## Comandos

```powershell
npm install
npm run dev -w golden-chip       # http://localhost:5173/juegos/golden-chip/
npm run build                    # revisa los tipos y compila todos los juegos en sitio/
npm run preview -w golden-chip   # como en el teléfono, con service worker
npm run lint
npm run format
```

- **Publicar:** workflow "Publicar en GitHub Pages", a mano y solo cuando Andres lo pida. Publica todos los juegos juntos.
- En cada PR, "Revisar" corre `lint` y `build`.
- `gh` y `git push` con la sesión propia: `$env:GH_CONFIG_DIR = "$PWD\.gh"` (carpeta `.gh/`, ignorada en git). Nunca con las credenciales de Windows.

## Aprendizajes

- 2026-12-19: El checkout tiene finales de línea CRLF (`core.autocrlf`); por eso `.prettierrc` lleva `"endOfLine": "auto"`. Sin eso, `lint` da miles de errores.
- 2026-12-19: En el Bash de Claude, los heredocs (`<<EOF`) fallan en esta PC; escribir los scripts y mensajes de commit con la herramienta Write.
