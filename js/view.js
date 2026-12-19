import { BOARD_HEIGHT, BOARD_PAD, BOARD_WIDTH, KEY_POSITIONS, UNIT } from "./geometry.js";
import { layerHolds } from "./layout.js";

const FINGER_COLOR = {
  pinky: "var(--pinky)",
  ring: "var(--ring)",
  middle: "var(--middle)",
  index: "var(--index)",
  thumb: "var(--thumb)",
};

const els = {};
const keyEls = [];

export function mount() {
  els.layoutTitle = document.querySelector("#layout-title");
  els.layoutLayer = document.querySelector("#layout-layer");
  els.passage = document.querySelector("#passage");
  els.hint = document.querySelector("#hint");
  els.stats = document.querySelector("#stats");
  els.error = document.querySelector("#error");
  els.boardFit = document.querySelector("#board-fit");
  els.board = document.querySelector("#board");
  els.file = document.querySelector("#file");
  buildBoard();
  fitBoard();
  window.addEventListener("resize", fitBoard);
  return els;
}

function buildBoard() {
  const board = els.board;
  const width = BOARD_PAD * 2 + BOARD_WIDTH * UNIT;
  const height = BOARD_PAD * 2 + BOARD_HEIGHT * UNIT;
  board.style.width = `${width}px`;
  board.style.height = `${height}px`;
  board.replaceChildren();
  keyEls.length = 0;

  for (const position of KEY_POSITIONS) {
    const key = document.createElement("div");
    key.className = "key blank";
    key.dataset.index = String(position.index);
    key.dataset.finger = position.finger;
    key.dataset.hand = position.hand;
    key.style.left = `${BOARD_PAD + position.x * UNIT}px`;
    key.style.top = `${BOARD_PAD + position.y * UNIT}px`;
    key.style.width = `${100 * UNIT}px`;
    key.style.height = `${100 * UNIT}px`;
    key.style.setProperty("--finger", FINGER_COLOR[position.finger]);
    if (position.rot) {
      key.style.transformOrigin = `${(position.rx - position.x) * UNIT}px ${(position.ry - position.y) * UNIT}px`;
      key.style.transform = `rotate(${position.rot}deg)`;
    }
    const sup = document.createElement("span");
    sup.className = "sup";
    const main = document.createElement("span");
    main.className = "main";
    key.append(sup, main);
    key.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      key.setPointerCapture(event.pointerId);
      keyPointer?.down(position.index);
    });
    key.addEventListener("pointerup", () => keyPointer?.up(position.index));
    key.addEventListener("pointercancel", () => keyPointer?.up(position.index));
    board.append(key);
    keyEls.push(key);
  }
}

let keyPointer = null;

export function setKeyPointer(handler) {
  keyPointer = handler;
}

export function fitBoard() {
  const available = els.boardFit.clientWidth;
  const needed = els.board.offsetWidth;
  const scale = needed > 0 ? Math.min(1, available / needed) : 1;
  els.board.style.transform = `scale(${scale})`;
  els.boardFit.style.height = `${els.board.offsetHeight * scale}px`;
}

export function showLayout(layout, layerIndex) {
  const layer = layout.layers[layerIndex];
  const base = layout.layers[0];
  els.layoutTitle.textContent = layout.title;
  els.layoutLayer.textContent = layer ? layer.name : "";
  if (!layer) return;
  const keepBase = new Set(
    layerIndex === 0 ? [] : layerHolds(layout, 0).map((hold) => hold.key.index),
  );
  layer.keys.forEach((key, index) => {
    const shown = (key.transparent || keepBase.has(index)) && layerIndex !== 0 ? base.keys[index] : key;
    paintKey(keyEls[index], shown);
  });
  fitBoard();
}

function paintKey(el, key) {
  const sup = el.querySelector(".sup");
  const main = el.querySelector(".main");
  const face = keyFace(key.legend, key.shiftLegend);
  placeLabel(sup, face.sup, SHIFT_DROP);
  placeLabel(main, face.main, isShiftedFace(face.main) ? PUNCT_DROP : MAIN_DROP);
  el.classList.toggle("blank", key.blank && !key.legend);
  el.classList.toggle("compact", face.main.length > 2);
  el.title = key.title || "";
}

const nudgeCache = new Map();
const lineCache = new Map();
const inkCanvas = document.createElement("canvas");
const inkCtx = inkCanvas.getContext("2d", { willReadFrequently: true });

// Drops are in the key's own pixels. Shift symbols move further than the
// main labels. Digits and punctuation keep the extra shared offset.
const SHIFT_DROP = 5;
const MAIN_DROP = 2;
const PUNCT_DROP = 6 + MAIN_DROP;

function isShiftedFace(text) {
  return [...text].length === 1 && (/[^\p{L}\p{N}\s]/u.test(text) || /^\p{N}$/u.test(text));
}

// Quotes sit high in the em box and periods sit low. Shift the painted ink
// onto one center, then lower that center together.
function placeLabel(el, text, drop) {
  el.textContent = text;
  if (!text) {
    el.style.transform = "";
    return;
  }
  if (!isShiftedFace(text)) {
    el.style.transform = `translateY(${drop}px)`;
    return;
  }
  const nudge = punctNudge(text, getComputedStyle(el));
  const x = Math.round(nudge.x * 10) / 10;
  const y = Math.round((nudge.y + drop) * 10) / 10;
  el.style.transform = x || y ? `translate(${x}px, ${y}px)` : "";
}

function punctNudge(text, style) {
  const key = `${style.fontSize}|${style.fontWeight}|${style.fontFamily}|${style.lineHeight}|${text}`;
  const cached = nudgeCache.get(key);
  if (cached) return cached;
  const line = lineBox(style);
  const fontSize = parseFloat(style.fontSize);
  const scale = 8;
  const size = fontSize * scale;
  const width = Math.ceil(size * 4);
  const height = Math.ceil(size * 4);
  if (inkCanvas.width !== width) inkCanvas.width = width;
  if (inkCanvas.height !== height) inkCanvas.height = height;
  inkCtx.clearRect(0, 0, width, height);
  inkCtx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  inkCtx.fillStyle = "#fff";
  inkCtx.textBaseline = "alphabetic";
  const originX = size;
  const baseline = size * 2;
  inkCtx.fillText(text, originX, baseline);
  const pixels = inkCtx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let count = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] > 40) {
        count++;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  const nudge = { x: 0, y: 0 };
  if (count) {
    const advance = inkCtx.measureText(text).width;
    nudge.x = (originX + advance / 2 - (minX + maxX) / 2) / scale;
    nudge.y = line.height / 2 - (line.baseline + ((minY + maxY) / 2 - baseline) / scale);
  }
  nudgeCache.set(key, nudge);
  return nudge;
}

function lineBox(style) {
  const key = `${style.fontWeight}|${style.fontSize}|${style.fontFamily}|${style.lineHeight}`;
  const cached = lineCache.get(key);
  if (cached) return cached;
  const span = document.createElement("span");
  span.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;font-weight:${style.fontWeight};font-size:${style.fontSize};font-family:${style.fontFamily};line-height:${style.lineHeight};`;
  const marker = document.createElement("span");
  marker.style.cssText = "display:inline-block;width:1px;height:0;vertical-align:baseline;";
  span.append(document.createTextNode("H"), marker);
  document.body.append(span);
  const spanBox = span.getBoundingClientRect();
  const markerBox = marker.getBoundingClientRect();
  const metrics = {
    height: spanBox.height,
    baseline: markerBox.top - spanBox.top,
  };
  span.remove();
  lineCache.set(key, metrics);
  return metrics;
}

// Letter keys show the capital on the face. The shift glyph stays only
// when it is a different character, as with 1 and !.
function keyFace(legend, shiftLegend) {
  const main = legend || "";
  const sup = shiftLegend || "";
  if (/^[a-z]$/.test(main)) {
    const upper = main.toUpperCase();
    return { main: upper, sup: sup === upper ? "" : sup };
  }
  return { main, sup };
}

export function setHighlights({ targetIndex, targetIndexes, preferredShifts, otherShifts, missIndex, hitIndex }) {
  keyEls.forEach((el) => {
    el.classList.remove("want", "want-shift", "want-shift-alt", "miss", "hit");
  });
  const targets = targetIndexes ?? (targetIndex != null ? [targetIndex] : []);
  for (const index of targets) keyEls[index]?.classList.add("want");
  for (const index of preferredShifts ?? []) keyEls[index]?.classList.add("want-shift");
  for (const index of otherShifts ?? []) keyEls[index]?.classList.add("want-shift-alt");
  if (missIndex != null) keyEls[missIndex]?.classList.add("miss");
  if (hitIndex != null) keyEls[hitIndex]?.classList.add("hit");
}

export function renderPassage(test) {
  const passage = els.passage;
  passage.replaceChildren();
  if (!test) return;
  const text = test.text;
  for (let i = 0; i < text.length; i += 1) {
    const span = document.createElement("span");
    span.className = "char";
    if (i < test.index) {
      span.classList.add("done");
      if (test.misses.has(i)) span.classList.add("bad");
    } else if (i === test.index) {
      span.classList.add("current");
    }
    span.textContent = text[i];
    passage.append(span);
  }
  const current = passage.querySelector(".current");
  if (!current) return;
  const top = current.offsetTop;
  const bottom = top + current.offsetHeight;
  if (top < passage.scrollTop) passage.scrollTop = Math.max(0, top - 4);
  else if (bottom > passage.scrollTop + passage.clientHeight) {
    passage.scrollTop = bottom - passage.clientHeight + 4;
  }
}

export function renderWelcome() {
  els.passage.replaceChildren();
  const note = document.createElement("p");
  note.className = "welcome";
  note.textContent = "Drop a Glove80 layout JSON here, or use Load layout.";
  els.passage.append(note);
  els.layoutTitle.textContent = "No layout loaded";
  els.layoutLayer.textContent = "Base layer";
  els.hint.textContent = "";
}

export function renderStats(stats) {
  if (!stats) {
    els.stats.replaceChildren();
    return;
  }
  const wpm = stats.started ? String(Math.round(stats.wpm)) : "–";
  const acc = stats.started ? `${Math.round(stats.accuracy * 100)}%` : "–";
  const seconds = stats.started ? `${(stats.elapsed / 1000).toFixed(stats.done ? 1 : 0)}s` : "–";
  els.stats.innerHTML = `<span><b>${wpm}</b> wpm</span><span><b>${acc}</b> acc</span><span><b>${seconds}</b></span>`;
}

export function setHint(text) {
  els.hint.innerHTML = text;
}

export function setError(text) {
  els.error.textContent = text || "";
}
