# Decisions

## Static page, no build

The app is vanilla ES modules in the browser. A build step and a Node runtime would add tooling this page does not need. A `file://` URL cannot load ES modules, so the page is served over HTTP.

## Python on port 4173

`start.bat` serves with `python -m http.server 4173` and opens `http://127.0.0.1:4173/`. On Linux, `python` may be missing, so the command is `python3 -m http.server 4173 --bind 127.0.0.1`. Node is not required. The server console title is GETP. The page title is Glove80 typing practice.

## Bundled Engrammer layout

`Glorious Engrammer v52 - Custom.json` is the default layout: keyboard `glove80`, base layer Enthium, 30 layers, 80 keys each. When `localStorage` has no `getp.layout`, the app fetches that file. The earlier handoff said to keep the personal keymap out of the repo. The owner asked for the file to be added, so it stays. The “do not commit” sentence still in `README.md` is stale.

## The keyboard changes the layer

The shown layer stays where it is until a keyboard layer hold changes it. It does not jump to the layer that holds the next character. Auto-switching the shown layer to wherever the next character lives was tried and reverted. A mouse click or hold on an on-screen key leaves the displayed layer unchanged. A keyboard key holds its layer only when the next character is on that layer and is not already available, unshifted, on the layer currently shown, so a tap of `r` or space still types. Holds stack. The last one wins. Releasing returns to the still-held layer, or to the base layer. Tab restarts the test and Backspace edits, including when those keys are layer holds on the keymap.

## Highlight the next base-layer key

Only the next character is highlighted. When it lives on the base layer, the base-layer key is highlighted and the layer-hold key stays unhighlighted. On the bundled layout, `e`, `c`, and `b` exist on both Enthium and Number, and Tab holds Number, so Tab used to light for letters that are already on Enthium. A layer key is highlighted only when the character is missing from the base layer. In that case the key on the shown layer is highlighted when that layer contains the character, and the entry keys are highlighted when the character exists only on a closed layer.

## A correct key stays unhighlighted

A correct keypress used to paint the typed key green for about 140 ms. That flash is gone. A correctly typed key keeps its normal face. A miss stays in the passage, marked `.bad`, and input advances.

## No auto-reload

Auto-reload was requested and then canceled. JS and CSS edits show up after a hard reload, because module URLs are cached per URL.

## WPM divides progress by time

WPM is `(index / 5) / minutes` in `js/practice.js`. `index` counts every character the test has moved past, correct or missed. The README sentence “typed characters divided by 5” leaves out the division by minutes. That sentence stays until someone asks to change the README.

## Punctuation weights are a mix

Cook 2013 marks per 1000 words are relative weights, so the mix looks like English while the density stays high enough to practice. Treating those weights as absolute appearance rates was reverted. The passage may end on a bare word. Requiring a finished sentence was reverted. A comma, semicolon, or colon stays off the final position. The weights and the corrected passage rules are in `AGENTS.md`.

## Key drawing follows the Glove80 geometry

Positions come from ZMK `glove80-layouts.dtsi`. `UNIT` is 0.5. Thumb rotations stay as published, so the CSS `rotate()` matches the thumb fan. There are no homing bumps and no brighter home row. Homing bars were considered and left out. Letter keys show one capital. World, magic, and Emoji are words, and the icons stay off those keys unless asked. `placeLabel` shifts punctuation by measuring painted ink, because the em box is not the ink. Digits stay aligned with the other shifted keys, with the shift symbol absolutely positioned at the top. Putting that symbol in normal flow was the old attempt to center the numbers, and it pushed `!` and `@` into the middle of the key. Label drops, finger colors, and the measurement procedure are in `AGENTS.md`.
