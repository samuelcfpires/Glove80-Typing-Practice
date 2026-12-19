import { KEY_POSITIONS, fingerLabel } from "./geometry.js";
import { isKeycode, lookupKeycode } from "./keycodes.js";

// Every layer in the file is parsed. The board shows whichever layer the
// user is holding. A character can sit on more than one of those layers.

const HOME_ROW = new Set([
  "LeftPinky", "LeftRingy", "LeftMiddy", "LeftIndex",
  "RightIndex", "RightMiddy", "RightRingy", "RightPinky",
]);

// First binding of a ZMK hold-tap is the hold, the second is the tap.
const TAP_ARG = {
  LeftPinky: 0, LeftRingy: 0, LeftMiddy: 0, LeftIndex: 0,
  RightPinky: 0, RightRingy: 0, RightMiddy: 0, RightIndex: 0,
  thumb: 1,
  space: 1,
  thumb_ht: 1,
  sticky_key_modtap: 1,
  stumb: 1,
  kp: 0,
  sk: 0,
};

const HOLD_ARG = {
  LeftPinky: 1, LeftRingy: 1, LeftMiddy: 1, LeftIndex: 1,
  RightPinky: 1, RightRingy: 1, RightMiddy: 1, RightIndex: 1,
  thumb: 0,
  space: 0,
  thumb_ht: 0,
  sticky_key_modtap: 0,
  stumb: 0,
  mo: 0,
  sl_nomod: 0,
  tog: 0,
  to: 0,
};

const MOD_MORPH = {
  parang_left: { text: "(", shiftText: "<", label: "(", shiftLabel: "<", explicitShift: true },
  parang_right: { text: ")", shiftText: ">", label: ")", shiftLabel: ">", explicitShift: true },
  shrev_minus_under: { text: "_", shiftText: "-", label: "_", shiftLabel: "-", explicitShift: true },
};

function splitArgs(source) {
  let body = source.trim();
  if (body.startsWith("(") && body.endsWith(")")) body = body.slice(1, -1).trim();
  const args = [];
  let buf = "";
  let depth = 0;
  let comma = false;
  for (const ch of body) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    else if (ch === "," && depth === 0) comma = true;
  }
  const separator = comma ? "," : null;
  depth = 0;
  for (const ch of body) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    const splitHere = depth === 0 && (separator ? ch === separator : /\s/.test(ch));
    if (splitHere) {
      if (buf.trim()) args.push(buf.trim());
      buf = "";
      continue;
    }
    buf += ch;
  }
  if (buf.trim()) args.push(buf.trim());
  return args;
}

function parseExpr(expr) {
  const match = String(expr).trim().match(/^&([A-Za-z0-9_]+)\s*([\s\S]*)$/);
  if (!match) return { name: String(expr), args: [] };
  return { name: match[1], args: splitArgs(match[2]) };
}

function prettyName(token) {
  return String(token)
    .replace(/^LAYER_/, "")
    .replace(/^LAY_/, "")
    .replace(/_/g, " ");
}

function decorationLabel(raw) {
  const label = raw?.decoration?.label;
  if (!label) return "";
  if (/^(tb-|fa-|mdi-)/.test(label)) return "";
  if (label === "Tap" || label === "Layer") return "";
  return label;
}

function blankKey(index, extra = {}) {
  return {
    index,
    behavior: extra.behavior ?? "none",
    args: extra.args ?? [],
    text: null,
    shiftText: null,
    explicitShift: false,
    action: null,
    hold: null,
    legend: "",
    shiftLegend: "",
    transparent: extra.transparent ?? false,
    blank: extra.blank ?? true,
    primaryShift: false,
    title: extra.title ?? "",
  };
}

// A custom key such as the World "Ý" has no HID keycode. Its label is
// the character a tap produces, when that label is a single character.
function typedCharacter(decoration) {
  if (!decoration) return null;
  const chars = [...decoration];
  return chars.length === 1 ? chars[0] : null;
}

function fromOutput(index, behavior, args, output, hold, decoration) {
  let text = output?.text ?? null;
  if (text == null) text = typedCharacter(decoration);
  const shiftText = output?.shiftText ?? null;
  const action = output?.action ?? null;
  const layerKey = behavior === "stumb" || behavior === "sl_nomod";
  let legend = "";
  let shiftLegend = "";

  if (text != null && text !== " " && text !== "\n" && text !== "\t") {
    legend = output?.label ?? text;
    shiftLegend = output?.shiftLabel ?? (shiftText && shiftText !== text ? shiftText : "");
  } else if (layerKey && hold?.kind === "layer") {
    legend = prettyName(hold.name);
  } else if (decoration) {
    legend = decoration;
  } else if (action) {
    legend = output.label ?? action;
  } else if (text === " ") {
    legend = decoration || "space";
  } else if (hold?.kind === "layer") {
    legend = prettyName(hold.name);
  }

  const primaryShift = action === "shift" && (
    behavior === "sticky_key_modtap" || behavior === "kp" || behavior === "sk"
  );

  const titleParts = [];
  if (text != null) titleParts.push(`tap ${text === " " ? "space" : text}`);
  else if (action) titleParts.push(`tap ${legend || action}`);
  if (hold) titleParts.push(`hold ${prettyName(hold.name)}`);

  return {
    index,
    behavior,
    args,
    text,
    shiftText,
    explicitShift: Boolean(output?.explicitShift),
    action,
    hold,
    legend,
    shiftLegend,
    transparent: false,
    blank: !legend && text == null && !action,
    primaryShift,
    title: titleParts.join(" · "),
  };
}

function holdFrom(behavior, args) {
  if (HOME_ROW.has(behavior)) {
    return { kind: "modifier", name: "home row mod" };
  }
  const index = HOLD_ARG[behavior];
  if (index == null || args[index] == null) return null;
  const token = args[index];
  if (token.startsWith("LAYER") || token.startsWith("LAY_")) {
    return { kind: "layer", name: token };
  }
  if (isKeycode(token)) return { kind: "keycode", name: token };
  return { kind: "other", name: token };
}

function interpret(index, behavior, args, raw) {
  args = args.map((arg) => String(arg));
  const decoration = decorationLabel(raw);
  if (behavior === "none" || behavior === "magic") {
    const key = blankKey(index, {
      behavior,
      blank: behavior === "none",
      title: behavior === "magic" ? "magic" : "",
    });
    if (behavior === "magic") key.legend = "magic";
    return key;
  }
  if (behavior === "trans") {
    return blankKey(index, { behavior, transparent: true, blank: true, title: "transparent" });
  }
  if (MOD_MORPH[behavior]) {
    return fromOutput(index, behavior, args, MOD_MORPH[behavior], null, decoration);
  }

  const tapIndex = TAP_ARG[behavior];
  const tapToken = tapIndex == null ? null : args[tapIndex];
  const output = tapToken && isKeycode(tapToken) ? lookupKeycode(tapToken) : null;
  const hold = holdFrom(behavior, args);

  if (behavior === "mo" || behavior === "to" || behavior === "tog" || behavior === "sl_nomod") {
    return fromOutput(index, behavior, args, null, hold ?? { kind: "layer", name: args[0] ?? behavior }, decoration);
  }

  if (!output && !hold && !decoration) {
    return blankKey(index, { behavior, args, blank: true });
  }
  return fromOutput(index, behavior, args, output, hold, decoration);
}

function parseKey(raw, index) {
  if (!raw || typeof raw !== "object") {
    return blankKey(index);
  }
  const value = raw.value;
  if (value === "&kp") {
    const code = raw.params?.[0]?.value ?? "";
    return interpret(index, "kp", [code], raw);
  }
  if (value === "&none") return interpret(index, "none", [], raw);
  if (value === "&trans") return interpret(index, "trans", [], raw);
  if (value === "&magic") return interpret(index, "magic", [], raw);
  if (typeof value === "string" && value.startsWith("&")) {
    const { name, args } = parseExpr(value);
    const params = (raw.params ?? []).map((param) => param.value).filter(Boolean);
    return interpret(index, name, args.length ? args : params, raw);
  }
  if (value === "Custom") {
    const expr = raw.params?.[0]?.value ?? "";
    const { name, args } = parseExpr(expr);
    return interpret(index, name, args, raw);
  }
  return blankKey(index, { behavior: String(value ?? "unknown") });
}

export function parseLayout(data) {
  if (!data || data.keyboard !== "glove80" || !Array.isArray(data.layers)) {
    throw new Error("This file is not a Glove80 layout.");
  }
  const names = Array.isArray(data.layer_names) ? data.layer_names : [];
  const layers = data.layers.map((keys, layerIndex) => {
    if (!Array.isArray(keys) || keys.length !== 80) {
      throw new Error(`Layer ${layerIndex} does not have 80 keys.`);
    }
    return {
      index: layerIndex,
      name: names[layerIndex] || `Layer ${layerIndex}`,
      keys: keys.map((raw, index) => parseKey(raw, index)),
    };
  });
  return {
    title: data.title || "Glove80",
    layers,
  };
}

function rankOf(key, ch) {
  if (key.text != null && key.text === ch) return 0;
  if (key.shiftText != null && key.shiftText === ch) return key.explicitShift ? 1 : 2;
  return -1;
}

// Behaviors that reach another layer only while the key is held.
const MOMENTARY_LAYER = new Set(["thumb", "space", "thumb_ht", "stumb", "sl_nomod", "mo"]);

function layerIndexByHold(layout, token) {
  const name = prettyName(token);
  const layer = layout.layers.find((item) => item.name === name);
  return layer ? layer.index : -1;
}

// Keys on `layerIndex` that, while held, select some other layer.
export function layerHolds(layout, layerIndex) {
  const layer = layout.layers[layerIndex];
  if (!layer) return [];
  const holds = [];
  for (const key of layer.keys) {
    if (!MOMENTARY_LAYER.has(key.behavior) || key.hold?.kind !== "layer") continue;
    const target = layerIndexByHold(layout, key.hold.name);
    if (target < 0 || target === layerIndex) continue;
    holds.push({ key, layerIndex: target });
  }
  return holds;
}

function findKeys(layout, layerIndex, ch) {
  const layer = layout.layers[layerIndex];
  if (!layer) return [];
  const matches = [];
  for (const key of layer.keys) {
    const rank = rankOf(key, ch);
    if (rank < 0) continue;
    const position = KEY_POSITIONS[key.index];
    matches.push({
      key,
      rank,
      needsShift: key.text !== ch,
      layerIndex,
      position,
      where: fingerLabel(position.hand, position.finger),
    });
  }
  if (!matches.length) return [];
  const best = Math.min(...matches.map((match) => match.rank));
  return matches.filter((match) => match.rank === best);
}

// Every layer that can produce `ch`, including the base layer. `holds` are
// the base-layer keys that select that layer while they are held.
export function placementsFor(layout, ch) {
  const groups = [];
  const baseKeys = findKeys(layout, 0, ch);
  if (baseKeys.length) groups.push({ layerIndex: 0, keys: baseKeys, holds: [] });
  const byLayer = new Map();
  for (const hold of layerHolds(layout, 0)) {
    if (!byLayer.has(hold.layerIndex)) byLayer.set(hold.layerIndex, []);
    byLayer.get(hold.layerIndex).push(hold.key);
  }
  for (const [layerIndex, holds] of byLayer) {
    const keys = findKeys(layout, layerIndex, ch);
    if (keys.length) groups.push({ layerIndex, keys, holds });
  }
  return groups;
}

export function resolveTyping(layout, ch) {
  const groups = placementsFor(layout, ch);
  const group = groups[0];
  if (!group) return null;
  return { ...group.keys[0], holds: group.holds };
}

export function practiceCharset(layout) {
  const set = charsetOf(layout, 0);
  const seen = new Set([0]);
  for (const hold of layerHolds(layout, 0)) {
    if (seen.has(hold.layerIndex)) continue;
    seen.add(hold.layerIndex);
    for (const ch of charsetOf(layout, hold.layerIndex)) set.add(ch);
  }
  return set;
}

export function resolveChar(layout, layerIndex, ch) {
  const layer = layout.layers[layerIndex];
  if (!layer) return null;
  let best = null;
  let bestRank = Infinity;
  for (const key of layer.keys) {
    const rank = rankOf(key, ch);
    if (rank >= 0 && rank < bestRank) {
      best = key;
      bestRank = rank;
    }
  }
  if (!best) return null;
  const position = KEY_POSITIONS[best.index];
  const needsShift = best.text !== ch;
  return {
    key: best,
    position,
    needsShift,
    layerIndex,
    where: fingerLabel(position.hand, position.finger),
  };
}

export function charsetOf(layout, layerIndex) {
  const set = new Set();
  const layer = layout.layers[layerIndex];
  if (!layer) return set;
  for (const key of layer.keys) {
    if (key.text != null) set.add(key.text);
    if (key.shiftText != null) set.add(key.shiftText);
  }
  return set;
}

export function primaryShiftKeys(layout, layerIndex) {
  const layer = layout.layers[layerIndex];
  if (!layer) return [];
  return layer.keys.filter((key) => key.primaryShift);
}
