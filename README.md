# Cold Feet

[Play Cold Feet](https://coldfeet.yashvishnoi.me/)

**Five snowmen, one endless trail. How far can you run under the northern lights?**

![Next.js](https://img.shields.io/badge/Next.js-16-111827)
![JavaScript](https://img.shields.io/badge/JavaScript-ESModules-f7df1e)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0e7490)
![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-e34f26)
![Web Audio API](https://img.shields.io/badge/Web_Audio-API-5846b0)
[![MIT License](https://img.shields.io/badge/License-MIT-15803d)](LICENSE)

Cold Feet is an open-source Christmas endless runner inspired by Chrome Dino. Pick a snowman, jump the gaps and duck beneath flying ornaments. The game fills your browser on PC, tablet and phone in both portrait and landscape.

## Features

- **Score sharing.** Share your personal best from the lobby or your latest score from Game Over. Share a 1080 × 1080 PNG through the device share sheet where supported, or download the image to attach to a post or message.

- **Christmas flybys.** Watch for a waving Santa, a sleigh full of gifts and three galloping reindeer. Your snowman waves back while running. The team stays above the obstacle lane.

- **3D lobby.** Select one of five snowmen and choose your starting difficulty. Drag the snowman to turn it or tap to shake off snow. Pick Wave, Hop, Spin or Dance to perform a specific trick. Weather, time, festive day and wind settings carry into the run. Pause and choose Lobby to change them.
- **Five difficulty levels.** Every 125 points you advance from Flurry through Snowfall, Whiteout and Blizzard to Polar Storm. Gaps between hazards shrink and speed climbs to 1.85× at 800 effective points, including 125 for each starting level above Flurry.
- **Snowball physics.** Faster crashes scatter pieces farther. Fall into a hole and your snowman has time for one last wisecrack.

- **One continuous scene.** The title and picker slide away as your snowman runs into the same moving landscape.
- **Edge-to-edge play.** The canvas follows the visible viewport. Controls respect screen cutouts and the home indicator.
- **Snow underfoot.** Strides leave compressed tracks and kick up clumps. Sliding throws a wake of powder, and landing sends snow in both directions.
- **Changing skies.** Daylight turns pink and lavender, then gives way to stars and shimmering auroras.
- **Responsive jumps.** Hold for extra height. A short input buffer and a little grace at the lip of a hole soften close calls.
- **Web Audio.** An original local winter loop plays alongside procedural crunches, swooshes and bell effects. Music and effects have separate toggles.
- **Local saves.** Your best completed run, outfit and sound preferences stay in this browser. Switching tabs pauses an active run.

## Playable snowmen

All five use the same movement and collision rules.

| Snowman | Outfit |
| --- | --- |
| Classic Frosty | Holly-trimmed top hat, red scarf and coal buttons |
| Santa Snowman | Santa cap, green scarf, rosy cheeks and gold buckle |
| Cozy Beanie | Teal pom-pom hat, earmuffs and mustard scarf |
| Arctic Explorer | Frost-blue hood, goggles, orange scarf and backpack |
| Fancy Gent | Bowler, monocle, striped bow tie and gold buttons |

## Obstacles and controls

**Jump** over holes, single or paired pines, decorated trees, collapsed snowmen, presents, candy canes, stumps and ice rocks. **Duck** under swooping owls, ornaments and icicles from Whiteout onward.

| Action | Desktop keyboard and mouse | Mobile touch and gestures |
| --- | --- | --- |
| Start | Start or Space | Tap Start |
| Jump | Space, ↑, W or primary mouse button | Tap the scene or Jump |
| Jump higher | Hold the jump input | Press and hold |
| Slide | Hold ↓ or S | Swipe down or hold Duck |
| Pause and resume | P, Esc or on-screen control | Pause and Resume |
| Restart after a crash | R, Space or Play Again | Tap Play Again |
| Change outfit | Select a portrait before a run | Tap a portrait |
| Toggle audio | Music and speaker buttons | Tap either sound control |

## Tech stack

Next.js App Router, React, JavaScript/JSX and Tailwind CSS power the interface. Canvas 2D and `requestAnimationFrame` handle the world outside React state. Web Audio handles playback and synthesis. Three.js renders the articulated character in a small transparent WebGL 2 canvas. A procedural 2D snowman takes over on devices without WebGL 2.

## Project structure

```text
public/
  cold-feet.svg             Cold Feet logo
  alpine.webp               Winter landscape
  snow-cursor.svg           Desktop cursor
  burst.wav                 Short collision yelp
  plunge.wav                Receding fall scream
  winter.wav                Original instrumental loop
src/
  app/
    layout.js               Metadata and mobile viewport
    globals.css             Safe areas, full-screen layout and overlays
    page.js                 Game entry point
  components/game/
    ColdFeetGame.jsx       Canvas lifecycle, input and frame loop
    ShareScore.jsx          Score image preview, sharing and download
    GameUI.jsx              Logo, picker, HUD and menus
  lib/game/
    constants.js            Physics, palettes, outfits and dimensions
    character.js            Three.js rendering and animation
    model.js                Articulated geometry and outfits
    santa.js                Sleigh timing and animated reindeer
    showcase.js             Rotation, snow clumps and lobby tricks
    settings.js             Lobby options and difficulty offsets
    environment.js          Weather, lighting and holiday effects
    difficulty.js           Level progression and spawn timing
    impact.js               Crash particles and reactions
    engine.js               Simulation, collisions and particles
    renderer.js             Landscape, weather and scene composition
    shapes.js               Shared Canvas drawing primitives
    snowmen.js              Character poses, clothing and scarf motion
    obstacles.js            Ground and airborne artwork
    audio.js                Web Audio playback and synthesized effects
    storage.js              Browser preferences and personal best
LICENSE                     MIT license
README.md                   Project guide
```

## Getting started

Use Node.js 22 LTS or newer and npm.

```bash
git clone https://github.com/YashVishnoi47/Cold-Feet.git
cd Cold-Feet
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). Sound starts after your first interaction.

### Test on a phone

Connect both devices to the same trusted Wi-Fi network. Stop the local server and run `npm run dev -- --hostname 0.0.0.0`. Open the Network URL printed by Next.js on your phone, using the computer's LAN address and port 3000. Try rotating during a run, switching apps, and holding each thumb control.

### Production and Vercel

```bash
npm run build
npm start
```

Push the repository to GitHub and [import it into Vercel](https://vercel.com/new). Choose the project root, keep the Next.js preset and deploy. No database, environment variables or audio service is needed at runtime.

## Extending Cold Feet

- **Sixth snowman** — Append a name and scarf color to `variants` in `src/lib/game/constants.js`. Add the matching hat and accessories in `model.js` and in `snowmen.js` for the portrait and fallback. Append entries to preserve saved outfit indices.
- **New hazard** — Define its width and height in `constants.js`, draw it in `obstacles.js` relative to the bottom center, and include it in the appropriate spawn pool in `difficulty.js`. Check that a tap, held jump or slide can clear it on narrow screens at top speed.
- **Contributions** — Keep changes focused, run `npm run build` and describe the devices and orientations you tested in your pull request.

## License

Released under the [MIT License](LICENSE).

## Author and credits

Barlow and Barlow Condensed are bundled locally under the [SIL Open Font License](public/fonts/LICENSE).

Designed and built by [Yash Vishnoi](https://yashvishnoi.me) for Christmas 2026. Inspired by Chrome Dino. The alpine backdrop was generated with OpenAI image generation. The character reactions and instrumental loop were generated with OpenAI Sound.
