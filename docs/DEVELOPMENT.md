# Development

Developer notes for Throw Your Hands in the Air. The product overview is in the [README](../README.md).

Static Vite + TypeScript, no framework, plain CSS. Tracking runs in the browser with MediaPipe Hand Landmarker: no backend, no API keys. The model and WASM are self-hosted, and they load only after the camera is turned on.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests: hand signals and game rules
npm run build      # static output in dist/
npm run format     # Prettier
npm run icons      # regenerate the favicon set
```

## Pages and routes

| Path                  | Page                             |
| --------------------- | -------------------------------- |
| `/`                   | Welcome                          |
| `/about`              | About, with a card for each game |
| `/canvas`             | Warm Up: Canvas                  |
| `/foggy-window`       | Foggy Window                     |
| `/sorting-game`       | Sorting Game                     |
| `/blooming-flowers`   | Blooming Flowers                 |
| `/my-eyes-follow-you` | My Eyes Follow You               |
| `/mesh-bag-marbles`   | Mesh Bag Marbles                 |

Old hash links (`#about`, `#window`, `#netbag` and so on) redirect to these paths. A game link opened before the camera is on shows the welcome page at that address, and the start button then opens that game. If the camera is blocked, the game opens in mouse mode. The camera is shared, so switching games never restarts it, and **stop camera** returns to the welcome page. The camera preview (bottom right, always 16:9, `--preview-w` in `src/style.css`) can be minimised.

## Testing without a camera

`?mock=1` replaces the camera with two scripted hands (open and close cycles, pinch, a slow vertical slide and an occasional swipe) running through the same signal pipeline. `?mock=idle` shows the simulated camera with no hands, which is handy for layout checks.

| Key or address | What it does                                                                   |
| -------------- | ------------------------------------------------------------------------------ |
| `D`            | Debug overlay: skeleton, fingertip ids 1-10, FPS, detection time, live signals |
| `1` to `6`     | Switch game (arrow keys also work inside the tabs)                             |
| `` ` ``        | Hidden developer menu with a game picker                                       |
| `?guide=1`     | The animated help guides and the pose sheet                                    |
| `?marbles=1`   | The marble design sheet                                                        |

## Search (SEO)

`src/routes.ts` lists every page with its title, description and old hash links. At build, `scripts/seo-plugin.ts` writes one prerendered HTML file per route (`about.html`, `canvas.html` and so on), each with its own title, description, canonical, Open Graph and Twitter tags, JSON-LD (WebApplication with its author), the right visible page, exactly one `<h1>` and a `<noscript>` note. `vercel.json` rewrites the clean paths to those files, and unknown paths get `public/404.html` with a real 404. `cleanUrls` is off on purpose, so the Google Search Console file in `public/` is served at its exact address. A production build also rewrites `public/sitemap.xml` with the build date.

`public/og.png` (1200 x 630) is drawn by `scripts/og-image.html`: run `npm run dev` and `node scripts/og-receiver.mjs`, open `/scripts/og-image.html` and press the button.

## Theme and icons

Colours and fonts are CSS variables at the top of `src/style.css` (`--bg`, `--ink`, `--orange`, `--blue`). Fonts are in `public/fonts`. The favicon set (`public/favicon.*`, `apple-touch-icon.png`, `icon-*.png`, `site.webmanifest`) is generated from those colours with `npm run icons`, and the files are committed.

## Hand signals (`src/hands.ts`)

Framework-free and unit-tested. Feed it mirrored detections and a clock:

```ts
const signals = new HandSignals();
signals.update(detections /* RawHand[] or null */, nowSeconds, cameraAspect);
signals.left.state / signals.right.state; // HandState
signals.tenFingers(); // fingertips with stable ids 1-10
signals.on('pinchStart' | 'pinchEnd' | 'fingerCount' | 'swipe', handler);
```

Each `HandState` has 21 One-Euro-smoothed landmarks, five fingertips, per-finger
`extended` (with hysteresis), `pinching` / `pinchDistance`, `openness` (0 fist to 1
palm), `palm`, `scale`, `velocity`, and `present` (a hand is kept for 150 ms after
the last detection before it counts as lost). All coordinates are normalised 0-1
and mirrored, so the display behaves like a mirror. Left and right labels are
swapped to match the mirroring. Fingertip ids: left hand 1-5, right hand 6-10,
thumb to pinky.

## Add a game

1. Create `src/scenes/my-game/index.ts` implementing `Scene` from `src/scene.ts`:

   ```ts
   export class MyScene implements Scene {
     readonly help = 'One or two lines for the help card.';
     init(ctx: SceneContext) {} // canvas, overlay div, hands, host
     update(hands: HandSignals, dt: number) {} // dt in seconds
     draw(g: CanvasRenderingContext2D) {} // canvas is cleared, in CSS pixels
     dispose() {} // remove listeners and DOM
   }
   ```

2. Register it in `src/scenes/index.ts` and add its page in `src/routes.ts`, using the same `id`. Add a rewrite and a redirect for it in `vercel.json`, its card title lines in `scripts/seo-plugin.ts` and a preview in `src/about/previews.ts`.
3. Use `ctx.toScreen(x, y)` to turn hand coordinates into canvas pixels. Put DOM UI in `ctx.overlay`. The camera is owned by the app: read `ctx.host.tracking` and `ctx.previewRect()` to lay out around the preview.

## Mesh Bag Marbles (`/mesh-bag-marbles`)

A hanging orange mesh bag that holds 0 to 25 balls. The bag lengthens and bulges to
match the count, swings from its hook like a pendulum, and the balls slosh inside.
Open it with key `6`, the developer menu or `/mesh-bag-marbles` (add `?mock=1` to drive it
with simulated hands).

**Mouse, touch and keyboard (always on)**

| Input                                               | Action                                                                                                                                                                                                                     |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Drag the hanger or the top of the bag               | Move the hook; the bag swings                                                                                                                                                                                              |
| `ArrowUp` / `+` / mouse wheel up / **+** button     | Add a ball                                                                                                                                                                                                                 |
| `ArrowDown` / `-` / mouse wheel down / **−** button | Remove a ball                                                                                                                                                                                                              |
| `M` or the marbles / fruit toggle                   | Switch ball set                                                                                                                                                                                                            |
| `?` button (hover or click)                         | Animated help card (looping hand-skeleton guides in `src/guide/`); it opens by itself the first time each scene is shown (15 s), `Esc`, the x or a click outside closes it. `?guide=1` shows the guides and the pose sheet |

**Hands** (whenever the camera is on)

| Gesture                                            | Action                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open hand, raise or lower                          | Dial: after the hand has been open and steady for 300 ms, raising or lowering the palm changes the count from where it is (palm travel of a full frame height spans 0 to 25), smoothed, at most 3 balls per second. If both hands are open the right one wins. Closing the hand locks the value; losing the hand holds it |
| Fist (openness below 0.25 for 120 ms), either hand | Grab: the hook follows the fist. Opening the hand (above 0.5) releases; the hook stays where it is                                                                                                                                                                                                                        |
| Fast open-hand swipe left or right                 | Gust of wind                                                                                                                                                                                                                                                                                                              |

The shared camera preview (bottom right) shows the skeleton and fingertips.

**Tuning.** Colours are the CSS variables in `src/style.css`. Every physics and control number
lives in the one `TUNING` block in `src/scenes/mesh/tuning.ts`;
`RELEASE_MODE` in `src/scenes/mesh/index.ts` switches between the hook staying put
and springing back to the top centre. The physics is plain Verlet (no library) and is
unit-tested headless: `npm test`.

## Foggy Window (`/foggy-window`)

A fogged window over a photo. An open palm wipes wide, one extended finger draws a thin line (both hands at once); the mouse drags to wipe and Shift draws thin. Wiped glass fogs over again in about 20 seconds, with condensation beads, edge beads and now and then a drip. `F` or **Fog it up** re-fogs everything; `B` / `Shift+B` or the options on the left switch the photo (Neon city, Nature, Calm city), shown cover-fit and centred. The photos are `public/backgrounds/neon-city.webp`, `nature.webp` and `calm-city.webp`; any other `.jpg`, `.jpeg` or `.webp` you drop in that folder becomes an extra option after restarting `npm run dev` (or rebuilding). The fog lightening is tuned per photo (`fog` in `src/scenes/window/backgrounds.ts`). The code is in `src/scenes/window/`: the mask, fog layer, beads and drips are in `fog.ts`.

## Sorting Game (`/sorting-game`)

An endless game: marbles float down from a chute, and you put each one on the shelf that has the same marble. Each shelf shows one design as a label marble below it, centred; only designs that are on a shelf drop, and the three shelf designs always look clearly different (they come from different groups in `DESIGN_GROUPS`). Pinch thumb and index near the marble to grab it; once held it stays held until the fingers are clearly open for 200 ms, and a lost hand is waited out for 600 ms. Release anywhere in a shelf's tall drop zone and the right marble slides into the next free slot (5 per shelf); a different design bounces off and costs a life. With the mouse, click a marble to pick it up and click again to place it. A marble that reaches the floor also costs a life; you have 5, and the game runs until they are gone. A full shelf pays +5, clears and takes a new design. The pace stays flat for the first 10 points, then rises a level every 5 points (about 10% faster, with a shorter gap), up to 2.5 times the starting speed; from 30 points two marbles can be in the air, and from 60 three. The first game's first marble falls extra slowly with hints. The best score is kept in `localStorage`. Every tuning number is in the `TUNING` block at the top of `src/scenes/sort/game.ts`; the game logic has no DOM and is played by a bot in `game.test.ts`. The marble drawing is shared with Mesh Bag in `src/shared/marbles.ts`.

## My Eyes Follow You (`/my-eyes-follow-you`)

A girl whose eyes follow your hands (`src/scenes/eyes/`). Her pupils follow the palm of the nearest hand, smoothed. With two hands each eye follows a different one, crossed over, so she goes cross-eyed. She blinks every 3 to 6 seconds with a lid in her skin colour, looks slowly around when no hand is in view, and gives a small jump when a hand comes very close. With no camera the eyes follow the mouse and a click startles her. The whole girl (`public/characters/body.svg`) is the only view; her head tilts slightly toward the hand. The picture is exported from the Figma file; the animated layers are the SVG ids `pupil-left` and `pupil-right`. The tuning numbers are the `TUNING` block in `src/scenes/eyes/look.ts`.

## Blooming Flowers (`/blooming-flowers`)

Five vases on a ledge, each holding a different plant, all drawn in code (`src/scenes/bloom/vases.ts`): a tall cylinder with berry branches, a round belly with wavy lines and a big cup flower, a ribbed vase with tulips, a checkerboard pot with pom flowers, and a small bowl with a trumpet flower. Colours are mainly the app's orange, blue and cream, with pink, lilac, olive and lime accents; shapes are flat with wobbly edges, some fills are printed slightly off-register, and a speckle grain covers everything. Each plant has a bloom value from 0 (closed buds, folded leaves) to 1 (flowers open, leaves spread, berries popped out). Only the horizontal position of a palm matters: the nearest vase blooms fully and its neighbours to about 0.3; a vase you move away from closes again over 1.5 s. Both hands work at once. Pinching over a vase keeps it open (with a small wiggle) and pinching again releases it. When all 5 are kept open the plants sway together and a **Reset** button appears. With no camera, hovering blooms and a click keeps a vase. The rules and numbers are in `src/scenes/bloom/logic.ts` (the `TUNING` block, unit-tested). The vases stand close together, and the whole row scales to fit a phone.

## Notes

- Detection runs once per new video frame inside `requestAnimationFrame`, pauses
  when the tab is hidden, and `devicePixelRatio` is capped at 2.
- `public/models/hand_landmarker.task` is the official float16 model. The WASM files
  are copied from `node_modules` into `public/wasm` on `npm install` and before each build.
