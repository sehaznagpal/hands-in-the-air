# Throw Your Hands in the Air

Six webcam toys you play with your bare hands, right in the browser, with nothing recorded or uploaded.

**Live:** https://hands-in-the-air.vercel.app · **Built by:** [Sehaz Nagpal](https://sehaznagpal.vercel.app)

![Blooming Flowers: five patterned vases on a ledge with every plant in bloom](docs/screenshot.jpg)

## Why I built it

I made this to play with what hands can do on a screen, and built it with the help of AI.

## What it does

- **Warm Up: Canvas:** every fingertip paints a trail.
- **Foggy Window:** wipe a fogged window clear with your palm, or draw on it with one finger.
- **Sorting Game:** pinch falling marbles and drop each one on its matching shelf.
- **Blooming Flowers:** move your hand along a row of vases and watch the plants open.
- **My Eyes Follow You:** a girl watches your hands, and goes cross-eyed if you show her two.
- **Mesh Bag Marbles:** raise your hand to fill a hanging bag, then grab it and swing it.

![The About page, with a moving preview card for each of the six games](docs/games.jpg)

## Design decisions

- **A blocked camera is not a dead end:** five of the six games also work with a mouse. The trade-off is designing and testing a second way to play each one. The warm up still needs the camera.
- **Forgiving grabs:** in the Sorting Game a held marble stays held through tracking flickers, and is only dropped once your fingers are clearly open. Letting go feels a touch slower, but marbles do not fall by accident.
- **Nothing leaves your computer:** there is no backend, and the hand model loads only after the camera is on. The first visit stays light, at the cost of a short wait when the camera starts.
- **Help in place of a tutorial:** each game's help card opens by itself the first time, with short animated guides in most games, and then stays out of the way.

## What I'd measure

The share of visitors who turn the camera on and then try a second game. The site has no analytics yet.

## What I'd do differently

Test with real people and phones earlier, especially how hard each game feels.

## Built with

TypeScript, Vite, Canvas 2D and Google's MediaPipe Hand Landmarker, with no UI framework, deployed on Vercel. Built with AI assistance (Claude Code).

## Run it locally

```bash
npm install
npm run dev
```

No camera? Open `http://localhost:5173/?mock=1` for simulated hands. Everything else is in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## License

The code is [MIT licensed](LICENSE). The license does not cover the fonts in `public/fonts` (Atelier by Imoodev, Clash Grotesk by Indian Type Foundry), the photos in `public/backgrounds` and `public/about`, the character artwork in `public/characters` or the social image `public/og.png`. The MediaPipe model in `public/models` is Google's and keeps its own license.
