// Juega miles de partidas con las reglas y dice cuánto duran. Uso: node subasta/mock/probar.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const codigo = readFileSync(new URL("juego.js", import.meta.url), "utf8");
const { crearPartida, lanzar, tirar, seguir, tachar, quienesLoTienen, puedeTirar } = new Function(
  `${codigo}; return { crearPartida, lanzar, tirar, seguir, tachar, quienesLoTienen, puedeTirar };`,
)();

function llenar(p) {
  while (p.fase === "llenar") p = puedeTirar(p) ? tirar(p, lanzar(p.dados)) : seguir(p);
  return p;
}

// Casos puntuales, con dados elegidos.
let p = crearPartida({ dados: 1, cuantos: 2, nombres: ["A", "B", "C"] });
for (const cara of [5, 5, 5, 2, 3, 1]) {
  p = tirar(p, [cara]);
  if (!puedeTirar(p)) p = seguir(p);
}
assert.equal(p.fase, "jugar");
assert.equal(p.turno, 0);
assert.equal(seguir(p), p, "no se pasa sin tirar");
p = tirar(p, [5]);
assert.equal(tirar(p, [1]), p, "no se tira dos veces");
assert.deepEqual(quienesLoTienen(p), [0, 1]);
assert.equal(tachar(p, 2), p, "C no tiene el 5");
p = tachar(p, 0);
assert.equal(p.jugadores[0].numeros.filter((x) => x.fuera).length, 1, "un tiro tacha uno solo");
p = tachar(tirar(p, [5]), 0); // B le vende a A, que sale fuera de su turno
assert.equal(p.jugadores[0].lugar, 1);
assert.equal(p.turno, 2);
p = seguir(tirar(p, [6]));
assert.equal(p.turno, 1, "salta al que ya salió");
p = tachar(tirar(p, [5]), 1);
p = seguir(tirar(p, [6]));
p = tachar(tirar(p, [2]), 1);
assert.equal(p.fase, "fin");
assert.deepEqual(
  p.jugadores.map((j) => j.lugar),
  [1, 2, 3],
);

// Partidas al azar: el del turno tacha lo suyo si puede; si no, vende.
console.log("Tiros por partida, 5 personas con 4 números (mitad / 1 de cada 10 pasa de)");
for (const dados of [1, 2, 3]) {
  const largos = [];
  let vacios = 0;
  for (let i = 0; i < 4000; i++) {
    p = llenar(crearPartida({ dados, cuantos: 4, nombres: ["A", "B", "C", "D", "E"] }));
    let tiros = 0;
    while (p.fase === "jugar") {
      p = tirar(p, lanzar(dados));
      tiros++;
      const quienes = quienesLoTienen(p);
      if (!quienes.length) vacios++;
      p = quienes.length ? tachar(p, quienes.includes(p.turno) ? p.turno : quienes[0]) : seguir(p);
      assert.ok(tiros < 5000);
    }
    assert.deepEqual(
      p.jugadores.map((j) => j.lugar).sort(),
      [1, 2, 3, 4, 5],
    );
    largos.push(tiros);
  }
  largos.sort((a, b) => a - b);
  const total = largos.reduce((a, b) => a + b, 0);
  const vacio = Math.round((100 * vacios) / total);
  console.log(`${dados} dado(s): ${largos[2000]} / ${largos[3600]}, sin interesados ${vacio} %`);
}
console.log("Reglas bien.");
