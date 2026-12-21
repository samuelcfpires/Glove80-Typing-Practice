# Now

## Status

The app is a Monkeytype-style typing drill for the MoErgo Glove80. It loads a layout JSON, draws the real key geometry, and highlights the next key.

`master` includes this merged work:

- README for running and using the app (PR 1).
- Bundled Glorious Engrammer v52 layout, fetched when `localStorage` has no layout (PR 2).
- Base-layer highlighting, with layer changes kept on the keyboard (PR 3).
- No highlight on a key that was typed correctly (PR 5).

No product work is open. The page does not auto-reload.

Implementation notes for parsing, layers, punctuation, and key drawing live in `AGENTS.md`. Decisions and the approaches that were reverted live in `docs/decisions.md`.

`README.md` still says the personal keymap is not in the repo. `Glorious Engrammer v52 - Custom.json` is in the tree on purpose.

## Next steps

None. Leave the README WPM sentence as it is.

## Open questions

`README.md` says WPM is typed characters divided by 5. That sentence omits the time divisor. `js/practice.js` uses `(index / 5) / minutes`. Whether to align that wording with the code is undecided. Do not start the edit.
