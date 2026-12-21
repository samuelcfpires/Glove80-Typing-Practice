# Glove80 typing practice

Agent guide for this repository. Read `DEVELOPMENT.md` before changing layout parsing, highlighting, passage generation, or key drawing. This file is the short map: stack, structure, conventions, and commands.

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
| `DEVELOPMENT.md` | Parsing, layers, punctuation, and key drawing |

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

The bundled layout is `Glorious Engrammer v52 - Custom.json`: `keyboard` is `glove80`, the base layer is Enthium, and the file has 30 layers of 80 keys. When `getp.layout` is missing, the app fetches that file. Keep the file in the repo.

Highlight only the next character. When that character is on the base layer, highlight the base-layer key and leave every layer-hold key unhighlighted. A correct keypress leaves the typed key unhighlighted.

The displayed layer changes only from the keyboard. A mouse click or hold on an on-screen key leaves the displayed layer unchanged. Tab restarts the test. Backspace edits. Enter restarts a finished test.

WPM in `js/practice.js` is `(index / 5) / minutes`. `README.md` still says typed characters divided by 5 and omits the time divisor. Leave that sentence unless asked to change it.

`parseLayout` requires `keyboard: "glove80"` and 80 keys on every layer. Parsing, layer rules, punctuation, and key drawing are specified in `DEVELOPMENT.md`.

Git identity is already set. Do not change git config. Commit only when asked. Do not force-push `master`.

Do not add auto-reload. That was requested and then canceled.
