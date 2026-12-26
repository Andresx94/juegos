// Arma una versión de prueba de la app en un solo archivo, con un botón para adelantar el tiempo.
// Uso, desde la carpeta del proyecto: node mock/ritmo/armar.mjs
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { build } from "vite";
import react from "@vitejs/plugin-react";

const dir = "mock/ritmo/";
rmSync(dir + "src", { recursive: true, force: true });
cpSync("src", dir + "src", { recursive: true });

const edit = (file, ...swaps) => {
  let s = readFileSync(dir + "src/" + file, "utf8").replaceAll("\r\n", "\n");
  for (const [a, b] of swaps) {
    if (!s.includes(a)) throw Error(`${file}: no está «${a}»`);
    s = s.replaceAll(a, b);
  }
  writeFileSync(dir + "src/" + file, s);
};
writeFileSync(
  dir + "src/clock.ts",
  `let ahead = 0;
export const clock = () => Date.now() + ahead;
export function skip(ms: number) {
  ahead += ms;
  document.dispatchEvent(new Event("visibilitychange"));
}
`,
);
edit("useGame.ts", ["Date.now()", "clock()"], ["import { useEffect", 'import { clock } from "./clock";\nimport { useEffect']);
edit("components/Burn.tsx", ["Date.now()", "clock()"], ["import { useEffect", 'import { clock } from "../clock";\nimport { useEffect']);
edit("screens/Settings.tsx", ["Date.now()", "clock()"], ["import { useState", 'import { clock } from "../clock";\nimport { useState']);
edit("lib/storage.ts", ["golden-chip:v2", "gc-prueba"], ["golden-chip:v1", "gc-nada"]);
writeFileSync(
  dir + "src/main.tsx",
  `import { createRoot } from "react-dom/client";
import { App } from "./App";
import { skip } from "./clock";
import "./styles.css";
import "./prueba.css";

createRoot(document.getElementById("root")!).render(
  <>
    <nav className="bar">
      Versión de prueba
      <button onClick={() => skip(20 * 60_000)}>Adelantar 20 min</button>
    </nav>
    <App />
  </>,
);
`,
);
writeFileSync(
  dir + "src/prueba.css",
  `.bar { height: 44px; max-width: 480px; margin: auto; padding: 0 14px; display: flex; align-items: center; justify-content: space-between; background: #111; color: #fff; font-size: 14px; }
.bar button { height: 44px; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
.app { height: calc(100dvh - 44px); }
`,
);
writeFileSync(
  dir + "index.html",
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Golden Chip: versión de prueba</title></head><body><div id="root"></div><script type="module" src="./src/main.tsx"></script></body></html>`,
);
await build({
  root: dir,
  base: "./",
  configFile: false,
  logLevel: "warn",
  plugins: [react()],
  build: { outDir: "dist", assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false },
});

// Todo en un solo archivo.
let html = readFileSync(dir + "dist/index.html", "utf8");
const get = (re) => readFileSync(dir + "dist/" + html.match(re)[1].replace("./", ""), "utf8");
const css = get(/href="([^"]+\.css)"/);
const js = get(/src="([^"]+\.js)"/).replaceAll("</script", "<\\/script");
html = html
  .replace(/<script[^>]*><\/script>/, "")
  .replace(/<link[^>]*\.css"[^>]*>/, () => `<style>${css}</style>`)
  .replace(
    "</title>",
    `</title><meta name="claude:search" content="Versión de prueba de Golden Chip, un alcoholímetro de broma para el teléfono. Marca tragos, desliza la tarjeta para cambiar de diseño, desliza el temporizador entre reloj, arena y curva, y adelanta el tiempo para ver cómo bajan las fichas.">`,
  )
  .replace("</body>", () => `<script type="module">${js}</script></body>`);
writeFileSync(dir + "publicar.html", html);
console.log("listo", Math.round(html.length / 1024), "KB");
