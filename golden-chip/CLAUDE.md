# Golden Chip

Alcoholímetro de broma para el teléfono: cada trago suma una ficha, el nivel baja cerca de 1 por hora y una frase graciosa dice cómo vas. Tiene un modo contador para secos y sorbos. Reglas del repositorio, comandos y publicación: [CLAUDE.md de la raíz](../CLAUDE.md).

- Qué es el producto: [README.md](README.md).
- Cómo está hecha y cómo probar: [docs/IMPLEMENTACION.md](docs/IMPLEMENTACION.md).
- **Diseño aprobado y lo que Andres no quiere:** [docs/diseno.md](docs/diseno.md).
- **Pendientes:** [docs/PENDIENTES.md](docs/PENDIENTES.md). Leerlo al empezar y tenerlo al día.

## Convenciones

- PWA hecha a mano: `public/manifest.webmanifest`, `public/sw.js` y `src/pwa.ts`. Si se cambia `sw.js`, subir `CACHE`.
- Estado en `src/useGame.ts`, guardado en `localStorage` (`src/lib/storage.ts`). Mantener compatible `load()`: clave `golden-chip:v2`, y lee la vieja `v1`.
- Reglas de la noche en `lib/night.ts` (sin React); frases en `lib/phrases.ts`; diseños y paletas en `lib/looks.ts`.
- Componentes en PascalCase con `export function` con nombre.
- Rendimiento: solo se animan `transform` y `opacity` con CSS y ninguna pantalla hace esperar.
- Tono: nunca juzga, sin mensajes negativos ni colores agresivos, más diseño que números.
- No hay tests. Comprobar con `lint` y `build`, y mirarlo en el navegador con tamaño de teléfono.
- Mocks: `node mock/grupo/armar.mjs` (tarjeta del grupo) y `node mock/ritmo/armar.mjs` (versión de prueba), desde esta carpeta.
