// Mock de la tarjeta del grupo: cierre, apodo, chat de mentira y tarjeta.
import font from "../../src/fonts/rubik.woff2?inline";
import { nextId, PALETTES, paletteOf, swatch } from "../../src/lib/looks";
import { countOf, peakOf, type EventKind } from "../../src/lib/night";
import { card, decode, encode, face, type Friend, type Style } from "./tarjeta";

// Noches inventadas: tipo de toque y minutos desde el inicio.
const last = new Date();
last.setDate(last.getDate() - 1);
last.setHours(20, 30, 0, 0);
const night = (nick: string, late: number, plan: number, taps: string): Friend => {
  const start = last.getTime() + late * 60_000;
  const ev = taps.split(" ").map((s) => ({ k: s[0] as EventKind, t: start + Number(s.slice(1)) * 60_000 }));
  return { nick, start, plan, ev };
};
const ME = night("Juan", 0, 5, "d5 d48 w60 d85 d130 w140 d190");
const GROUP = [
  night("Pepe", 25, 3, "d2 d20 d41 d66 w70 d88 d110 d140 d160"),
  night("Amílcar", 10, 4, "d5 w30 d62 w90 d120 w150 d185 w200"),
  night("Caro", 40, 4, "d5 d80 s130 s150 b170 w175"),
  night("Lucho", 60, 3, "d10 d45 d100 w130 d200 d290"),
];
// Lo que llega por el chat es el texto del enlace; la mesa se arma solo con eso.
const LINKS = GROUP.map(encode);

type State = { step: number; nick: string; joined: number[]; style: Style; pal: string };
const fresh = (): State => ({ step: 0, nick: "", joined: [], style: "foto", pal: "medianoche" });
let s = fresh();

const app = document.getElementById("app")!;
const mine = () => decode(encode({ ...ME, nick: s.nick.trim() || "Yo" }));
const table = () => [mine(), ...s.joined.map((i) => decode(LINKS[i]))];
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mug = (f: Friend, i: number) => {
  const p = paletteOf(s.pal);
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${face(peakOf(f.ev), 100, 100, 200, i % 2 ? p.act : p.main, i % 2 ? p.onact : p.ink).replaceAll("ojos", `m${i}ojos`)}</svg>`;
};

const STYLES: [Style, string][] = [
  ["foto", "Foto"],
  ["cerros", "Cerros"],
  ["tabla", "Tabla"],
];

const screens = [
  () => `<div class="mid"><h1>Dijiste ${ME.plan}.<br>Tomaste ${countOf(ME.ev, "d")}.</h1><p class="lead">Ni una más, ni una menos. Relojito.</p></div>
<button class="wide" data-go="1">Unir con mis amigos</button>`,
  () => `<div class="mid"><h1><label for="nick">¿Cómo te dicen?</label></h1><input id="nick" maxlength="12" autocomplete="off" placeholder="Tu apodo" value="${esc(s.nick)}"><p class="lead">Quien abra tu enlace verá tu apodo y tu noche.</p></div>
<button class="wide" data-go="2" id="send" ${s.nick.trim() ? "" : "disabled"}>Mandar al grupo</button>
<button class="wide ghost" data-go="0">Volver</button>`,
  () => `<div class="mugs">${table().map((f, i) => `<figure>${mug(f, i)}<figcaption>${esc(f.nick)}</figcaption></figure>`).join("")}</div>
<h2>${s.joined.length ? `Ya son ${s.joined.length + 1} en la mesa` : "Toca los enlaces de tus amigos"}</h2>
<div class="chat"><p>Chat de mentira, para probar</p><div class="me">Mi noche va aquí. Súmate a la mesa.</div>
${GROUP.map((f, i) => {
  const on = s.joined.includes(i);
  return `<button data-join="${i}" ${on ? "disabled" : ""}><b>${esc(f.nick)}</b><span>${on ? "Ya está en la mesa" : "Mi noche. Toca para sumarme"}</span></button>`;
}).join("")}</div>
<button class="wide" data-go="3" ${s.joined.length ? "" : "disabled"}>Armar la tarjeta</button>
<button class="wide ghost" data-go="1">Volver</button>`,
  () => `<div class="top"><div class="seg" role="group" aria-label="Versión">${STYLES.map(([id, name]) => `<button data-style="${id}" aria-pressed="${s.style === id}">${name}</button>`).join("")}</div>
<button class="hue" data-hue aria-label="Cambiar color"><i style="background:${swatch(paletteOf(s.pal))}"></i></button></div>
<div class="shot"><img id="img" alt="Tarjeta del grupo"></div>
<p class="note" role="status" id="note"></p>
<button class="wide" id="share">Compartir la imagen</button>
<button class="wide ghost" data-go="2">Volver a la mesa</button>`,
];

let turn = 0;
let png: Blob | null = null;
async function paint() {
  const mineTurn = ++turn;
  const svg = card(s.style, table(), paletteOf(s.pal), font);
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  canvas.getContext("2d")!.drawImage(img, 0, 0);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  const out = document.getElementById("img") as HTMLImageElement | null;
  if (mineTurn !== turn || !blob || !out) return;
  URL.revokeObjectURL(out.src);
  png = blob;
  out.src = URL.createObjectURL(blob);
}

function draw() {
  const p = paletteOf(s.pal);
  document.body.style.cssText = `--bg:${p.bg};--ink:${p.ink};--main:${p.main};--act:${p.act};--onact:${p.onact}`;
  app.innerHTML = screens[s.step]();
  if (s.step === 3) paint();
}

document.addEventListener("click", async (e) => {
  const b = (e.target as Element).closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.go) s.step = Number(d.go);
  else if (d.join) s.joined.push(Number(d.join));
  else if (d.style) s.style = d.style as Style;
  else if ("hue" in d) s.pal = nextId(PALETTES, s.pal);
  else if (b.id === "reset") s = fresh();
  else if (b.id === "share") {
    const files = png ? [new File([png], "golden-chip.png", { type: "image/png" })] : [];
    try {
      if (!files.length || !navigator.canShare?.({ files })) throw Error();
      await navigator.share({ files });
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      document.getElementById("note")!.textContent =
        "En la app se abre el menú del teléfono. Aquí, mantén presionada la imagen para guardarla.";
    }
    return;
  } else return;
  draw();
  if (s.step === 1) document.getElementById("nick")!.focus();
});
document.addEventListener("input", (e) => {
  s.nick = (e.target as HTMLInputElement).value;
  (document.getElementById("send") as HTMLButtonElement).disabled = !s.nick.trim();
});

type Hot = { snapshot(f: () => State): void; ready?(f: (d: Partial<State>) => void): void; data?: Partial<State> };
const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot;
hot?.snapshot(() => s);
async function start(data?: Partial<State>) {
  s = { ...s, ...data };
  const rubik = new FontFace("Rubik", `url(${font})`, { weight: "300 900" });
  document.fonts.add(await rubik.load());
  draw();
}
if (hot?.ready) hot.ready(start);
else start(hot?.data);
