import { KEY_POSITIONS } from "./geometry.js";
import { layerHolds, parseLayout, placementsFor, practiceCharset, primaryShiftKeys } from "./layout.js";
import { backspace, createTest, inputChar, statsFor } from "./practice.js";
import { generatePassage } from "./words.js";
import {
  fitBoard,
  mount,
  renderPassage,
  renderStats,
  renderWelcome,
  setError,
  setHighlights,
  setHint,
  showLayout,
} from "./view.js";

const BASE_LAYER = 0;
const STORAGE_LAYOUT = "getp.layout";
const STORAGE_SETTINGS = "getp.settings";
const DEFAULT_LAYOUT = "Glorious Engrammer v52 - Custom.json";

const els = mount();

const settings = loadSettings();
let layout = null;
let test = null;
let shownLayer = 0;
let displayedLayer = 0;
// Base-layer keys the user is currently holding, in the order they were pressed.
let activeHolds = [];
let hitIndex = null;
let hitTimer = 0;
let timer = 0;

applySettingsToControls();
renderWelcome();
restoreLayout();

els.file.addEventListener("change", () => {
  const file = els.file.files?.[0];
  if (file) readFile(file);
  els.file.value = "";
});

document.querySelector("#load").addEventListener("click", () => els.file.click());

document.querySelector("#counts").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-count]");
  if (!button) return;
  settings.count = Number(button.dataset.count);
  saveSettings();
  applySettingsToControls();
  newTest();
});

for (const id of ["capitals", "punctuation", "numbers"]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    settings[id] = !settings[id];
    saveSettings();
    applySettingsToControls();
    newTest();
  });
}

document.addEventListener("dragover", (event) => {
  if (![...event.dataTransfer.items].some((item) => item.kind === "file")) return;
  event.preventDefault();
  document.body.classList.add("drag");
});

document.addEventListener("dragleave", (event) => {
  if (event.target === document.documentElement || event.relatedTarget == null) {
    document.body.classList.remove("drag");
  }
});

document.addEventListener("drop", (event) => {
  document.body.classList.remove("drag");
  const file = event.dataTransfer.files?.[0];
  if (!file) return;
  event.preventDefault();
  readFile(file);
});

window.addEventListener("keydown", onKeyDown);

function onKeyDown(event) {
  if (event.metaKey || event.ctrlKey) return;
  if (event.target instanceof HTMLInputElement) return;
  if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
    document.activeElement.blur();
  }

  if (event.key === "Tab") {
    event.preventDefault();
    if (layout) newTest();
    return;
  }

  if (!layout || !test) return;

  if (test.finishedAt && event.key === "Enter") {
    event.preventDefault();
    newTest();
    return;
  }

  if (event.key === "Backspace") {
    event.preventDefault();
    backspace(test);
    hitIndex = null;
    paint();
    return;
  }

  const hold = holdMatchingEvent(event);
  if (hold && activatesLayer(hold)) {
    event.preventDefault();
    if (!event.repeat) holdLayerKey(hold.key.index);
    return;
  }

  if (event.key.length !== 1) return;
  event.preventDefault();
  if (event.repeat) return;
  const outcome = inputChar(test, event.key, performance.now());
  if (outcome === "ok") {
    const previous = test.text[test.index - 1];
    const places = placementsFor(layout, previous);
    const here = places.find((place) => place.layerIndex === shownLayer) ?? places[0];
    hitIndex = here?.keys[0]?.key.index ?? null;
    window.clearTimeout(hitTimer);
    hitTimer = window.setTimeout(() => {
      hitIndex = null;
      paint();
    }, 140);
  } else {
    hitIndex = null;
  }
  paint();
  if (test.finishedAt) stopClock();
  else startClock();
}

window.addEventListener("keyup", (event) => {
  const hold = layout ? holdMatchingEvent(event) : null;
  if (hold) releaseLayerKey(hold.key.index);
});

function readFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      useLayout(data, String(reader.result));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not read that layout.");
    }
  };
  reader.readAsText(file);
}

function useLayout(data, raw) {
  layout = parseLayout(data);
  setError("");
  try {
    localStorage.setItem(STORAGE_LAYOUT, raw);
  } catch {
    // The layout still works for this session if storage is full.
  }
  activeHolds = [];
  shownLayer = BASE_LAYER;
  displayedLayer = -1;
  showLayout(layout, BASE_LAYER);
  displayedLayer = BASE_LAYER;
  newTest();
}

async function restoreLayout() {
  const raw = localStorage.getItem(STORAGE_LAYOUT);
  if (raw) {
    try {
      useLayout(JSON.parse(raw), raw);
      return;
    } catch {
      localStorage.removeItem(STORAGE_LAYOUT);
    }
  }
  try {
    const response = await fetch(DEFAULT_LAYOUT);
    if (!response.ok) return;
    const text = await response.text();
    useLayout(JSON.parse(text), text);
  } catch {
    // The welcome screen stays up if the bundled layout cannot be loaded.
  }
}

function newTest() {
  if (!layout) return;
  const charset = practiceCharset(layout);
  const text = generatePassage(settings.count, charset, settings);
  test = createTest(text);
  hitIndex = null;
  activeHolds = [];
  shownLayer = BASE_LAYER;
  stopClock();
  paint();
  fitBoard();
}

function holdLayerKey(index) {
  if (!layout) return;
  const hold = layerHolds(layout, BASE_LAYER).find((item) => item.key.index === index);
  if (!hold) return;
  activeHolds = activeHolds.filter((item) => item.index !== index);
  activeHolds.push({ index, layerIndex: hold.layerIndex });
  shownLayer = hold.layerIndex;
  paint();
}

function releaseLayerKey(index) {
  if (!activeHolds.some((item) => item.index === index)) return;
  activeHolds = activeHolds.filter((item) => item.index !== index);
  shownLayer = activeHolds.length ? activeHolds[activeHolds.length - 1].layerIndex : BASE_LAYER;
  paint();
}

function holdMatchingEvent(event) {
  return layerHolds(layout, BASE_LAYER).find((hold) => eventMatchesKey(event, hold.key)) ?? null;
}

function eventMatchesKey(event, key) {
  if (key.text != null && event.key === key.text) return true;
  const named = {
    escape: "Escape",
    tab: "Tab",
    backspace: "Backspace",
    enter: "Enter",
    space: " ",
    alt: "Alt",
    shift: "Shift",
    ctrl: "Control",
  };
  return key.action != null && named[key.action] === event.key;
}

// Holding a layer key shows that layer. A tap that types the character
// currently on screen is typing, not a layer change.
function activatesLayer(hold) {
  if (!test || test.finishedAt) return false;
  const next = test.text[test.index];
  if (next == null) return false;
  const places = placementsFor(layout, next);
  const typesNextHere = places.some((place) => (
    place.layerIndex === shownLayer && place.keys.some((found) => !found.needsShift && found.key.text === next)
  ));
  if (typesNextHere) return false;
  return places.some((place) => place.layerIndex === hold.layerIndex);
}

function paint() {
  renderPassage(test);
  renderStats(test ? statsFor(test, performance.now()) : null);
  if (!layout || !test) {
    setHighlights({});
    return;
  }
  if (test.finishedAt) {
    activeHolds = [];
    shownLayer = BASE_LAYER;
  }
  if (displayedLayer !== shownLayer) {
    displayedLayer = shownLayer;
    showLayout(layout, shownLayer);
  }
  if (test.finishedAt) {
    setHint("<strong>Done.</strong> Tab or Enter for a new test.");
    setHighlights({ hitIndex });
    return;
  }
  const next = test.text[test.index];
  const places = next == null ? [] : placementsFor(layout, next);
  const onBase = places.some((place) => place.layerIndex === BASE_LAYER);
  const here = places.find((place) => place.layerIndex === shownLayer) ?? null;
  const elsewhere = places.filter((place) => place.layerIndex !== shownLayer);
  const targets = new Set();
  // A character on the base layer is typed there. Layer keys are highlighted
  // only when the character is missing from the base layer.
  if (onBase) {
    for (const place of places) {
      if (place.layerIndex !== BASE_LAYER) continue;
      for (const found of place.keys) targets.add(found.key.index);
    }
  } else {
    if (here) {
      for (const found of here.keys) targets.add(found.key.index);
    }
    for (const place of elsewhere) {
      for (const key of place.holds) targets.add(key.index);
    }
  }
  const shiftPlaces = onBase
    ? places.filter((place) => place.layerIndex === BASE_LAYER)
    : here ? [here] : [];
  const needsShift = shiftPlaces.some((place) => place.keys.some((found) => found.needsShift));
  const shifts = needsShift ? primaryShiftKeys(layout, BASE_LAYER) : [];
  const hand = shiftPlaces[0]?.keys[0]?.position.hand;
  const preferredShifts = preferHand(shifts, hand, true);
  const preferred = new Set(indexesOf(preferredShifts.length ? preferredShifts : shifts));
  setHighlights({
    targetIndexes: [...targets],
    preferredShifts: [...preferred].filter((index) => !targets.has(index)),
    otherShifts: indexesOf(shifts).filter((index) => !preferred.has(index) && !targets.has(index)),
    hitIndex,
  });
  setHint(hintFor(next, here, elsewhere, preferredShifts.length ? preferredShifts : shifts, onBase));
}

function preferHand(keys, hand, opposite) {
  if (!hand) return keys;
  const picked = keys.filter((key) => {
    const same = KEY_POSITIONS[key.index].hand === hand;
    return opposite ? !same : same;
  });
  return picked.length ? picked : [];
}

function indexesOf(keys) {
  return keys.map((key) => key.index);
}

function hintFor(next, here, elsewhere, shifts, onBase) {
  const name = next === " " ? "space" : next;
  if (!here && !elsewhere.length) {
    return `<strong>${escapeHtml(name)}</strong> is not on this layout.`;
  }
  const parts = [];
  const shown = onBase
    ? elsewhere.find((place) => place.layerIndex === 0) ?? (here?.layerIndex === 0 ? here : null)
    : here;
  if (shown) {
    const steps = [];
    if (shown.keys.some((found) => found.needsShift)) {
      const shift = shifts[0];
      steps.push(shift
        ? `${KEY_POSITIONS[shift.index].hand === "L" ? "left" : "right"} shift`
        : "shift");
    }
    steps.push(shown.keys[0].where);
    parts.push(steps.join(", then "));
  }
  if (!onBase) {
    const layerNames = [...new Set(
      elsewhere.filter((place) => place.layerIndex !== 0).map((place) => layout.layers[place.layerIndex].name),
    )];
    if (layerNames.length) parts.push(`hold ${layerNames.join(" or ")}`);
  }
  if (onBase && shownLayer !== BASE_LAYER) parts.push("release for the base layer");
  return `<strong>${escapeHtml(name)}</strong> · ${parts.join(", or ")}`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function startClock() {
  if (timer) return;
  timer = window.setInterval(() => {
    if (test) renderStats(statsFor(test, performance.now()));
  }, 200);
}

function stopClock() {
  window.clearInterval(timer);
  timer = 0;
}

function loadSettings() {
  const defaults = { count: 25, capitals: false, punctuation: false, numbers: false };
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || "{}") };
  } catch {
    return defaults;
  }
}

function saveSettings() {
  localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
}

function applySettingsToControls() {
  for (const button of document.querySelectorAll("#counts button")) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.count) === settings.count));
  }
  for (const id of ["capitals", "punctuation", "numbers"]) {
    document.querySelector(`#${id}`).setAttribute("aria-pressed", String(Boolean(settings[id])));
  }
}
