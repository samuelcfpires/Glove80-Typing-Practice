# Glove80 typing practice

Agent guide for this repository. This file holds the stack, structure, conventions, and commands, including the implementation notes needed to change layout parsing, highlighting, passage generation, or key drawing. `docs/NOW.md` is the current status. `docs/decisions.md` records why the behavior stands.

## Stack

The app is a static page of vanilla ES modules. There is no build step, no bundler, and no test runner. Node is not required to serve or run it. `package.json` names the package `getp`, marks it private, and sets `"type": "module"`. It has no dependencies and no scripts.

`index.html` loads `js/main.js` as a module. A `file://` URL cannot load those modules, so serve the project directory over HTTP.

The page title and heading are **Glove80 typing practice**. The server console opened by `start.bat` is titled GETP. That title belongs to the console only.

## Structure

| Path | Role |
| --- | --- |
| `index.html` | Page shell |
| `css/app.css` | Theme, board, key faces, passage |
| `js/main.js` | Settings, file load, typing, keyboard layer holds, highlights |
| `js/layout.js` | Parse the Glove80 JSON and find where a character lives |
| `js/keycodes.js` | US QWERTY output of ZMK keycodes |
| `js/geometry.js` | 80 physical positions, fingers, board scale |
| `js/view.js` | Draw the board, paint labels, highlight, render the passage |
| `js/words.js` | Word list and passage generation |
| `js/practice.js` | Test state, misses, WPM, accuracy |
| `Glorious Engrammer v52 - Custom.json` | Bundled default layout |
| `start.bat` | Serve the app on Windows |
| `README.md` | How to run and use the app |
| `docs/NOW.md` | Current status, next steps, open questions |
| `docs/decisions.md` | Notable decisions and their rationale |

`localStorage` key `getp.layout` stores the raw layout JSON. `getp.settings` stores `{ count, capitals, punctuation, numbers }`. Word counts are 10, 25, 50, and 100. The default count is 25. Capitals, punctuation, and numbers start off.

## Key commands

On Windows, from the project directory:

```bat
start.bat
```

When port 4173 is free, that starts `python -m http.server 4173` and opens `http://127.0.0.1:4173/`.

On Linux, `python` may be missing. Use `python3` and bind to localhost:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173/`.

After editing JS or CSS, hard-reload. Module URLs are cached per URL, so a normal refresh often shows the old page.

There is no npm script and no automated test command.

## Conventions

The default branch is `master`. Match the behavior already there.

The bundled layout is `Glorious Engrammer v52 - Custom.json`: `keyboard` is `glove80`, the base layer is Enthium, and the file has 30 layers of 80 keys. When `getp.layout` is missing, `restoreLayout` fetches that file. `README.md` still says the personal keymap is absent and should stay uncommitted. The owner later asked for this file in the repo. Keep the file. Leave the README keymap sentence alone unless asked to update it.

Git identity is already set. Do not change git config. Commit only when asked. Do not force-push `master`.

Do not add auto-reload. That was requested and then canceled.

## Layout JSON

`parseLayout` requires `keyboard: "glove80"` and 80 keys on every layer. Layers are parallel to `layer_names`. A key is `{ value, params, decoration }`.

Parsed behaviors include `&kp`, `&none`, `&trans`, `&magic`, and custom expressions. Hold-tap’s first binding is the hold and the second is the tap. `splitArgs` accepts a parenthesized comma list or whitespace-separated tokens. `&tog` params can be integers; stringify an arg before calling string methods.

Custom single-character decoration labels with no HID keycode (for example World `Ý`) are the typed character. Multi-character labels (`Calc`, emoji pairs) are not practice characters.

Momentary layer holds, from `layerHolds`, are `thumb`, `space`, `thumb_ht`, `stumb`, `sl_nomod`, and `mo`, and only when the target layer is a different layer. Home-row mods that hold the base layer are not layer changes.

`placementsFor(layout, ch)` returns every layer that can produce `ch`, with the base-layer keys that hold that layer open. `&trans` falls through to the base legend when another layer is displayed. Base-layer momentary holds keep their base legends on other layers, so World, Tab, and R stay readable.

Symbol keycodes such as `EXCL` already include Shift in the firmware, so one tap produces the symbol. Prefer the shift key on the opposite hand.

## Layer behavior

The shown layer does not follow the next character. It changes only while the user holds a layer key.

- A mouse click or hold on an on-screen key leaves the displayed layer unchanged. Layer changes come from the keyboard.
- A keyboard key holds its layer only when the next character is on that layer and is not already available, unshifted, on the layer currently shown. Tapping `r` or space still types them.
- Tab restarts the test. Backspace edits. Neither is stolen as a layer hold. Enter restarts a finished test. On the bundled layout, Tab is the Number hold and Backspace is the Mouse hold.
- Holds stack. The last one wins. Releasing returns to the still-held layer, or to the base layer.
- Highlight only the next character. If that character is on the base layer, highlight the base-layer key and leave every layer-hold key unhighlighted. On this layout `e`, `c`, and `b` sit on both Enthium and Number, and Tab is the Number hold, so Tab used to light for those letters. Highlight a layer key only when the character is missing from the base layer. In that case, highlight the key on the shown layer when that layer contains the character, and highlight the entry keys when the character exists only on a closed layer.
- A correct keypress leaves the typed key unhighlighted.
- Shift is an outline (`.want-shift` / `.want-shift-alt`), opposite hand preferred.
- Hints say “hold World or Number”. They do not say “hold Enthium”. If the base layer has the character but another layer is showing, the hint says “release for the base layer”.

## Practice

A miss does not stop the test. The expected character stays, it is marked `.bad`, and input advances. Backspace undoes one miss or one correct character. A finished test ignores backspace. Accuracy is correct / (correct + incorrect).

WPM in `js/practice.js` is `(index / 5) / minutes`, or `0` when no time has elapsed. `index` advances on a correct character and on a miss. See `docs/NOW.md` before editing the README sentence about WPM.

The passage uses normal spaces and `white-space: pre-wrap`. The caret is `.char.current::before`. Untyped letters, including the current one, use the faint color. Typed letters use the text color. Misses are red. The passage is a fixed block of about four lines.

### Punctuation mode

Cook 2013 marks per 1000 words are relative weights. The mix of marks should match English. The overall density stays high enough to practice.

Weights: period 65.3, comma 61.6, quotes 26.7 (a pair counts as half), apostrophe 24.3, hyphen 15.3, question 5.6, colon 3.4, exclamation 3.3, semicolon 3.2, parentheses about 4.2. The sentence-end rate used for practice is 0.14. Other marks are scaled from that so the mix stays realistic. Slashes are omitted. Hyphens appear as compounds.

Rules that were corrected after the first attempt:

- A passage may end on a bare word. It does not end with a comma, semicolon, or colon. The passage does not have to finish as a complete sentence.
- A single word followed by `.`, `!`, or `?` is rare: only when a sentence roll hits and `Math.random() < 0.03`. A hyphenated compound is one token.
- `.`, `!`, and `?` stay outside quotation marks. A period may follow the closing quote (`word".`). Commas, semicolons, and colons may stay inside (`word,"`).
- A sentence mark and a clause mark are not stacked. A word that must be capitalized is not replaced with a number.
- Apostrophes inside the word list are contractions, not quotation marks.

## Keyboard drawing

Positions come from ZMK `glove80-layouts.dtsi`, in centi-key-units (100 = one key). `UNIT` is 0.5, so a key is about 50px before the board is scaled to fit. Thumb rotations stay as published. The CSS `rotate()` matches the non-overlapping thumb fan.

Fingers: C1 and C2 index, C3 middle, C4 ring, C5 and C6 pinky, thumbs on the fan. Colors: pinky `#d08996`, ring `#e0a15a`, middle `#8fba72`, index `#79aed4`, thumb `#c49ad4`. The stripe is on the outer edge: `inset 3px` on the left hand, `inset -3px` on the right (`data-hand="R"`), including thumbs. The colors themselves are not mirrored. There are no homing bumps and no brighter home row.

### Labels

Font is Segoe UI. Letter keys show one capital. The matching shift letter is not drawn above it. `Home` and `End` are capitalized. World, magic, and Emoji are words. Those keys have no icons.

Digits and punctuation share one lowered ink center. Shift symbols (`!` over `1`, `"` over `'`, and the rest) share a higher center and stay above the main label. They are positioned absolutely, outside the normal flow. An earlier in-flow treatment of number symbols pushed `!` and `@` into the middle of the key, under the digit.

Glyphs such as `"`, `'`, and `` ` `` sit high in the em box. `.` and `,` sit low. `placeLabel` in `js/view.js` measures the painted ink on a canvas and shifts each mark so the ink, not the em box, shares a center. `Range.getBoundingClientRect` reports the line box, not the ink, so it cannot be used for this. A loose brightness threshold also picks up the finger-color stripe. White or near-white pixels were the reliable check.

Drops are in the key’s own pixels, before the board scale:

- `SHIFT_DROP = 5` lowers every shift symbol. Their font size is 12px.
- `MAIN_DROP = 2` lowers letters and word labels such as Shift and Space.
- `PUNCT_DROP = 8` lowers digits and punctuation (`6 + MAIN_DROP`), so they stay aligned with each other and a little below the letters.

## Checking a visual change

Serve the app, hard-reload, and exercise the changed keys. Screenshot descriptions of this board have been wrong. Measure ink. On a key of about 36 device pixels, punctuation and digit mains sit near 60% of the key height, letters near the center, and shift symbols near 30%, above the main label.

The board’s CSS transform scales the keys. A `translate()` on a label is in the key’s local pixels and is correct. Measuring `getBoundingClientRect` on a probe inside the scaled board mixes coordinate spaces.
