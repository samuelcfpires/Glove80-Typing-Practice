# Glove80 typing practice

Handoff for continuing this project in another chat. The app is a Monkeytype-style typing drill for the MoErgo Glove80. It loads a Glove80 layout JSON, draws the real key geometry, and highlights the next key. The page title and heading are **Glove80 typing practice**. There is no “GETP” on the page. The window title in `start.bat` is still GETP; that is only the server console.

The bundled layout is `Glorious Engrammer v52 - Custom.json` (`keyboard: "glove80"`, 30 layers, base layer Enthium, 80 keys). It is stored in the browser under `localStorage` key `getp.layout`. When that key is missing, the app fetches the bundled file. The owner asked for this JSON to stay in the repo.

## Run it

Vanilla ES modules, no build step. `file://` cannot load the modules.

```bat
start.bat
```

That starts `python -m http.server 4173` from the project directory if the port is free, then opens `http://127.0.0.1:4173/`. On Linux, `python` may be missing; use `python3 -m http.server 4173 --bind 127.0.0.1`. Node is not required. After editing JS or CSS, hard-reload. Module URLs are cached per URL; a normal refresh often shows the old page.

Git identity is already set. Do not change git config. Commit only when asked. Do not force-push `master`.

## Layout

| Path | Role |
| --- | --- |
| `index.html` | Page shell |
| `css/app.css` | Theme, board, key faces, passage |
| `js/main.js` | Settings, file load, typing, layer holds, highlights |
| `js/layout.js` | Parse the Glove80 JSON and find where a character lives |
| `js/keycodes.js` | US QWERTY output of ZMK keycodes |
| `js/geometry.js` | 80 physical positions, fingers, board scale |
| `js/view.js` | Draw the board, paint labels, highlight, render the passage |
| `js/words.js` | Word list and passage generation |
| `js/practice.js` | Test state, misses, WPM, accuracy |
| `Glorious Engrammer v52 - Custom.json` | Bundled default layout |
| `start.bat` | Serve the app |

`localStorage`: `getp.layout` is the raw JSON. `getp.settings` is `{ count, capitals, punctuation, numbers }`. Word counts are 10, 25, 50, 100. Default count is 25. Capitals, punctuation, and numbers start off.

## Layout JSON

`parseLayout` requires `keyboard: "glove80"` and 80 keys on every layer. Layers are parallel to `layer_names`. A key is `{ value, params, decoration }`.

Parsed behaviors include `&kp`, `&none`, `&trans`, `&magic`, and custom expressions. Hold-tap’s first binding is the hold and the second is the tap. `splitArgs` accepts a parenthesized comma list or whitespace-separated tokens. `&tog` params can be integers; stringify an arg before calling string methods.

Custom single-character decoration labels with no HID keycode (for example World `Ý`) are the typed character. Multi-character labels (`Calc`, emoji pairs) are not practice characters.

Momentary layer holds, from `layerHolds`, are `thumb`, `space`, `thumb_ht`, `stumb`, `sl_nomod`, and `mo`, and only when the target layer is a different layer. Home-row mods that hold the base layer are not layer changes.

`placementsFor(layout, ch)` returns every layer that can produce `ch`, with the base-layer keys that hold that layer open. `&trans` falls through to the base legend when another layer is displayed. Base-layer momentary holds keep their base legends on other layers, so World, Tab, and R stay readable.

Symbol keycodes such as `EXCL` already include Shift in the firmware, so one tap produces the symbol. Prefer the shift key on the opposite hand.

## Layer behavior

The shown layer does **not** follow the next character. It changes only while the user holds a layer key.

- Clicking or holding an on-screen key does not change the displayed layer. Layer changes come from the keyboard.
- A keyboard key holds its layer only when the next character is on that layer and is not already available, unshifted, on the layer currently shown. Tapping `r` or space still types them.
- Tab restarts the test. Backspace edits. Neither is stolen as a layer hold. Enter restarts a finished test.
- Holds stack. The last one wins. Releasing returns to the still-held layer, or to the base layer.
- If the next character is on the base layer, highlight that base-layer key and do not highlight a layer key. Highlight a layer key only when the character is not on the base layer. If it is only on other layers, highlight the entry keys, not the key inside the closed layer.
- Shift is an outline (`.want-shift` / `.want-shift-alt`), opposite hand preferred.
- Hints say “hold World or Number”, never “hold Enthium”. If the base layer has the character but another layer is showing, say “release for the base layer”.

## Practice

A miss does not stop the test. The expected character stays, it is marked `.bad`, and input advances. Backspace undoes one miss or one correct character. A finished test ignores backspace. WPM is `(index / 5) / minutes`, or `0` when no time has elapsed. Accuracy is correct / (correct + incorrect).

Only the next key to type is highlighted. A key that was typed correctly is not highlighted.

The passage uses normal spaces and `white-space: pre-wrap`. The caret is `.char.current::before`. Untyped letters, including the current one, use the faint color. Typed letters use the text color. Misses are red. The passage is a fixed block of about four lines.

### Punctuation mode

Cook 2013 marks per 1000 words are **relative weights**, not absolute rates. The mix of marks should match English. The overall density stays high enough to practice.

Weights: period 65.3, comma 61.6, quotes 26.7 (a pair counts as half), apostrophe 24.3, hyphen 15.3, question 5.6, colon 3.4, exclamation 3.3, semicolon 3.2, parentheses about 4.2. The sentence-end rate used for practice is 0.14. Other marks are scaled from that so the mix stays realistic. Slashes are omitted. Hyphens appear as compounds.

Rules that were corrected after the first attempt:

- Do not end a passage with a comma, semicolon, or colon. Ending on a bare word is fine. The passage does not have to finish as a complete sentence.
- A single word followed by `.`, `!`, or `?` is rare: only when a sentence roll hits and `Math.random() < 0.03`. A hyphenated compound is one token.
- Do not put `.`, `!`, or `?` inside quotation marks. A period may follow the closing quote (`word".`). Commas, semicolons, and colons may stay inside (`word,"`).
- Do not stack a sentence mark and a clause mark. Do not replace a word that must be capitalized with a number.
- Apostrophes inside the word list are contractions, not quotation marks.

## Keyboard drawing

Positions come from ZMK `glove80-layouts.dtsi`, in centi-key-units (100 = one key). `UNIT` is 0.5, so a key is about 50px before the board is scaled to fit. Do not negate thumb rotations. The CSS `rotate()` matches the non-overlapping thumb fan.

Fingers: C1 and C2 index, C3 middle, C4 ring, C5 and C6 pinky, thumbs on the fan. Colors: pinky `#d08996`, ring `#e0a15a`, middle `#8fba72`, index `#79aed4`, thumb `#c49ad4`. The stripe is on the outer edge: `inset 3px` on the left hand, `inset -3px` on the right (`data-hand="R"`), including thumbs. The colors themselves are not mirrored. There are no homing bumps and no brighter home row.

### Labels

Font is Segoe UI. Letter keys show one capital. The matching shift letter is not drawn above it. `Home` and `End` are capitalized. World, magic, and Emoji are words. Do not put icons on those keys.

Digits and punctuation share one lowered ink center. Shift symbols (`!` over `1`, `"` over `'`, and the rest) share a higher center and stay above the main label. They are not in the flow. An earlier in-flow treatment of number symbols pushed `!` and `@` into the middle of the key, under the digit. Do not bring that back.

Glyphs such as `"`, `'`, and `` ` `` sit high in the em box. `.` and `,` sit low. `placeLabel` in `js/view.js` measures the painted ink on a canvas and shifts each mark so the ink, not the em box, shares a center. `Range.getBoundingClientRect` reports the line box, not the ink, so it cannot be used for this. A loose brightness threshold also picks up the finger-color stripe. White or near-white pixels were the reliable check.

Drops are in the key’s own pixels, before the board scale:

- `SHIFT_DROP = 5` lowers every shift symbol. Their font size is 12px (was 10px).
- `MAIN_DROP = 2` lowers letters and word labels such as Shift and Space.
- `PUNCT_DROP = 8` lowers digits and punctuation (`6 + MAIN_DROP`), so they stay aligned with each other and a little below the letters.

## Decisions that were reverted

- Do not auto-switch the shown layer to wherever the next character lives.
- Do not change the displayed layer from a mouse click or mouse hold on an on-screen key.
- Do not highlight a layer key when the next character is already on the base layer.
- Do not treat punctuation weights as absolute appearance rates.
- Do not require the passage to end on a finished sentence.
- Do not center digits by putting their shift symbol in normal flow. That was the old “don’t center the numbers” fix. Numbers are now aligned with the other shifted keys, with the symbol absolutely positioned at the top.
- Do not draw homing bars. Do not leave World, magic, or Emoji blank, and do not put the icons back unless asked.

## Checking a visual change

Serve the app, hard-reload, and exercise the changed keys. Screenshot descriptions of this board have been wrong. Measure ink. On a key of about 36 device pixels, punctuation and digit mains sit near 60% of the key height, letters near the center, and shift symbols near 30%, above the main label.

The board’s CSS transform scales the keys. A `translate()` on a label is in the key’s local pixels and is correct. Measuring `getBoundingClientRect` on a probe inside the scaled board mixes coordinate spaces.
