// La tarjeta del grupo: tres versiones, en un SVG vertical de 1080 × 1920 para historias.
import type { Palette } from "../../src/lib/looks";
import { countOf, levelAt, peakOf, type EventKind, type NightEvent } from "../../src/lib/night";

export type Friend = { nick: string; start: number; plan: number; ev: NightEvent[] };
export type Style = "foto" | "cerros" | "tabla";

const MIN = 60_000;
const W = 1080;

// ---------- La noche dentro del enlace: apodo, inicio, plan y minutos entre toques ----------
export function encode(f: Friend) {
  let last = Math.round(f.start / MIN);
  const ev = f.ev.map((e) => {
    const t = Math.round(e.t / MIN);
    const gap = (t - last).toString(36);
    last = t;
    return e.k.toUpperCase() + gap;
  });
  const start = Math.round(f.start / MIN).toString(36);
  return [encodeURIComponent(f.nick), start, f.plan, ev.join("")].join("~");
}

export function decode(text: string): Friend {
  const [nick, start, plan, ev] = text.split("~");
  let t = parseInt(start, 36);
  return {
    nick: decodeURIComponent(nick),
    start: t * MIN,
    plan: Number(plan),
    ev: [...ev.matchAll(/([DWSB])([0-9a-z]*)/g)].map(([, k, gap]) => {
      t += parseInt(gap, 36);
      return { k: k.toLowerCase() as EventKind, t: t * MIN };
    }),
  };
}

// ---------- Títulos: uno distinto por persona, nunca al que más tomó ----------
const drinks = (f: Friend) => countOf(f.ev, "d");
const sips = (f: Friend) => countOf(f.ev, "s") + countOf(f.ev, "b");
const end = (f: Friend) => f.ev.at(-1)?.t ?? f.start;

const TITLES: [string, (f: Friend) => number][] = [
  ["Embajada del agua", (f) => (countOf(f.ev, "w") > 1 ? countOf(f.ev, "w") : 0)],
  ["Dijo «una nomás»", (f) => drinks(f) - f.plan],
  ["Relojito", (f) => (drinks(f) === f.plan ? 1 : 0)],
  ["Secos sin factura", sips],
  ["Cerró el local", end],
  ["Puso la mesa", (f) => 1e15 - f.start],
  ["Puso el ambiente", () => 1],
  ["Testigo de todo", () => 1],
];

export function titlesOf(friends: Friend[]) {
  const out = new Map<Friend, string>();
  for (const [title, score] of TITLES) {
    const best = friends.filter((f) => !out.has(f) && score(f) > 0);
    if (best.length) out.set(best.reduce((a, b) => (score(b) > score(a) ? b : a)), title);
  }
  return friends.map((f) => out.get(f) ?? "También estuvo");
}

// ---------- Ayudas de dibujo ----------
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) =>
  "#" +
  rgb(a)
    .map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, "0"))
    .join("");
const light = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => (v / 255 <= 0.04 ? v / 3294 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const readable = (h: string) => (light(h) > 0.18 ? "#17101f" : "#ffffff");

const pen = document.createElement("canvas").getContext("2d")!;
/** Texto que se achica hasta entrar en `max`. */
function text(s: string, x: number, y: number, size: number, max: number, extra = "", weight = 700) {
  pen.font = `${weight} ${size}px Rubik`;
  const fit = Math.min(size, (size * max) / pen.measureText(s).width);
  return `<text x="${x}" y="${y}" font-size="${fit.toFixed(1)}" font-weight="${weight}" ${extra}>${esc(s)}</text>`;
}

const MOUTHS: [number, string, boolean?][] = [
  [0.05, "M72 136Q100 148 128 136"],
  [1.05, "M66 132Q100 162 134 132"],
  [4.5, "M60 128H140Q134 170 100 170T60 128Z", true],
  [6, "M62 142Q82 126 100 142T138 140"],
  [Infinity, "M58 146Q72 128 86 144T114 144T142 138"],
];

let clip = 0;
/** La cara de la app, con el nivel más alto de esa persona. `x`, `y` es el centro. */
export function face(level: number, x: number, y: number, size: number, skin: string, line: string) {
  const id = `ojos${clip++}`;
  const [, mouth, open] = MOUTHS.find((m) => level < m[0]) ?? MOUTHS[4];
  const crossed = level >= 4.5;
  const lid = level < 1.05 ? 0 : Math.min(30, (level - 1) * 5);
  const tilt = level < 3 ? 0 : Math.min(8, level) * -4.5 + 13.5;
  const eyes =
    level >= 7.5
      ? `<g fill="none" stroke="#17101f" stroke-width="4" stroke-linecap="round"><path d="M66 82c4-5 10 1 6 6s-15 4-16-5 11-17 20-9 6 25-8 25"/><path d="M134 82c4-5 10 1 6 6s-15 4-16-5 11-17 20-9 6 25-8 25"/></g>`
      : `<g fill="#17101f"><circle cx="${crossed ? 73 : 66}" cy="${crossed ? 89 : 84}" r="11"/><circle cx="${crossed ? 126 : 134}" cy="84" r="11"/></g><g clip-path="url(#${id})"><rect x="36" y="${6 + lid}" width="128" height="51" fill="${skin}" stroke="${line}" stroke-width="4"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${size / 200}) rotate(${tilt}) translate(-100 -100)">
<circle cx="100" cy="100" r="94" fill="${skin}"/>
<g fill="#ff4d5e" opacity="${Math.min(0.75, level / 7)}"><circle cx="42" cy="122" r="17"/><circle cx="158" cy="122" r="17"/></g>
<clipPath id="${id}"><circle cx="66" cy="82" r="25"/><circle cx="134" cy="82" r="25"/></clipPath>
<g fill="#fff"><circle cx="66" cy="82" r="25"/><circle cx="134" cy="82" r="25"/></g>${eyes}
<g stroke="${line}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${level >= 6 ? '<path d="M104 146v14a11 11 0 0 0 22 0v-16Z" fill="#ff7d92"/>' : ""}<path d="${mouth}" fill="${open ? "#5b0d1c" : "none"}"/></g></g>`;
}

const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;

// ---------- Las tres versiones ----------
function foto(friends: Friend[], p: Palette) {
  const titles = titlesOf(friends);
  const c = friends.length;
  const rows = c <= 3 ? [c] : [Math.ceil(c / 2), Math.floor(c / 2)];
  const cell = (W - 80) / rows[0];
  const size = Math.min(cell * 0.92, rows.length === 1 ? 420 : 360);
  const rowH = size + 190;
  let i = 0;
  let y = 610 + (1000 - rowH * rows.length) / 2;
  let out = "";
  for (const k of rows) {
    for (let j = 0; j < k; j++, i++) {
      const x = W / 2 + (j - (k - 1) / 2) * cell;
      out +=
        face(peakOf(friends[i].ev), x, y + size / 2, size, i % 2 ? p.act : p.main, i % 2 ? p.onact : p.ink) +
        text(friends[i].nick, x, y + size + 64, 58, cell - 24, 'text-anchor="middle"', 800) +
        text(titles[i], x, y + size + 112, 36, cell - 44, 'text-anchor="middle"', 500);
    }
    y += rowH;
  }
  return heading("Foto del grupo,", "salgan como salgan", p) + out;
}

/** Cada noche es un cerro con su propia forma. Van a izquierda y derecha para que nadie se tape. */
function cerros(friends: Friend[], p: Palette) {
  const titles = titlesOf(friends);
  const top = Math.max(1, ...friends.map((f) => peakOf(f.ev)));
  const step = Math.min(240, 900 / friends.length);
  const first = 1600 - step * friends.length + 20;
  const width = 470;
  let out = "";
  friends.forEach((f, i) => {
    const base = first + step * i;
    const color = hill(friends.length, i, p);
    const x0 = i % 2 ? 400 : 640;
    const from = f.start - 30 * MIN;
    const to = end(f) + (levelAt(f.ev, end(f)) + 0.7) * 60 * MIN;
    const peak = Math.max(0.1, peakOf(f.ev));
    const tall = step * (0.55 + 0.4 * (peak / top));
    let best = { x: x0, y: 1e9 };
    const points: string[] = [];
    for (let k = 0; k <= 34; k++) {
      const t = from + ((to - from) * k) / 34;
      let level = 0;
      for (let m = -30; m <= 30; m += 6) level += levelAt(f.ev, t + m * MIN) / 11;
      const x = x0 + (width * k) / 34;
      const y = k === 0 || k === 34 ? base : base - (level / peak) * tall;
      if (y < best.y) best = { x, y };
      points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const size = Math.min(150, step * 0.72);
    out +=
      face(peak, Math.min(W - size * 0.62, best.x), best.y - size * 0.4, size, mix(color, "#ffffff", 0.3), "#17101f") +
      `<path d="M-9 1930V${base}H${x0}L${points.join("L")}H1089V1930Z" fill="${color}" stroke="${p.bg}" stroke-width="6" stroke-linejoin="round"/>` +
      `<g fill="${readable(color)}">${text(f.nick, 60, base + Math.min(70, step * 0.42), 54, 330, "", 800)}${text(titles[i], 60, base + Math.min(116, step * 0.68), 34, 340, "", 500)}</g>`;
  });
  return heading("Entre todos", "hicimos un Tunari", p) + out;
}

/** Colores alternados; el cerro de adelante siempre es el del botón. */
const hill = (count: number, i: number, p: Palette) => ((count - 1 - i) % 2 ? p.main : p.act);

function tabla(friends: Friend[], p: Palette) {
  const titles = titlesOf(friends);
  const step = Math.min(200, 940 / friends.length);
  const y0 = 660;
  const head = (s: string, x: number) =>
    `<text x="${x}" y="${y0 - 24}" font-size="36" font-weight="500" text-anchor="middle">${s}</text>`;
  return (
    heading("Lo que dijimos", "y lo que pasó", p) +
    head("Dijo", 790) +
    head("Tomó", 950) +
    friends
      .map((f, i) => {
        const y = y0 + step * i + step / 2;
        const num = (v: number, x: number, w: number) =>
          `<text x="${x}" y="${y + 30}" font-size="88" font-weight="${w}" text-anchor="middle">${v}</text>`;
        return (
          `<path d="M60 ${y - step / 2}H1020" stroke="${p.ink}" stroke-width="3" opacity=".3"/>` +
          face(peakOf(f.ev), 60 + step * 0.4, y, step * 0.8, p.main, p.ink) +
          text(f.nick, 90 + step * 0.8, y - 2, 56, 610 - step * 0.8, "", 800) +
          text(titles[i], 90 + step * 0.8, y + 44, 36, 610 - step * 0.8, "", 500) +
          num(f.plan, 790, 400) +
          num(drinks(f), 950, 900)
        );
      })
      .join("")
  );
}

const heading = (a: string, b: string, p: Palette) =>
  `<g fill="${p.ink}">${text(a, 60, 330, 104, 960, "", 900)}${text(b, 60, 436, 104, 960, "", 900)}</g>`;

export function card(style: Style, friends: Friend[], p: Palette, font: string) {
  clip = 0;
  const date = new Date(Math.min(...friends.map((f) => f.start))).toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const sum = (g: (f: Friend) => number) => friends.reduce((a, f) => a + g(f), 0);
  const total = `Entre ${friends.length}: ${n(sum(drinks), "ficha", "fichas")} y ${n(sum((f) => countOf(f.ev, "w")), "vaso", "vasos")} de agua`;
  const body = { foto, cerros, tabla }[style](friends, p);
  const foot = style === "cerros" ? readable(p.act) : p.ink;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="1920" viewBox="0 0 ${W} 1920"><style>@font-face{font-family:Rubik;src:url(${font}) format("woff2");font-weight:300 900}text{font-family:Rubik,sans-serif}</style>
<path fill="${p.bg}" d="M0 0H${W}V1920H0Z"/><g fill="${p.ink}">
${text(date.charAt(0).toUpperCase() + date.slice(1), 62, 216, 40, 900, "", 500)}
${text(total, 62, 506, 42, 956, "", 500)}
${body}</g><g fill="${foot}">
${text("Golden Chip", 60, 1716, 54, 500, "", 900)}
${text("Hecha por tu empresa", 60, 1764, 34, 500, "", 500)}
${text("¿Y tu mesa?", 1020, 1716, 54, 420, 'text-anchor="end"', 700)}</g></svg>`;
}
