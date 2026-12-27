# Credits

## Development tools (none ships in the game)

| Library | Version | License | Used for |
|---|---|---|---|
| [Vite](https://vite.dev) | 8.4.6 | MIT | Dev server and static build |
| [Vitest](https://vitest.dev) | 5.1.2 | MIT | Tests |
| [happy-dom](https://github.com/capricorn86/happy-dom) | 21.0.4 | MIT | Tests |
| [TypeScript](https://www.typescriptlang.org) | 7.1.2 | Apache-2.0 | Type checking |

## Fonts (shipped with the game)

All are licensed under the SIL Open Font License 1.1 and packaged by [Fontsource](https://fontsource.org) 6.0.0. The license texts are in `public/licenses/`.

| Font | Used for |
|---|---|
| Atkinson Hyperlegible | Rule sheets, dialogue, buttons and the plain-font option |
| Old Standard TT | Titles, the Substitute's lines, the clock |
| Covered By Your Grace | The chalkboard and "Count us" |
| Reenie Beanie | Theo's handwriting |
| Architects Daughter | Oskar's handwriting |
| Shadows Into Light | Juno's handwriting |

## Art and sound

No third-party assets. All art is SVG and CSS written for this project. All sound is made in the browser from oscillators and noise with the Web Audio API. There are no recordings and no generated images.

## AI tools

- Claude Code (Anthropic): wrote the code, tests, SVG art and synthesized sound from `spec.md`.
- Claude Code also ran a trial playthrough, wrote this repository's documentation, and prepared the pitch deck and demo video.

## Demo video and pitch deck

Made with [Playwright](https://playwright.dev) (Apache-2.0) and [FFmpeg](https://ffmpeg.org). They show only this game's own screens and sound, and use the fonts above.

Playwright, with its Chromium, Firefox and WebKit browsers, and [axe-core](https://github.com/dequelabs/axe-core) (MPL-2.0) were also used to check the finished game. None of these ship with it.
