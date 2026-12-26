# Juegos

Juegos para el teléfono, para una noche con amigos. Cada uno vive en su carpeta, tiene su propia dirección y se instala como una app aparte.

| Juego | Carpeta | Dirección |
| --- | --- | --- |
| Golden Chip, un alcoholímetro de broma | [golden-chip](golden-chip/README.md) | https://andresx94.github.io/juegos/golden-chip/ |
| Subasta, dados y remates (demo) | [subasta](subasta/docs/reglas.md) | https://andresx94.github.io/juegos/subasta/ |

Funcionan sin cuentas y guardan todo en el teléfono.

```bash
npm install
npm run dev -w golden-chip   # un juego
npm run build                # todos, en sitio/
npm run lint
```

## Agregar un juego

1. Crear su carpeta con `package.json`, `vite.config.ts` y `src/`, como en `golden-chip`.
2. Poner `base: "/juegos/<carpeta>/"` en `vite.config.ts`.
3. Agregar la carpeta a `workspaces` en el `package.json` de la raíz.
4. Usar un nombre propio en lo que guarda: claves `<carpeta>:…` y copias sin internet `<carpeta>-…`.
