# Glove80 typing practice

Agent guide for this repository. Read `DEVELOPMENT.md` before changing layout parsing, highlighting, passage generation, or key drawing. This file is the short map: stack, structure, conventions, and commands. `docs/NOW.md` is the current status. `docs/decisions.md` records why the behavior stands.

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
| `DEVELOPMENT.md` | Parsing, layers, punctuation, and key drawing |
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

The bundled layout is `Glorious Engrammer v52 - Custom.json`: `keyboard` is `glove80`, the base layer is Enthium, and the file has 30 layers of 80 keys. When `getp.layout` is missing, `restoreLayout` fetches that file. `DEVELOPMENT.md` and `README.md` still say the personal keymap is absent and should stay uncommitted. The owner later asked for this file in the repo. Keep the file. Leave those two documents alone unless asked to update them.

Highlight only the next character. When that character is on the base layer, highlight the base-layer key and leave every layer-hold key unhighlighted. On this layout `e`, `c`, and `b` sit on both Enthium and Number, and Tab is the Number hold, so Tab used to light for those letters. The base key is the one that lights. Highlight a layer key only when the character is missing from the base layer. In that case, highlight the key on the shown layer when that layer contains the character, and highlight the entry keys when the character exists only on a closed layer.

A correct keypress leaves the typed key unhighlighted. The passage marks a miss with `.bad` and the test continues.

The displayed layer changes only from the keyboard. A mouse click or hold on an on-screen key leaves the displayed layer unchanged. A keyboard layer key holds its layer only when the next character is on that layer and is not already available, unshifted, on the layer currently shown. Tapping `r` or space still types those characters. Holds stack, and the last one wins. Releasing returns to the still-held layer, or to the base layer. The shown layer does not follow the next character. Tab restarts the test. Backspace edits. Enter restarts a finished test. Tab and Backspace are layer holds on this keymap and are still used for restart and edit.

Hints name the character and how to reach it, for example “hold World or Number”. They say “release for the base layer” when the base layer has the character and another layer is showing. They do not say “hold Enthium”. Shift is an outline (`.want-shift` / `.want-shift-alt`), with the opposite hand preferred.

WPM in `js/practice.js` is `(index / 5) / minutes`, or `0` when no time has elapsed. `index` advances on a correct character and on a miss. Accuracy is correct / (correct + incorrect). See `docs/NOW.md` before editing the README sentence about WPM.

`parseLayout` requires `keyboard: "glove80"` and 80 keys on every layer. Drawing, label placement, and punctuation weights are specified in `DEVELOPMENT.md`.

Git identity is already set. Do not change git config. Commit only when asked. Do not force-push `master`.

Do not add auto-reload. That was requested and then canceled.
