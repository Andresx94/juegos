// Pantallas de la demo. Las reglas están en juego.js.
const CLAVE = "subasta:demo";
const app = document.getElementById("app");
const voz = document.getElementById("voz");
const demo = document.getElementById("demo");

const inicial = {
  diseno: "puesto",
  pantalla: "mesa",
  dados: 1,
  cuantos: 4,
  nombres: ["Vale", "Beto", "Caro", "Nico"],
  lejos: false, // cada uno con su teléfono
  yo: null, // null: todos juegan en este teléfono
  entraron: 0,
  partida: null,
  antes: null, // para deshacer la última decisión
};

let e = { ...inicial };
try {
  e = { ...e, ...JSON.parse(localStorage.getItem(CLAVE)) };
} catch {
  /* sin guardado: se empieza de cero */
}

// Andres eligió Puesto. Los otros dos diseños se comparan abriendo la página con #disenos.
demo.hidden = location.hash !== "#disenos";
if (demo.hidden) e.diseno = "puesto";

let reloj = 0;
let tocado = 0; // cuándo cambió la partida, para no leer un doble toque como otra decisión

const limpio = (t) =>
  t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const boton = (accion, texto, clase = "fuerte", extra = "") =>
  `<button data-a="${accion}" class="${clase}" ${extra}>${texto}</button>`;
const icono = (accion, nombre, trazo, extra = "") =>
  `<button data-a="${accion}" class="icono" aria-label="${nombre}" ${extra}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${trazo}"/></svg></button>`;
const EQUIS = "M6 6l12 12M18 6L6 18";
const VOLVER = "M9 5L4 10l5 5M4 10h10a5 5 0 010 10h-3";
const MENOS = "M6 12h12";
const MAS = "M12 6v12M6 12h12";

// ---------- Piezas ----------

const PUNTOS = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
  6: [[29, 24], [71, 24], [29, 50], [71, 50], [29, 76], [71, 76]],
};

function dibujarDado(cara, clase) {
  const puntos = PUNTOS[cara].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join("");
  return `<svg class="dado ${clase}" viewBox="0 0 100 100" aria-hidden="true"><rect x="2" y="2" width="96" height="96" rx="18"/>${puntos}</svg>`;
}

function dados(p, nuevo) {
  const caras = p.tiro ?? Array(p.dados).fill(1);
  const clase = p.tiro ? (nuevo ? "gira" : "") : "quieto";
  const suma = p.dados > 1 && p.tiro ? `<span class="suma">${sumar(p.tiro)}</span>` : "";
  return `<div class="dados" style="--d:${p.dados}">${caras.map((c) => dibujarDado(c, clase)).join("")}${suma}</div>`;
}

function numeros(p, i, nuevo) {
  const j = p.jugadores[i];
  const n = p.fase === "jugar" && p.tiro ? sumar(p.tiro) : null;
  let marcado = false; // un tiro tacha un solo número, aunque lo tenga repetido
  const hechos = j.numeros.map((x, k) => {
    let clase = "";
    if (x.fuera) {
      clase = "fuera";
      if (nuevo && p.aviso?.quien === i && p.aviso.cual === k) clase += " recien";
    } else if (x.n === n && !marcado) {
      clase = "sale";
      marcado = true;
    }
    return `<span class="numero ${clase}">${x.n}</span>`;
  });
  const vacios = Array(p.cuantos - j.numeros.length).fill('<span class="numero vacio"></span>');
  return `<div class="numeros">${[...hechos, ...vacios].join("")}</div>`;
}

const nombre = (p, i) => limpio(p.jugadores[i].nombre);
const esMio = (p) => e.yo === null || e.yo === p.turno;
const lista = (nombres) =>
  nombres.length < 2 ? nombres.join("") : `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;

const NADIE = ["Ni regalado", "No hubo caseros", "Ni con yapa", "Ese ya no se vende"];

/** Una sola línea, siempre en el mismo lugar: qué pasa o qué acaba de pasar. */
function aviso(p) {
  const a = p.aviso;
  const mio = esMio(p);
  if (p.fase === "llenar") {
    const faltan = p.cuantos - p.jugadores[p.turno].numeros.length;
    const tuyo = e.yo === p.turno;
    if (!faltan) return tuyo ? "Ya tienes todos tus números" : "Ya tiene todos sus números";
    const a = tuyo ? "Te" : "Le";
    return faltan === 1 ? `${a} falta un número` : `${a} faltan ${faltan} números`;
  }
  if (p.tiro) {
    const n = sumar(p.tiro);
    const quienes = quienesLoTienen(p);
    if (!quienes.length) return `Nadie necesita el ${n}`;
    if (!mio && quienes.includes(e.yo)) return `¡Tú necesitas el ${n}! Ofrécele algo`;
    if (!mio) return `Salió ${n}. Está vendiendo`;
    if (quienes.length === 1 && quienes[0] === p.turno) return `¡Tu ${n}! Táchalo`;
    return quienes.includes(p.turno) ? `¿Te quedas el ${n} o lo vendes?` : `¿Quién te compra el ${n}?`;
  }
  if (!a) return "";
  if (a.tipo === "arranca") return "Todos listos. ¡Empieza el remate!";
  if (a.tipo === "nadie") return `${a.habia ? "Nadie compró el" : "Nadie tenía el"} ${a.n}. ${NADIE[p.paso % NADIE.length]}`;
  if (a.salio) return `¡${nombre(p, a.quien)} ya terminó! Puesto ${p.jugadores[a.quien].lugar}`;
  if (a.tipo === "propio") return `${nombre(p, a.quien)} tachó su ${a.n}`;
  return `¡Vendido! ${nombre(p, a.quien)} se llevó el ${a.n}`;
}

/** El botón de abajo. Null cuando hay que elegir a una persona. */
function principal(p) {
  if (!esMio(p)) return `<p class="nota espera">Esperando a ${nombre(p, p.turno)}</p>`;
  if (puedeTirar(p)) return boton("tirar", "Tirar");
  if (p.fase === "llenar") {
    if (e.yo !== null) return boton("seguir", "Listo");
    const sigue = p.turno + 1;
    return boton("seguir", sigue < p.jugadores.length ? `Le toca a ${nombre(p, sigue)}` : "Empezar el remate");
  }
  if (quienesLoTienen(p).length) return null;
  return boton("seguir", e.yo === null ? `Le toca a ${nombre(p, siguienteVivo(p.jugadores, p.turno))}` : "Seguir");
}

// ---------- Partida: tres maneras de verla ----------

function barra(p, titulo) {
  const puede = e.antes && !p.tiro ? "" : "disabled";
  return `<div class="barra">${icono("salir", "Salir", EQUIS)}${titulo}${icono("deshacer", "Deshacer", VOLVER, puede)}</div>`;
}
const deQuien = (p) =>
  `<div class="turno">${e.yo === p.turno ? "Te toca" : nombre(p, p.turno)}</div>`;

function verPuesto(p, nuevo) {
  const quienes = quienesLoTienen(p);
  const filas = p.jugadores
    .map((j, i) => {
      const viva = quienes.includes(i);
      const clase = viva ? (esMio(p) ? "viva" : "toca") : quienes.length ? "apagada" : i === p.turno ? "toca" : "";
      const nota = j.lugar
        ? `<small>Puesto ${j.lugar}</small>`
        : viva
          ? `<small>${!esMio(p) ? "Lo necesita" : i === p.turno ? "Tachar" : "Vender"}</small>`
          : "";
      return `<button data-a="tachar" data-i="${i}" class="fila ${clase}" ${viva && esMio(p) ? "" : "disabled"}>
        <span class="quien"><span>${i === e.yo ? "Tú" : nombre(p, i)}</span>${nota}</span>${numeros(p, i, nuevo)}</button>`;
    })
    .join("");
  return `<section class="pantalla puesto ${p.cuantos > 4 ? "muchos" : ""}">
    ${barra(p, deQuien(p))}${dados(p, nuevo)}<p class="aviso">${aviso(p)}</p>
    <div class="rollo filas">${filas}</div>
    ${principal(p) ?? boton("seguir", "Nadie lo quiso", "normal")}</section>`;
}

function acciones(p) {
  const unico = principal(p);
  if (unico) return unico;
  const quienes = quienesLoTienen(p);
  const propio = quienes.includes(p.turno)
    ? boton("tachar", `Tachar mi ${sumar(p.tiro)}`, "fuerte", `data-i="${p.turno}"`)
    : "";
  const otros = quienes
    .filter((i) => i !== p.turno)
    .map((i) => boton("tachar", `A ${nombre(p, i)}`, "", `data-i="${i}"`))
    .join("");
  return `${otros && `<h2>Vender</h2><div class="compradores">${otros}</div>`}<div class="dos">${propio}${boton("seguir", "Nadie lo quiso", "normal")}</div>`;
}

function verRemate(p, nuevo) {
  // En tu teléfono ves siempre tus números; en uno compartido, los del turno.
  const de = e.yo ?? p.turno;
  return `<section class="pantalla remate ${p.cuantos > 4 ? "muchos" : ""}">
    ${barra(p, "")}<div class="centro">${deQuien(p)}${dados(p, nuevo)}
    <p class="aviso">${aviso(p)}</p>${numeros(p, de, nuevo)}</div>
    <div class="acciones">${acciones(p)}</div></section>`;
}

function verPizarra(p, nuevo) {
  const sale = p.fase === "jugar" && p.tiro ? sumar(p.tiro) : null;
  const casillas = [];
  for (let n = p.dados; n <= p.dados * 6; n++) {
    const quienes = p.jugadores.flatMap((j, i) => {
      const veces = j.numeros.filter((x) => x.n === n && !x.fuera).length;
      return veces ? [nombre(p, i) + (veces > 1 ? `\u00a0×${veces}` : "")] : [];
    });
    const clase = n === sale ? "sale" : quienes.length ? "" : "libre";
    casillas.push(`<div class="casilla ${clase}"><b>${n}</b>${quienes.join(", ")}</div>`);
  }
  return `<section class="pantalla pizarra" style="--columnas:${p.dados === 1 ? 3 : 4}">
    ${barra(p, "")}<div class="cabeza">${deQuien(p)}${dados(p, nuevo)}</div>
    <p class="aviso">${aviso(p)}</p><div class="rollo casillas">${casillas.join("")}</div>
    <div class="acciones">${acciones(p)}</div></section>`;
}

// ---------- Las demás pantallas ----------

function verMesa() {
  const elegir = (accion, valores, actual) =>
    `<div class="opciones">${valores
      .map(([v, t]) => `<button data-a="${accion}" data-i="${v}" aria-pressed="${v === actual}">${t}</button>`)
      .join("")}</div>`;
  const personas = e.nombres
    .map(
      (n, i) => `<li><input data-n="${i}" value="${limpio(n)}" maxlength="12" autocomplete="off"
        placeholder="Nombre" aria-label="Persona ${i + 1}">${icono("quitar", `Quitar persona ${i + 1}`, EQUIS, `data-i="${i}" ${e.nombres.length > 2 ? "" : "disabled"}`)}</li>`,
    )
    .join("");
  return `<section class="pantalla"><div class="titulo"><h1>Subasta</h1>${boton("ayuda", "Cómo se juega", "texto")}</div>
    <div class="rollo">
      <div class="linea"><h2>Dados</h2>${elegir("dados", [[1, "1"], [2, "2"], [3, "3"]], e.dados)}</div>
      <div class="linea"><h2>Números por persona</h2><div class="pasos">
        ${icono("cuantos", "Menos números", MENOS, `data-i="-1" ${e.cuantos > 2 ? "" : "disabled"}`)}<b>${e.cuantos}</b>
        ${icono("cuantos", "Más números", MAS, `data-i="1" ${e.cuantos < 6 ? "" : "disabled"}`)}</div></div>
      <div class="linea"><h2>Teléfonos</h2>${elegir("lejos", [[0, "Solo este"], [1, "Cada uno"]], Number(e.lejos))}</div>
      <ol class="personas">${personas}</ol>
      ${e.nombres.length < 12 ? boton("agregar", "Agregar persona", "texto") : ""}
    </div><p class="nota falta" id="falta"></p>${boton("empezar", e.lejos ? "Crear la mesa" : "Empezar")}</section>`;
}

function verInvitar() {
  const filas = e.nombres
    .map((n, i) => `<li>${limpio(n)}<span>${i <= e.entraron ? "Ya está" : "Falta entrar"}</span></li>`)
    .join("");
  return `<section class="pantalla"><div class="barra">${icono("salir", "Volver", EQUIS)}</div>
    <h1>Invitar</h1><div class="rollo"><div style="height:16px"></div><div class="codigo">K7Q2</div>
    ${boton("compartir", "Mandar el enlace", "normal")}
    <ul class="entraron">${filas}</ul></div>
    <p class="nota">Es una demo: los otros teléfonos juegan solos</p>
    ${boton("arrancar", "Empezar")}${boton("invitado", "Demo: verlo como invitado", "texto")}</section>`;
}

function verQuien() {
  return `<section class="pantalla"><div class="titulo"><h1>¿Quién eres?</h1></div>
    <div class="rollo elige">${e.nombres.map((n, i) => (i ? boton("soy", limpio(n), "normal", `data-i="${i}"`) : "")).join("")}</div></section>`;
}

function verFin(p) {
  const orden = [...p.jugadores].sort((a, b) => a.lugar - b.lugar);
  const filas = orden
    .map((j, i) => {
      const quedan = j.numeros.filter((x) => !x.fuera).map((x) => x.n);
      const nota =
        i === orden.length - 1 && quedan.length
          ? `<small>Se quedó con la mercadería: ${lista(quedan)}</small>`
          : "";
      return `<li><b>${j.lugar}</b><div>${limpio(j.nombre)}${nota}</div></li>`;
    })
    .join("");
  return `<section class="pantalla"><div class="titulo"><h1>¡Se remató todo!</h1></div>
    <div class="rollo"><ol class="puestos">${filas}</ol></div>
    ${boton("arrancar", "Otra ronda")}${boton("mesa", "Cambiar la mesa", "texto")}</section>`;
}

// ---------- Mostrar y tocar ----------

function pintar(nuevo = false) {
  clearTimeout(reloj);
  const p = e.partida;
  const vistas = { puesto: verPuesto, remate: verRemate, pizarra: verPizarra };
  const pantallas = { mesa: verMesa, invitar: verInvitar, quien: verQuien };
  const foco = document.activeElement?.dataset;
  const rollo = app.querySelector(".rollo")?.scrollTop ?? 0;

  if (e.pantalla !== "juego") app.innerHTML = pantallas[e.pantalla]();
  else if (p.fase === "fin") app.innerHTML = verFin(p);
  else app.innerHTML = vistas[e.diseno](p, nuevo);

  const caja = app.querySelector(".rollo");
  if (caja) caja.scrollTop = rollo;
  if (foco?.a) {
    const misma = [...app.querySelectorAll(`[data-a="${foco.a}"]`)];
    (misma.find((b) => b.dataset.i === foco.i) ?? misma[0])?.focus({ preventScroll: true });
  }
  if (e.pantalla === "juego" && p.fase !== "fin") {
    const texto = `${p.jugadores[p.turno].nombre}. ${app.querySelector(".aviso").textContent}`;
    if (voz.textContent !== texto) voz.textContent = texto;
  }
  for (const b of demo.querySelectorAll("button"))
    b.setAttribute("aria-pressed", b.dataset.d === e.diseno);

  try {
    localStorage.setItem(CLAVE, JSON.stringify(e));
  } catch {
    /* sin espacio: la demo sigue igual */
  }
  simular();
}

function cambiar(cambios, nuevo) {
  e = { ...e, ...cambios };
  pintar(nuevo);
}

function mover(partida, antes = null) {
  if (partida === e.partida) return;
  tocado = performance.now();
  cambiar({ partida, antes }, true);
}

/** Los otros teléfonos, inventados: entran a la mesa y juegan solos. */
function simular() {
  const p = e.partida;
  if (e.pantalla === "invitar" && e.entraron < e.nombres.length - 1)
    reloj = setTimeout(() => cambiar({ entraron: e.entraron + 1 }), 1200);
  if (e.pantalla !== "juego" || p.fase === "fin" || esMio(p)) return;
  const quienes = quienesLoTienen(p);
  const espera = p.fase === "llenar" ? 500 : quienes.includes(e.yo) ? 2600 : p.tiro ? 1500 : 1100;
  reloj = setTimeout(() => {
    if (puedeTirar(p)) return mover(tirar(p, lanzar(p.dados)));
    if (!quienes.length) return mover(seguir(p));
    const suyo = quienes.includes(p.turno) && Math.random() < 0.7;
    mover(tachar(p, suyo ? p.turno : quienes[Math.floor(Math.random() * quienes.length)]));
  }, espera);
}

function nombresListos() {
  const nombres = e.nombres.map((n) => n.trim()).filter(Boolean);
  const unicos = new Set(nombres.map((n) => n.toLowerCase()));
  const falta =
    nombres.length < 2
      ? "Faltan personas: mínimo dos"
      : unicos.size < nombres.length
        ? "Hay dos nombres iguales"
        : "";
  document.getElementById("falta").textContent = falta;
  return falta ? null : nombres;
}

const nueva = () => crearPartida({ dados: e.dados, cuantos: e.cuantos, nombres: e.nombres });

const hacer = {
  dados: (i) => cambiar({ dados: i }),
  cuantos: (i) => cambiar({ cuantos: Math.min(6, Math.max(2, e.cuantos + i)) }),
  lejos: (i) => cambiar({ lejos: i === 1 }),
  quitar: (i) => cambiar({ nombres: e.nombres.filter((_, k) => k !== i) }),
  agregar: () => {
    cambiar({ nombres: [...e.nombres, ""] });
    const ultimo = [...app.querySelectorAll("input")].at(-1);
    ultimo.focus();
    ultimo.scrollIntoView({ block: "nearest" });
  },
  ayuda: () => document.getElementById("ayuda").showModal(),
  empezar: () => {
    const nombres = nombresListos();
    if (!nombres) return;
    e.nombres = nombres;
    if (e.lejos) cambiar({ pantalla: "invitar", yo: 0, entraron: 0 });
    else cambiar({ pantalla: "juego", yo: null, partida: nueva(), antes: null });
  },
  compartir: () => {
    app.querySelector(".nota").textContent = "En la demo no se manda nada";
  },
  invitado: () => cambiar({ pantalla: "quien" }),
  soy: (i) => cambiar({ pantalla: "juego", yo: i, partida: nueva(), antes: null }),
  arrancar: () => cambiar({ pantalla: "juego", partida: nueva(), antes: null }),
  tirar: () => mover(tirar(e.partida, lanzar(e.partida.dados))),
  seguir: () => mover(seguir(e.partida), e.partida.fase === "jugar" ? e.partida : null),
  tachar: (i) => mover(tachar(e.partida, i), e.partida),
  deshacer: () => e.antes && cambiar({ partida: e.antes, antes: null }),
  salir: () =>
    e.pantalla === "juego" ? document.getElementById("salir").showModal() : hacer.mesa(),
  mesa: () => cambiar({ pantalla: "mesa", yo: null, partida: null, antes: null }),
};

document.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.d) return cambiar({ diseno: b.dataset.d });
  if (b.dataset.cerrar !== undefined) b.closest("dialog").close();
  const { a, i } = b.dataset;
  if (!a) return;
  // El segundo toque de un doble toque no puede decidir una venta.
  if ((a === "seguir" || a === "tachar") && performance.now() - tocado < 300) return;
  hacer[a](Number(i));
});

app.addEventListener("input", (ev) => {
  e.nombres[Number(ev.target.dataset.n)] = ev.target.value;
  document.getElementById("falta").textContent = "";
});

pintar();
