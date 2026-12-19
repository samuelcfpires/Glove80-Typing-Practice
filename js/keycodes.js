// US QWERTY output of ZMK keycodes. `&kp` sends a HID key; the host
// applies Shift. Symbol keycodes such as EXCL already include Shift
// in the firmware, so they produce the symbol on a single tap.

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function letter(code) {
  const lower = code.toLowerCase();
  return {
    text: lower,
    shiftText: code,
    label: lower,
    shiftLabel: code,
  };
}

function pair(text, shiftText) {
  return {
    text,
    shiftText,
    label: text,
    shiftLabel: shiftText,
  };
}

function symbol(text) {
  return { text, label: text };
}

function action(name, label) {
  return { action: name, label };
}

const NAMED = {
  N1: pair("1", "!"),
  N2: pair("2", "@"),
  N3: pair("3", "#"),
  N4: pair("4", "$"),
  N5: pair("5", "%"),
  N6: pair("6", "^"),
  N7: pair("7", "&"),
  N8: pair("8", "*"),
  N9: pair("9", "("),
  N0: pair("0", ")"),
  GRAVE: pair("`", "~"),
  MINUS: pair("-", "_"),
  EQUAL: pair("=", "+"),
  LBKT: pair("[", "{"),
  RBKT: pair("]", "}"),
  BSLH: pair("\\", "|"),
  SEMI: pair(";", ":"),
  SQT: pair("'", "\""),
  COMMA: pair(",", "<"),
  DOT: pair(".", ">"),
  FSLH: pair("/", "?"),
  SPACE: { text: " ", action: "space", label: "space" },
  TAB: { text: "\t", action: "tab", label: "tab" },
  ENTER: { text: "\n", action: "enter", label: "enter" },
  RET: { text: "\n", action: "enter", label: "enter" },
  ESC: action("escape", "esc"),
  ESCAPE: action("escape", "esc"),
  BACKSPACE: action("backspace", "bksp"),
  BSPC: action("backspace", "bksp"),
  DELETE: action("delete", "del"),
  DEL: action("delete", "del"),
  INSERT: action("insert", "ins"),
  INS: action("insert", "ins"),
  HOME: action("home", "Home"),
  END: action("end", "End"),
  PG_UP: action("pageup", "pgup"),
  PG_DN: action("pagedown", "pgdn"),
  PAGE_UP: action("pageup", "pgup"),
  PAGE_DOWN: action("pagedown", "pgdn"),
  UP: action("up", "up"),
  DOWN: action("down", "down"),
  LEFT: action("left", "left"),
  RIGHT: action("right", "right"),
  LSFT: action("shift", "shift"),
  RSFT: action("shift", "shift"),
  LSHIFT: action("shift", "shift"),
  RSHIFT: action("shift", "shift"),
  LCTL: action("ctrl", "ctrl"),
  RCTL: action("ctrl", "ctrl"),
  LCTRL: action("ctrl", "ctrl"),
  RCTRL: action("ctrl", "ctrl"),
  LALT: action("alt", "alt"),
  RALT: action("alt", "alt"),
  LGUI: action("gui", "gui"),
  RGUI: action("gui", "gui"),
  LCMD: action("gui", "gui"),
  RCMD: action("gui", "gui"),
  CAPS: action("caps", "caps"),
  CAPSLOCK: action("caps", "caps"),
  EXCL: symbol("!"),
  AT: symbol("@"),
  HASH: symbol("#"),
  DOLLAR: symbol("$"),
  PRCNT: symbol("%"),
  CARET: symbol("^"),
  AMPS: symbol("&"),
  STAR: symbol("*"),
  LPAR: symbol("("),
  RPAR: symbol(")"),
  UNDER: symbol("_"),
  PLUS: symbol("+"),
  LBRC: symbol("{"),
  RBRC: symbol("}"),
  LT: symbol("<"),
  GT: symbol(">"),
  COLON: symbol(":"),
  DQT: symbol("\""),
  QMARK: symbol("?"),
  QUESTION: symbol("?"),
  PIPE: symbol("|"),
  TILDE: symbol("~"),
  TILDE2: symbol("~"),
};

for (const code of LETTERS) NAMED[code] = letter(code);
for (let n = 1; n <= 24; n += 1) {
  NAMED[`F${n}`] = action("function", `f${n}`);
}

export function lookupKeycode(code) {
  if (!code) return null;
  return NAMED[code] ?? null;
}

export function isKeycode(token) {
  return /^[A-Z][A-Z0-9_]*$/.test(token);
}
