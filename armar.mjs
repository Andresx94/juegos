// Compila todos los juegos y los junta en sitio/, cada uno en su carpeta.
import { execSync } from "node:child_process";
import { cpSync, readFileSync, rmSync } from "node:fs";

const { workspaces } = JSON.parse(readFileSync("package.json", "utf8"));
rmSync("sitio", { recursive: true, force: true });
for (const game of workspaces) {
  execSync(`npm run build -w ${game}`, { stdio: "inherit" });
  cpSync(`${game}/dist`, `sitio/${game}`, { recursive: true });
}
console.log("Listo:", workspaces.join(", "));
