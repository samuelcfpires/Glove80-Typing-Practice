// Physical key positions from ZMK's Glove80 layout
// (app/boards/moergo/glove80/glove80-layouts.dtsi).
// Values are centi-key-units: 100 = one keycap. Rotation is degrees,
// clockwise, around (rx, ry) in the same space. Index order matches
// the layout JSON and the keymap editor.

const RAW = [
  [0, 50], [100, 50], [200, 0], [300, 0], [400, 0],
  [1300, 0], [1400, 0], [1500, 0], [1600, 50], [1700, 50],
  [0, 150], [100, 150], [200, 100], [300, 100], [400, 100], [500, 100],
  [1200, 100], [1300, 100], [1400, 100], [1500, 100], [1600, 150], [1700, 150],
  [0, 250], [100, 250], [200, 200], [300, 200], [400, 200], [500, 200],
  [1200, 200], [1300, 200], [1400, 200], [1500, 200], [1600, 250], [1700, 250],
  [0, 350], [100, 350], [200, 300], [300, 300], [400, 300], [500, 300],
  [1200, 300], [1300, 300], [1400, 300], [1500, 300], [1600, 350], [1700, 350],
  [0, 450], [100, 450], [200, 400], [300, 400], [400, 400], [500, 400],
  [400, 450, 30, 450, 925], [400, 450, 45, 450, 925], [400, 450, 60, 450, 925],
  [1300, 450, -60, 1350, 925], [1300, 450, -45, 1350, 925], [1300, 450, -30, 1350, 925],
  [1200, 400], [1300, 400], [1400, 400], [1500, 400], [1600, 450], [1700, 450],
  [0, 550], [100, 550], [200, 500], [300, 500], [400, 500],
  [400, 550, 20, 450, 925], [400, 550, 40, 450, 925], [400, 550, 60, 450, 925],
  [1300, 550, -60, 1350, 925], [1300, 550, -40, 1350, 925], [1300, 550, -20, 1350, 925],
  [1300, 500], [1400, 500], [1500, 500], [1600, 550], [1700, 550],
];

const FINGER = {
  C6: "pinky",
  C5: "pinky",
  C4: "ring",
  C3: "middle",
  C2: "index",
  C1: "index",
};

function thumbName(y, rot) {
  const magnitude = Math.abs(rot);
  const lower = y >= 500;
  if (!lower) {
    if (magnitude <= 30) return "T1";
    if (magnitude <= 45) return "T2";
    return "T3";
  }
  if (magnitude <= 20) return "T4";
  if (magnitude <= 40) return "T5";
  return "T6";
}

function describe(x, y, rot) {
  if (rot) {
    const hand = x < 1000 ? "L" : "R";
    return { hand, col: thumbName(y, rot), row: "T", finger: "thumb" };
  }
  const hand = x < 1000 ? "L" : "R";
  const slot = hand === "L" ? x / 100 : (x - 1200) / 100;
  const cols = hand === "L"
    ? ["C6", "C5", "C4", "C3", "C2", "C1"]
    : ["C1", "C2", "C3", "C4", "C5", "C6"];
  const col = cols[slot];
  let rowNum = 6;
  if (y <= 50) rowNum = 1;
  else if (y <= 150) rowNum = 2;
  else if (y <= 250) rowNum = 3;
  else if (y <= 350) rowNum = 4;
  else if (y <= 450) rowNum = 5;
  return { hand, col, row: `R${rowNum}`, finger: FINGER[col] };
}

export const KEY_POSITIONS = RAW.map((entry, index) => {
  const [x, y, rot = 0, rx = 0, ry = 0] = entry;
  return { index, x, y, rot, rx, ry, ...describe(x, y, rot) };
});

if (KEY_POSITIONS.length !== 80) {
  throw new Error(`Expected 80 Glove80 keys, found ${KEY_POSITIONS.length}`);
}

// 100 layout units = one keycap. 0.5 keeps keycaps near 50px.
export const UNIT = 0.5;
export const BOARD_PAD = 18;
export const BOARD_WIDTH = 1800;
export const BOARD_HEIGHT = 920;

export function fingerLabel(hand, finger) {
  const side = hand === "L" ? "left" : "right";
  return `${side} ${finger}`;
}
