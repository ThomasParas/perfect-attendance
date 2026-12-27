# Perfect Attendance

A browser horror game about reading carefully. Ages 13+, about 10 minutes (our estimate).

**[Play it in your browser](https://thomasparas.github.io/perfect-attendance/)**

![The desk in Room 1: a carved warning, a sheet of three rules, and a class list with two blank lines. The Substitute is calling on Wren, who has three choices.](docs/screenshot.png)

You're trapped in a cursed classroom where everything written is binding, everything spoken might be a lie, and careful reading is the only way out.

> **Content note:** This game contains unsettling images, an eerie teacher figure and themes of disappearance. There is no violence and there are no jump scares.

> **Spoilers:** The code and design files give away the answers, above all `spec.md`, `PLAYTEST.md`, `src/` and `tests/`. Play first.

## How it plays

Read the rules on your desk. Look around the room. Notice what changed. Then act on what the rule actually says. There are four rooms.

- **Reading is the survival skill.** The puzzles turn on words like *if*, *unless* and *until*, on checking what people say against what is written, and on finding the line that proves it.
- **The page is the safest place in the game.** There are no timers, and nothing moves while you read.
- **Mistakes send you back to the text.** The game shows you the rule you broke. When you try again, the first three rooms change a rule, so you have to read it again.

| Key | Does |
|---|---|
| W A S D or arrow keys | Look up, left, down, right |
| Tab, then Enter | Choose |
| Mouse | Everything |

## Run it

You need [Node.js](https://nodejs.org) 24.

```bash
npm ci
npm run dev
```

Open the address it prints. It looks best in a current desktop browser with a window of at least 1280×720. It also plays on phones and tablets.

| Command | Does |
|---|---|
| `npm test` | Runs the tests |
| `npm run build` | Type-checks and builds the static site into `dist/` |
| `npm run preview` | Serves the built site |

`dist/` is a plain static site and runs from any folder on any host.

## Accessibility and privacy

- Keyboard-only play, visible focus, and real text throughout
- Text at 100%, 125% or 150%, and a plain font in place of handwriting
- Captions on by default; no clue depends on sound
- Reduced motion, which follows your system setting
- Pause at any time
- No accounts, analytics, network calls or live AI. Only your display and sound settings are saved, in your own browser.

## How it's built

TypeScript, Vite, plain DOM with SVG and CSS, and the Web Audio API. The 3D classroom is flat drawings stood at different depths with CSS transforms. No framework and no runtime libraries; the only packages that ship are fonts.

```
src/content/   rooms, rules and dialogue, as data
src/engine/    game state and rule checking, as pure functions
src/views/     what you see in each direction
src/art/       SVG drawings
src/audio/     synthesized sound
src/ui/        captions, settings, screens
tests/
```

Where a rule decides, no choice is marked right or wrong in the code. Each rule carries a test for what breaks it, and the engine works out which choices are safe. The tests check that every room has exactly one safe choice at each decision, in every version of the room.

## Status

This is a prototype. Learning gains have not been tested. It practices careful comprehension; it does not teach decoding or replace reading intervention.

## Credits

See [CREDITS.md](CREDITS.md) for every library, font and AI tool used.
