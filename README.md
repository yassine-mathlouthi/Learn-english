# Type Racing

Practice typing and English vocabulary on a pixel-art racetrack. Every correct character moves your car forward. Finish your first race, and the silver ghost will replay your fastest run the next time you play that mode.

![Two cars at the Dusk Pass starting grid, with the first Speed Race sentence ready to type](docs/screenshots/starting-grid.png)

## How to play

Choose a mode and press <kbd>Enter</kbd> to start the countdown.

| Mode | Goal | First race |
| --- | --- | --- |
| **Speed Race** | Type three complete sentences, including punctuation. | Race a 40 WPM ghost. |
| **English Race** | Use the clues to fill in eight missing words. | Race an 18 WPM ghost. |

In English Race, for example, you might see **“We need to ___ a decision by Friday.”** The clue asks for a common verb beginning with **m**. Type **make** to move on.

If you mistype a letter, type the highlighted character to continue. You can finish even if the ghost crosses first, or press <kbd>Esc</kbd> to exit.

### At the finish line

Review your time, words per minute (WPM), accuracy, and missed words. Select **Practice Mistakes** to revisit the sentences you missed without affecting your record. Your browser saves personal bests separately for each mode.

| Countdown | Speed Race results | English Race results |
| :---: | :---: | :---: |
| ![Countdown at two seconds before the race](docs/screenshots/countdown.png) | ![Speed Race finish with 45 WPM and 84% accuracy](docs/screenshots/speed-results.png) | ![English Race finish with eight phrases completed and six words to review](docs/screenshots/english-results.png) |

## Releases and packages

Download the site ZIP from the [latest release](https://github.com/yassine-mathlouthi/Learn-english/releases/latest). Extract it and serve the folder containing `index.html` at the root of a static web server.

To run the [Docker image](https://github.com/yassine-mathlouthi/Learn-english/pkgs/container/type-racing), use:

```sh
docker run --rm -p 8080:80 ghcr.io/yassine-mathlouthi/type-racing:latest
```

Open `http://localhost:8080` to play.

## Run locally

Type Racing uses React 19, TypeScript, and Vite. Install Node.js 22.12+ and npm, then run:

```sh
git clone https://github.com/yassine-mathlouthi/Learn-english.git
cd Learn-english
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

| Command | Purpose |
| --- | --- |
| `npm run check` | Check TypeScript types without generating files. |
| `npm run build` | Run the type check and build the production site in `dist/`. |
| `npm run preview` | Serve the production build locally after building. |

To add sentences or vocabulary clues, edit [src/content.ts](src/content.ts). The [race engine](src/engine.ts) handles typing progress and scoring, while [src/storage.ts](src/storage.ts) saves runs in the browser’s `localStorage`.

---

Built by [Yassine Mathlouthi](https://github.com/yassine-mathlouthi).
