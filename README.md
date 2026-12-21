# Glove80 typing practice

A Monkeytype-style typing drill for the [MoErgo Glove80](https://www.moergo.com/). Load a Glove80 layout JSON, and the page draws the real key geometry and highlights the next key.

The bundled layout is `Glorious Engrammer v52 - Custom.json`. If the browser has no saved layout, the page loads that file. You can also load your own Glove80 layout JSON. The layout stays in `localStorage` under `getp.layout`.

## Run it

Vanilla ES modules, no build step. Opening `index.html` as a `file://` URL cannot load the modules. Node is not required.

On Windows, from the project directory:

```bat
start.bat
```

That starts `python -m http.server 4173` if the port is free, then opens [http://127.0.0.1:4173/](http://127.0.0.1:4173/). The server console window is titled GETP; the page itself is **Glove80 typing practice**.

On other systems, serve the same directory and open the same address. On Linux, `python` may be missing:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

After editing JS or CSS, hard-reload. Module URLs are cached per URL; a normal refresh often shows the old page.

## Load a layout

The page loads the bundled layout when no layout is saved. To use another file, drop a Glove80 layout JSON on the page, or use **Load layout**. The file must have `keyboard: "glove80"` and 80 keys on every layer. Layers are parallel to `layer_names`.

A key is `{ value, params, decoration }`. Parsed behaviors include `&kp`, `&none`, `&trans`, `&magic`, and custom expressions. Hold-tap’s first binding is the hold and the second is the tap.

Custom single-character decoration labels with no HID keycode (for example World `Ý`) are the typed character. Multi-character labels (`Calc`, emoji pairs) are not practice characters.

If a stored layout cannot be parsed, it is removed from `localStorage`. A layout still works for the current session if storage is full.

## Practice

Word counts are 10, 25, 50, and 100. The default count is 25. **Capitals**, **Punctuation**, and **Numbers** start off. Those choices are stored under `getp.settings`.

The passage is built from common English words that the loaded layout can type. Capitals, punctuation, and numbers appear only when those toggles are on and the layout can produce the needed characters. Punctuation follows a realistic mix of English marks. Slashes are omitted. Hyphens appear as compounds.

Type the passage. A miss does not stop the test: the expected character stays, it is marked in red, and input advances. Backspace undoes one miss or one correct character. A finished test ignores backspace.

- **Tab** starts a new test.
- **Backspace** edits.
- **Enter** starts a new test after a finished one.

WPM is typed characters divided by 5. Accuracy is correct characters divided by correct plus incorrect.

The next key is marked on the board. A hint under the passage names the character and how to reach it, for example “hold World or Number”. If the base layer has the character but another layer is showing, the hint says “release for the base layer”.

## Layers

The shown layer does not follow the next character. It changes only while you hold a layer key.

- Clicking or holding an on-screen key does not change the displayed layer. Layer changes come from the keyboard.
- A keyboard key holds its layer only when the next character is on that layer and is not already available, unshifted, on the layer currently shown. Tapping a letter or space still types it.
- Tab and Backspace are not used as layer holds.
- Holds stack. The last one wins. Releasing returns to the still-held layer, or to the base layer.

Only the next key to type is highlighted. A key that was typed correctly is not highlighted. If the next character is on the base layer, that base-layer key is highlighted and a layer key is not. A layer key is highlighted only when the character is missing from the base layer. If the character is only on other layers, the entry keys are highlighted, not the key inside the closed layer.

Shift is an outline on the shift key, with the opposite hand preferred. Symbol keycodes such as `EXCL` already include Shift in the firmware, so one tap produces the symbol.

Momentary layer holds are `thumb`, `space`, `thumb_ht`, `stumb`, `sl_nomod`, and `mo`, and only when the target layer is a different layer. Home-row mods that hold the base layer are not layer changes. Base-layer momentary holds keep their base legends on other layers, so World, Tab, and R stay readable. `&trans` falls through to the base legend when another layer is displayed.

## Project layout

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
| `start.bat` | Serve the app |
| `Glorious Engrammer v52 - Custom.json` | Bundled default layout |
| `DEVELOPMENT.md` | Implementation notes for continuing the project |
| `AGENTS.md` | Stack, structure, conventions, and key commands |

Key positions come from ZMK `glove80-layouts.dtsi`. Finger colors mark pinky, ring, middle, index, and thumb. There are no homing bumps and no brighter home row.
