# Portfolio 2025 - Imam Bahy Putra Susetyo

The personal site of Imam Bahy Putra Susetyo, a fullstack web developer from Indonesia. It is built like a record: the career is a set of records in a small vinyl studio you can walk through, and the home page is one scroll in six sections, drawn in blue line art on paper.

Live site: [portfolio-2025-ten-nu.vercel.app](https://portfolio-2025-ten-nu.vercel.app/)

## What's on the site

### The home page

1. **Hero**: the name drops in letter by letter, the role rides a blue band, and a hand-drawn face draws itself line by line.
2. **Vinyl Studio**: a 3D preview of the studio. The camera glides past the record shelves while the section holds, and the last caption opens the full studio.
3. **Stack**: the tech stack as the liner notes on the back of a sleeve. The credits roll past a reading line, and pointing at a tool shows where it shipped.
4. **Exhibition**: a wall that slides past sideways, waiting for the projects. Abstract paintings hold the spots for now.
5. **Stage**: a night stage in 3D with a Spotify setlist. While a song plays, the beams open, the screen goes on air, the crowd jumps and confetti drops.
6. **Booking**: the call to action and the email, with a backstage pass on a lanyard that swings like a pendulum.

A large section number moves through the page with the scroll. Between sections it melts into a worm, crawls across the screen and sets again as the next number. Jumping several sections at once (back to top, a menu link) goes straight to the number you land on.

### The studio (`/studio`)

A first-person room where each study and project is a record on the shelves:

- Walk with WASD or the left thumb, and look around with the mouse or by dragging.
- Aim at a record and press E, click or tap: it goes on the turntable, its song plays through Spotify, and its story slides in.
- Almost everything else does something. The lamps switch, the window opens onto a waterfall, the chairs seat you, the ukulele strums, and the laptop drops you into a CCTV feed of the room.
- The sounds are all made in code with the Web Audio API, so there are no sound files.
- The front door takes you back to the home page.

### Other details

- **Two themes:** Paper (blue on cream) and Negative (cream on blue), switched from the header and remembered between visits. In Negative mode the studio turns to night.
- **First-visit loader:** a count from 00 to 100 on the first page of a session. It waits for the fonts and the page to load, then the panel lifts and the hero starts.
- **Studio loader:** `/studio` uses the same panel, which counts the 3D models and textures as they load and opens once the room is ready.
- **Reduced motion:** with reduced motion turned on, the first-visit loader and the scroll animations are skipped, and the studio loader fades out instead of lifting.

## Performance

The 3D scenes are heavy (about 10 MB of models and textures), so the home page loads them in stages:

- **On first load:** only the hero. three.js and the room are not part of the initial page.
- **After the loader opens:** the studio's files download into the browser cache in idle time, without being processed. Nothing runs on the main thread while the hero animates.
- **On the first scroll, or a few seconds after the intro:** the studio and stage scenes are built, and each one draws its first frame off screen so it is ready before it scrolls into view.
- **Images and textures:** the exhibition paintings load lazily (eagerly after the intro). Textures are WebP, and `/assets` is served with long cache headers.
- **Animation setup:** each section's animations are set up in their own task, which keeps Total Blocking Time low.
- **Spotify:** on the home page the stage's player loads with the stage. In the studio it loads on the first click, tap or key press, so its cookies don't come with just opening `/studio`.

## Tech

- [Next.js](https://nextjs.org/) 15 (App Router), React 19, TypeScript
- [GSAP](https://gsap.com/) 3.13: ScrollTrigger, ScrollSmoother, SplitText, MorphSVG, DrawSVG
- [three.js](https://threejs.org/) with [React Three Fiber](https://r3f.docs.pmnd.rs/) and [drei](https://drei.docs.pmnd.rs/)
- Tailwind CSS 4 and plain CSS (`src/app/globals.css`)
- Fonts from Google Fonts through `next/font`: Bagel Fat One (headings), Inter Tight (body), JetBrains Mono (labels)
- Spotify iFrame API for the music
- Deployed on Vercel

## Getting started

You need Node.js 18.18 or newer.

```bash
git clone https://github.com/imambahy/portfolio-2025.git
cd portfolio-2025
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```

## Project structure

```
src/
├── app/
│   ├── page.tsx              # the home page
│   ├── studio/page.tsx       # the first-person studio
│   ├── layout.tsx            # fonts, metadata, theme and loader scripts
│   ├── globals.css           # all styles
│   ├── opengraph-image.tsx   # generated social image
│   ├── robots.ts, sitemap.ts
│   └── components/
│       ├── sections/         # Hero, StudioPreview, Stack, Exhibition, Stage, Footer
│       ├── studio/           # the 3D room, the walk controls, the player, the loader
│       ├── stage/            # the 3D stage
│       ├── Loader.tsx        # first-visit loader
│       ├── SectionLine.tsx   # the moving section number
│       └── Header.tsx, Rails.tsx, SmoothScroll.tsx, FaceDoodle.tsx
├── data/                     # projects, education, records, songs, stack, paintings
└── lib/                      # GSAP setup, intro timing, site facts
public/assets/
├── studio/                   # models, textures and HDRIs for the studio
└── art/                      # the exhibition paintings
```

To change the content, edit the files in `src/data/`. Each record in the studio comes from `projects.ts` and `education.ts`, and each record's song is listed in `songs.ts`.

## Credits

- **Models, textures and HDRIs:** [Poly Haven](https://polyhaven.com/), CC0. The full list is in `public/assets/studio/LICENSE-polyhaven.txt`.
- **Rigged person and animations:** [Adobe Mixamo](https://www.mixamo.com/), used under Mixamo's terms. Not licensed for reuse as a standalone asset (see `public/assets/studio/person/LICENSE-mixamo.txt`).
- **Exhibition paintings:** generated for this site.

## License

The code is MIT licensed. The assets under `public/assets` keep their own terms, listed above.

---

Built by Imam Bahy Putra Susetyo
