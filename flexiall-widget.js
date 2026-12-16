// FlexiAll – widget para Scriptable (iPhone)
// • Detecta solo el día y la comida según la hora, igual que la app.
// • Tocar 🥦 / 🍫 / 🥦🍫 o una pista (S I H P) GUARDA la selección en el widget, sin abrir FlexiAll.
//   (iOS abre Scriptable un instante para guardar; volvé al inicio y listo).
// • Tocar de nuevo una opción marcada la desmarca.
// • "Abrir app" abre FlexiAll y le pasa todo lo guardado en el widget.
// By Marcapde

const APP = "https://teaikl.github.io/flexiall/";
const ARCHIVO = "flexiall-widget-datos.json";
const DIAS_A_ENVIAR = 14;

const MEALS = { des: "Desayuno", alm: "Almuerzo", mer: "Merienda", cena: "Cena" };
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const TIPOS = { v: "🥦 Nutritiva", c: "🍫 Disfrute", vc: "🥦🍫 + dulce" };
const PNOM = { S: "Salteada", I: "Incompleta", H: "Hambre", P: "Picoteo" };
const C = (l, d) => Color.dynamic(new Color(l), new Color(d));

// Paleta: crema, verde, chocolate y detalles en violeta
const CREMA1 = C("#FBF7EE", "#1C1824");
const CREMA2 = C("#F4EEDF", "#15121B");
const TINTA = C("#2A2433", "#F3EEF8");
const GRIS = C("#7C7486", "#B3A9C2");
const VIOLETA = C("#6D4FB3", "#B59CF0");
const VIOLETA_SUAVE = C("#EEE7FA", "#2E2545");
const VERDE = C("#1F6B3F", "#7FD6A2");
const VERDE_SUAVE = C("#E3F1E6", "#1D3326");
const CHOCO = C("#7A4328", "#E3A985");
const CHOCO_SUAVE = C("#F5E7DC", "#3A271D");
const BLANCO = C("#FFFFFF", "#241F2E");
const SOBRE_COLOR = C("#FFFFFF", "#15121B");

// ---------- fecha y comida actual ----------
const ahora = new Date();
const h = ahora.getHours();
const comidaActual = h < 11 ? "des" : h < 16 ? "alm" : h < 20 ? "mer" : "cena";
const pad = n => String(n).padStart(2, "0");
const claveFecha = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoy = claveFecha(ahora);

// ---------- datos guardados en el celular ----------
const fm = FileManager.local();
const ruta = fm.joinPath(fm.documentsDirectory(), ARCHIVO);
function leer() {
  try { return fm.fileExists(ruta) ? JSON.parse(fm.readString(ruta)) : {}; } catch (e) { return {}; }
}
function guardar(d) {
  // conserva solo los últimos 30 días
  const limite = new Date(ahora); limite.setDate(limite.getDate() - 30);
  const lk = claveFecha(limite);
  for (const k of Object.keys(d)) if (k < lk) delete d[k];
  fm.writeString(ruta, JSON.stringify(d));
}
let datos = leer();

// ---------- si se tocó un botón del widget: guardar ----------
const q = (args && args.queryParameters) || {};
if (q.a) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(q.d || "") ? q.d : hoy;
  const m = MEALS[q.m] ? q.m : comidaActual;
  datos[d] = datos[d] || {};
  const e = datos[d][m] || { t: "", p: "" };
  let aviso = "";
  if (q.a === "t" && TIPOS[q.v]) {
    e.t = e.t === q.v ? "" : q.v;
    aviso = e.t ? TIPOS[e.t] : "Tipo borrado";
  } else if (q.a === "p" && PNOM[q.v]) {
    e.p = e.p.includes(q.v) ? e.p.replace(q.v, "") : e.p + q.v;
    aviso = (e.p.includes(q.v) ? "Pista: " : "Pista quitada: ") + PNOM[q.v];
  }
  e.ts = Date.now();
  datos[d][m] = e;
  guardar(datos);

  const n = new Notification();
  n.title = `Guardado · ${MEALS[m]}`;
  n.body = `${aviso}. Ya podés volver al inicio.`;
  n.sound = null;
  await n.schedule();
  Script.complete();
  return;
}

// ---------- links ----------
const urlAccion = (a, v) =>
  `scriptable:///run/${encodeURIComponent(Script.name())}?a=${a}&v=${v}&m=${comidaActual}&d=${hoy}`;

function urlApp() {
  const desde = new Date(ahora); desde.setDate(desde.getDate() - DIAS_A_ENVIAR);
  const dk = claveFecha(desde);
  const envio = {};
  for (const [k, v] of Object.entries(datos)) if (k >= dk) envio[k] = v;
  let u = `${APP}?m=${comidaActual}&d=${hoy}`;
  if (Object.keys(envio).length) u += `&sync=${encodeURIComponent(JSON.stringify(envio))}`;
  return u;
}

const actual = (datos[hoy] && datos[hoy][comidaActual]) || { t: "", p: "" };

// ---------- widget ----------
const familia = config.widgetFamily || "medium";
const grande = familia === "large" || familia === "extraLarge";

const w = new ListWidget();
const fondo = new LinearGradient();
fondo.colors = [CREMA1, CREMA2];
fondo.locations = [0, 1];
w.backgroundGradient = fondo;
w.setPadding(12, 14, 12, 14);

if (familia === "small") {
  chico();
} else {
  w.url = urlApp();
  encabezado();
  w.addSpacer(grande ? 14 : 8);

  const fila = w.addStack();
  const alto = grande ? 84 : 48;
  tipo(fila, "v", "🥦", "Nutritiva", VERDE, VERDE_SUAVE, alto);
  fila.addSpacer(8);
  tipo(fila, "c", "🍫", "Disfrute", CHOCO, CHOCO_SUAVE, alto);
  fila.addSpacer(8);
  tipo(fila, "vc", "🥦🍫", "+ dulce", VIOLETA, VIOLETA_SUAVE, alto);

  w.addSpacer(grande ? 12 : 7);
  if (grande) {
    const sub = w.addText("Pistas");
    sub.font = Font.semiboldSystemFont(13);
    sub.textColor = GRIS;
    w.addSpacer(6);
  }

  const p = w.addStack();
  const letras = ["S", "I", "H", "P"];
  letras.forEach((l, i) => {
    pista(p, l, PNOM[l], grande ? 52 : 32);
    if (i < letras.length - 1) p.addSpacer(6);
  });

  if (grande) {
    w.addSpacer();
    const linea = w.addStack();
    linea.size = new Size(298, 1);
    linea.backgroundColor = VIOLETA_SUAVE;
    w.addSpacer(10);
    const f = w.addText("Una comida flexible no borra una semana de comidas ordenadas.");
    f.font = Font.italicSystemFont(13);
    f.textColor = GRIS;
    w.addSpacer(4);
    const by = w.addText("By Marcapde");
    by.font = Font.mediumSystemFont(11);
    by.textColor = VIOLETA;
  }
}

function encabezado() {
  const head = w.addStack();
  head.centerAlignContent();

  const izq = head.addStack();
  izq.layoutVertically();
  const marca = izq.addText("FLEXIALL");
  marca.font = Font.heavySystemFont(10);
  marca.textColor = VIOLETA;
  const t = izq.addText(`${MEALS[comidaActual]} · ${DIAS[ahora.getDay()]} ${ahora.getDate()}`);
  t.font = Font.boldRoundedSystemFont(grande ? 20 : 16);
  t.textColor = TINTA;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.75;

  head.addSpacer();
  const ab = head.addStack();
  ab.url = urlApp();
  ab.borderColor = VIOLETA;
  ab.borderWidth = 1.5;
  ab.cornerRadius = 12;
  ab.backgroundColor = BLANCO;
  ab.setPadding(5, 11, 5, 11);
  const abt = ab.addText("Abrir app ›");
  abt.font = Font.semiboldRoundedSystemFont(12);
  abt.textColor = VIOLETA;
}

function tipo(parent, codigo, emoji, texto, color, suave, alto) {
  const on = actual.t === codigo;
  const s = parent.addStack();
  s.layoutVertically();
  s.centerAlignContent();
  s.size = new Size(94, alto);
  s.backgroundColor = on ? color : suave;
  s.borderColor = color;
  s.borderWidth = on ? 2 : 1;
  s.cornerRadius = 14;
  s.url = urlAccion("t", codigo);

  const r1 = s.addStack();
  r1.addSpacer();
  const e = r1.addText(emoji);
  e.font = Font.systemFont(alto > 60 ? 28 : 18);
  r1.addSpacer();

  const r2 = s.addStack();
  r2.addSpacer();
  const t = r2.addText(on ? `✓ ${texto}` : texto);
  t.font = Font.semiboldRoundedSystemFont(alto > 60 ? 13 : 11);
  t.textColor = on ? SOBRE_COLOR : color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.8;
  r2.addSpacer();
}

function pista(parent, letra, nombre, alto) {
  const on = (actual.p || "").includes(letra);
  const s = parent.addStack();
  s.size = new Size(70, alto);
  s.centerAlignContent();
  s.backgroundColor = on ? VIOLETA : BLANCO;
  s.borderColor = VIOLETA;
  s.borderWidth = 1;
  s.cornerRadius = alto / 2.4;
  s.url = urlAccion("p", letra);
  s.setPadding(0, 6, 0, 6);
  if (alto > 40) s.layoutVertically();

  const r = s.addStack();
  r.centerAlignContent();
  r.addSpacer();
  const l = r.addText(letra);
  l.font = Font.heavyRoundedSystemFont(alto > 40 ? 17 : 12);
  l.textColor = on ? SOBRE_COLOR : VIOLETA;
  if (alto <= 40) {
    r.addSpacer(3);
    const n = r.addText(nombre);
    n.font = Font.mediumSystemFont(10);
    n.textColor = on ? SOBRE_COLOR : TINTA;
    n.lineLimit = 1;
    n.minimumScaleFactor = 0.7;
  }
  r.addSpacer();

  if (alto > 40) {
    const r2 = s.addStack();
    r2.addSpacer();
    const n = r2.addText(nombre);
    n.font = Font.mediumSystemFont(11);
    n.textColor = on ? SOBRE_COLOR : TINTA;
    n.lineLimit = 1;
    n.minimumScaleFactor = 0.8;
    r2.addSpacer();
  }
}

function chico() {
  // El tamaño chico de iOS admite un solo toque: abre la app con lo guardado
  w.url = urlApp();
  const marca = w.addText("FLEXIALL");
  marca.font = Font.heavySystemFont(10);
  marca.textColor = VIOLETA;
  w.addSpacer(2);
  const t = w.addText(MEALS[comidaActual]);
  t.font = Font.boldRoundedSystemFont(20);
  t.textColor = TINTA;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.8;
  const d = w.addText(`${DIAS[ahora.getDay()]} ${ahora.getDate()}`);
  d.font = Font.systemFont(13);
  d.textColor = GRIS;
  w.addSpacer();
  const e = w.addText(actual.t ? TIPOS[actual.t].split(" ")[0] + (actual.p ? "  " + actual.p : "") : "🥦 🍫");
  e.font = Font.systemFont(26);
  e.lineLimit = 1;
  e.minimumScaleFactor = 0.6;
  w.addSpacer(6);
  const b = w.addStack();
  b.borderColor = VIOLETA;
  b.borderWidth = 1.5;
  b.cornerRadius = 11;
  b.backgroundColor = BLANCO;
  b.setPadding(4, 10, 4, 10);
  const bt = b.addText("Abrir app ›");
  bt.font = Font.semiboldRoundedSystemFont(12);
  bt.textColor = VIOLETA;
}

// Se actualiza seguido para mostrar lo marcado y cambiar de comida sola
const proximo = new Date(ahora.getTime() + 5 * 60 * 1000);
const corte = new Date(ahora);
corte.setHours(h < 11 ? 11 : h < 16 ? 16 : h < 20 ? 20 : 24, 0, 5, 0);
w.refreshAfterDate = proximo < corte ? proximo : corte;

if (config.runsInWidget) {
  Script.setWidget(w);
} else if (grande) {
  await w.presentLarge();
} else {
  await w.presentMedium();
}
Script.complete();
