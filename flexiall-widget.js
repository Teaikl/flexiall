// FlexiAll – widget para Scriptable (iPhone)
// Detecta el día y la comida según la hora, igual que la app.
// Mediano y grande: 🥦 / 🍫 / 🥦🍫, pistas S I H P y "Abrir app".
// Chico: un toque abre la app en la comida actual.
// By Marcapde

const APP = "https://teaikl.github.io/flexiall/";

const MEALS = { des: "Desayuno", alm: "Almuerzo", mer: "Merienda", cena: "Cena" };
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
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

const ahora = new Date();
const h = ahora.getHours();
const comida = h < 11 ? "des" : h < 16 ? "alm" : h < 20 ? "mer" : "cena";
const pad = n => String(n).padStart(2, "0");
const fecha = `${ahora.getFullYear()}-${pad(ahora.getMonth() + 1)}-${pad(ahora.getDate())}`;
const link = extra => `${APP}?m=${comida}&d=${fecha}${extra || ""}`;

const familia = config.widgetFamily || "medium";
const grande = familia === "large" || familia === "extraLarge";

const w = new ListWidget();
const fondo = new LinearGradient();
fondo.colors = [CREMA1, CREMA2];
fondo.locations = [0, 1];
w.backgroundGradient = fondo;
w.setPadding(12, 14, 12, 14);
w.url = link(); // tocar fuera de un botón abre la app en la comida actual

if (familia === "small") {
  chico();
} else {
  encabezado();
  w.addSpacer(grande ? 14 : 8);

  // Tipos de comida
  const fila = w.addStack();
  const alto = grande ? 84 : 48;
  tipo(fila, "🥦", "Nutritiva", VERDE, VERDE_SUAVE, "&t=v", alto);
  fila.addSpacer(8);
  tipo(fila, "🍫", "Disfrute", CHOCO, CHOCO_SUAVE, "&t=c", alto);
  fila.addSpacer(8);
  tipo(fila, "🥦🍫", "+ dulce", VIOLETA, VIOLETA_SUAVE, "&t=vc", alto);

  w.addSpacer(grande ? 12 : 7);
  if (grande) {
    const sub = w.addText("Pistas");
    sub.font = Font.semiboldSystemFont(13);
    sub.textColor = GRIS;
    w.addSpacer(6);
  }

  // Pistas
  const p = w.addStack();
  const PISTAS = [["S", "Salteada"], ["I", "Incompleta"], ["H", "Hambre"], ["P", "Picoteo"]];
  PISTAS.forEach(([l, n], i) => {
    pista(p, l, n, grande ? 52 : 32);
    if (i < PISTAS.length - 1) p.addSpacer(6);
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
  const t = izq.addText(`${MEALS[comida]} · ${DIAS[ahora.getDay()]} ${ahora.getDate()}`);
  t.font = Font.boldRoundedSystemFont(grande ? 20 : 16);
  t.textColor = TINTA;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.75;

  head.addSpacer();
  const ab = head.addStack();
  ab.url = link();
  ab.borderColor = VIOLETA;
  ab.borderWidth = 1.5;
  ab.cornerRadius = 12;
  ab.backgroundColor = BLANCO;
  ab.setPadding(5, 11, 5, 11);
  const abt = ab.addText("Abrir app ›");
  abt.font = Font.semiboldRoundedSystemFont(12);
  abt.textColor = VIOLETA;
}

function tipo(parent, emoji, texto, color, suave, extra, alto) {
  const s = parent.addStack();
  s.layoutVertically();
  s.centerAlignContent();
  s.size = new Size(94, alto);
  s.backgroundColor = suave;
  s.borderColor = color;
  s.borderWidth = 1;
  s.cornerRadius = 14;
  s.url = link(extra);

  const r1 = s.addStack();
  r1.addSpacer();
  const e = r1.addText(emoji);
  e.font = Font.systemFont(alto > 60 ? 28 : 18);
  r1.addSpacer();

  const r2 = s.addStack();
  r2.addSpacer();
  const t = r2.addText(texto);
  t.font = Font.semiboldRoundedSystemFont(alto > 60 ? 13 : 11);
  t.textColor = color;
  t.lineLimit = 1;
  r2.addSpacer();
}

function pista(parent, letra, nombre, alto) {
  const s = parent.addStack();
  s.size = new Size(70, alto);
  s.centerAlignContent();
  s.backgroundColor = BLANCO;
  s.borderColor = VIOLETA;
  s.borderWidth = 1;
  s.cornerRadius = alto / 2.4;
  s.url = link(`&p=${letra}`);
  s.setPadding(0, 6, 0, 6);
  if (alto > 40) s.layoutVertically();

  const r = s.addStack();
  r.centerAlignContent();
  r.addSpacer();
  const l = r.addText(letra);
  l.font = Font.heavyRoundedSystemFont(alto > 40 ? 17 : 12);
  l.textColor = VIOLETA;
  if (alto <= 40) {
    r.addSpacer(3);
    const n = r.addText(nombre);
    n.font = Font.mediumSystemFont(10);
    n.textColor = TINTA;
    n.lineLimit = 1;
    n.minimumScaleFactor = 0.7;
  }
  r.addSpacer();

  if (alto > 40) {
    const r2 = s.addStack();
    r2.addSpacer();
    const n = r2.addText(nombre);
    n.font = Font.mediumSystemFont(11);
    n.textColor = TINTA;
    n.lineLimit = 1;
    n.minimumScaleFactor = 0.8;
    r2.addSpacer();
  }
}

function chico() {
  const marca = w.addText("FLEXIALL");
  marca.font = Font.heavySystemFont(10);
  marca.textColor = VIOLETA;
  w.addSpacer(2);
  const t = w.addText(MEALS[comida]);
  t.font = Font.boldRoundedSystemFont(20);
  t.textColor = TINTA;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.8;
  const d = w.addText(`${DIAS[ahora.getDay()]} ${ahora.getDate()}`);
  d.font = Font.systemFont(13);
  d.textColor = GRIS;
  w.addSpacer();
  const e = w.addText("🥦 🍫");
  e.font = Font.systemFont(26);
  w.addSpacer(6);
  const b = w.addStack();
  b.borderColor = VIOLETA;
  b.borderWidth = 1.5;
  b.cornerRadius = 11;
  b.backgroundColor = BLANCO;
  b.setPadding(4, 10, 4, 10);
  const bt = b.addText("Registrar ›");
  bt.font = Font.semiboldRoundedSystemFont(12);
  bt.textColor = VIOLETA;
}

// Que cambie de comida sola: se actualiza al próximo cambio de franja
const proximo = new Date(ahora);
proximo.setHours(h < 11 ? 11 : h < 16 ? 16 : h < 20 ? 20 : 24, 0, 5, 0);
w.refreshAfterDate = proximo;

if (config.runsInWidget) {
  Script.setWidget(w);
} else if (grande) {
  await w.presentLarge();
} else {
  await w.presentMedium();
}
Script.complete();
