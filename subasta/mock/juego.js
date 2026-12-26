// Reglas de Subasta, sin pantalla. Cada función recibe la partida y devuelve otra nueva.
// `tiro` son las caras de los dados del turno, o null si todavía no se tiró.

function crearPartida({ dados, cuantos, nombres }) {
  return {
    dados,
    cuantos,
    jugadores: nombres.map((nombre) => ({ nombre, numeros: [], lugar: null })),
    fase: "llenar",
    turno: 0,
    tiro: null,
    aviso: null,
    paso: 0,
  };
}

const sumar = (tiro) => tiro.reduce((a, b) => a + b, 0);

function dado() {
  const uno = new Uint8Array(1);
  do crypto.getRandomValues(uno);
  while (uno[0] >= 252); // 252 es múltiplo de 6: todas las caras salen igual
  return (uno[0] % 6) + 1;
}

const lanzar = (dados) => Array.from({ length: dados }, dado);

/** Los que todavía necesitan el número que salió. */
function quienesLoTienen(p) {
  if (p.fase !== "jugar" || !p.tiro) return [];
  const n = sumar(p.tiro);
  return p.jugadores.flatMap((j, i) => (j.numeros.some((x) => x.n === n && !x.fuera) ? [i] : []));
}

const lleno = (p) => p.jugadores[p.turno].numeros.length >= p.cuantos;

const puedeTirar = (p) => (p.fase === "llenar" ? !lleno(p) : p.fase === "jugar" && !p.tiro);

function siguienteVivo(jugadores, turno) {
  let t = turno;
  do t = (t + 1) % jugadores.length;
  while (jugadores[t].lugar);
  return t;
}

function tirar(p, caras) {
  if (!puedeTirar(p)) return p;
  const jugadores =
    p.fase === "jugar"
      ? p.jugadores
      : p.jugadores.map((j, i) =>
          i === p.turno ? { ...j, numeros: [...j.numeros, { n: sumar(caras), fuera: false }] } : j,
        );
  return { ...p, jugadores, tiro: caras, aviso: null, paso: p.paso + 1 };
}

/** Al llenar: pasa al siguiente jugador. Al jugar: nadie se queda con el número. */
function seguir(p) {
  const paso = p.paso + 1;
  if (p.fase === "llenar") {
    if (!lleno(p)) return p;
    const ultimo = p.turno === p.jugadores.length - 1;
    return {
      ...p,
      fase: ultimo ? "jugar" : "llenar",
      turno: ultimo ? 0 : p.turno + 1,
      tiro: null,
      aviso: ultimo ? { tipo: "arranca" } : null,
      paso,
    };
  }
  if (p.fase !== "jugar" || !p.tiro) return p;
  return {
    ...p,
    turno: siguienteVivo(p.jugadores, p.turno),
    tiro: null,
    aviso: { tipo: "nadie", n: sumar(p.tiro), habia: quienesLoTienen(p).length > 0 },
    paso,
  };
}

/** Tacha el número que salió a `quien`: el del turno, o la persona que se lo compró. */
function tachar(p, quien) {
  if (!quienesLoTienen(p).includes(quien)) return p;
  const n = sumar(p.tiro);
  const cual = p.jugadores[quien].numeros.findIndex((x) => x.n === n && !x.fuera);
  const jugadores = p.jugadores.map((j, i) =>
    i === quien
      ? { ...j, numeros: j.numeros.map((x, k) => (k === cual ? { ...x, fuera: true } : x)) }
      : j,
  );
  const salio = jugadores[quien].numeros.every((x) => x.fuera);
  if (salio) jugadores[quien].lugar = Math.max(0, ...jugadores.map((j) => j.lugar ?? 0)) + 1;

  const vivos = jugadores.filter((j) => !j.lugar);
  const fin = vivos.length === 1;
  if (fin) vivos[0].lugar = jugadores.length;

  return {
    ...p,
    jugadores,
    fase: fin ? "fin" : "jugar",
    turno: fin ? p.turno : siguienteVivo(jugadores, p.turno),
    tiro: null,
    aviso: { tipo: quien === p.turno ? "propio" : "venta", n, quien, de: p.turno, cual, salio },
    paso: p.paso + 1,
  };
}
