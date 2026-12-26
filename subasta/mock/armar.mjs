// Junta la demo en un solo archivo que abre sin internet. Uso: node subasta/mock/armar.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const leer = (ruta, tipo = "utf8") => readFileSync(new URL(ruta, import.meta.url), tipo);
const fuente = leer("../../golden-chip/src/fonts/rubik.woff2", "base64");
const estilo = leer("estilo.css").replace("__FUENTE__", `data:font/woff2;base64,${fuente}`);

const html = leer("pagina.html")
  .replace("/*ESTILO*/", () => estilo)
  .replace("/*CODIGO*/", () => `${leer("juego.js")}\n${leer("pantallas.js")}`);

mkdirSync(new URL("dist/", import.meta.url), { recursive: true });
writeFileSync(new URL("dist/subasta-demo.html", import.meta.url), html);
console.log(`subasta/mock/dist/subasta-demo.html, ${Math.round(html.length / 1024)} KB`);
