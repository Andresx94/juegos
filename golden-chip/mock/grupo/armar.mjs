// Arma el mock de la tarjeta del grupo en un solo archivo: node mock/grupo/armar.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "vite";

const dir = "mock/grupo/";
await build({
  root: dir,
  configFile: false,
  logLevel: "warn",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    lib: { entry: "main.ts", formats: ["es"], fileName: () => "main.js" },
  },
});
const js = readFileSync(dir + "dist/main.js", "utf8").replaceAll("</script", "<\\/script");
const css = readFileSync(dir + "estilo.css", "utf8");
writeFileSync(
  dir + "publicar.html",
  `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Golden Chip: tarjeta del grupo</title><meta name="claude:search" content="Mock de la tarjeta del grupo de Golden Chip, un alcoholímetro de broma. Se escribe un apodo, se suman amigos inventados desde un chat de mentira y se arma una imagen vertical para historias en tres versiones: foto, cerros y tabla."><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body><nav class="bar">Mock, amigos inventados<button id="reset">Empezar de nuevo</button></nav><main id="app"></main><script type="module">${js}</script></body></html>`,
);
console.log("listo");
