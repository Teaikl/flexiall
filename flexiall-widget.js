// FlexiAll – widget para Scriptable (iPhone)
// Detecta el día y la comida según la hora, igual que la app.
// Mediano: botones 🥦 / 🍫 / 🥦🍫 + "Abrir app". Grande: suma las pistas S I H P.
// Chico: un toque abre la app en la comida actual.
// By Marcapde

const APP = "https://teaikl.github.io/flexiall/";

const MEALS = { des: "Desayuno", alm: "Almuerzo", mer: "Merienda", cena: "Cena" };
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const VERDE = new Color("#174f2f");
const VERDE2 = new Color("#1f6b3f");
const CHOCO = new Color("#6b3a22");
const NARANJA = new Color("#ff7a2f");
const BLANCO = Color.white();

const ahora = new Date();
const h = ahora.getHours();
const comida = h < 11 ? "des" : h < 16 ? "alm" : h < 20 ? "mer" : "cena";
const pad = n => String(n).padStart(2, "0");
const fecha = `${ahora.getFullYear()}-${pad(ahora.getMonth() + 1)}-${pad(ahora.getDate())}`;
const link = extra => `${APP}?m=${comida}&d=${fecha}${extra || ""}`;

const familia = config.widgetFamily || "medium";
const w = new ListWidget();
w.backgroundColor = VERDE;
w.setPadding(14, 14, 14, 14);
w.url = link(); // tocar fuera de un botón abre la app en la comida actual

// Encabezado
const head = w.addStack();
head.centerAlignContent();
const t1 = head.addText(familia === "small" ? MEALS[comida] : `${DIAS[ahora.getDay()]} ${ahora.getDate()} · ${MEALS[comida]}`);
t1.font = Font.boldSystemFont(familia === "small" ? 20 : 17);
t1.textColor = BLANCO;
t1.lineLimit = 1;
t1.minimumScaleFactor = 0.7;

if (familia === "small") {
  w.addSpacer(4);
  const d = w.addText(`${DIAS[ahora.getDay()]} ${ahora.getDate()}`);
  d.font = Font.systemFont(13);
  d.textColor = new Color("#ffffff", 0.75);
  w.addSpacer();
  const e = w.addText("🥦  🍫");
  e.font = Font.systemFont(28);
  w.addSpacer(6);
  const b = w.addText("Registrar ›");
  b.font = Font.semiboldSystemFont(14);
  b.textColor = NARANJA;
} else {
  head.addSpacer();
  const ab = head.addStack();
  ab.url = link();
  ab.backgroundColor = new Color("#ffffff", 0.16);
  ab.cornerRadius = 10;
  ab.setPadding(5, 10, 5, 10);
  const abt = ab.addText("Abrir app");
  abt.font = Font.semiboldSystemFont(13);
  abt.textColor = BLANCO;

  w.addSpacer(10);
  const fila = w.addStack();
  boton(fila, "🥦", "Nutritiva", VERDE2, "&t=v");
  fila.addSpacer(8);
  boton(fila, "🍫", "Disfrute", CHOCO, "&t=c");
  fila.addSpacer(8);
  boton(fila, "🥦🍫", "+ dulce", VERDE2, "&t=vc");

  if (familia === "large" || familia === "extraLarge") {
    w.addSpacer(14);
    const sub = w.addText("Pistas");
    sub.font = Font.semiboldSystemFont(14);
    sub.textColor = new Color("#ffffff", 0.8);
    w.addSpacer(6);
    const p = w.addStack();
    const PISTAS = [["S", "Salteada"], ["I", "Incompleta"], ["H", "Hambre"], ["P", "Picoteo"]];
    PISTAS.forEach(([l, n], i) => {
      const s = p.addStack();
      s.layoutVertically();
      s.centerAlignContent();
      s.size = new Size(68, 52);
      s.backgroundColor = new Color("#ffffff", 0.12);
      s.cornerRadius = 12;
      s.url = link(`&p=${l}`);
      const a = s.addText(l);
      a.font = Font.boldSystemFont(18);
      a.textColor = NARANJA;
      a.centerAlignText();
      const b = s.addText(n);
      b.font = Font.systemFont(11);
      b.textColor = BLANCO;
      b.centerAlignText();
      if (i < PISTAS.length - 1) p.addSpacer(6);
    });
    w.addSpacer();
    const f = w.addText("Una comida flexible no borra una semana de comidas ordenadas.");
    f.font = Font.italicSystemFont(12);
    f.textColor = new Color("#ffffff", 0.7);
  }
}

function boton(parent, emoji, texto, color, extra) {
  const s = parent.addStack();
  s.layoutVertically();
  s.centerAlignContent();
  s.size = new Size(92, 72);
  s.backgroundColor = color;
  s.cornerRadius = 16;
  s.url = link(extra);
  const e = s.addText(emoji);
  e.font = Font.systemFont(26);
  e.centerAlignText();
  const t = s.addText(texto);
  t.font = Font.semiboldSystemFont(12);
  t.textColor = BLANCO;
  t.centerAlignText();
}

// Que cambie de comida sola: se actualiza al próximo cambio de franja
const proximo = new Date(ahora);
const corte = h < 11 ? 11 : h < 16 ? 16 : h < 20 ? 20 : 24;
proximo.setHours(corte, 0, 5, 0);
w.refreshAfterDate = proximo;

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  await w.presentMedium();
}
Script.complete();
