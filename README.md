# Gideon Ramot · Portfolio

![Home page of gideonrap.vercel.app](public/cover.jpg)

The source of my personal site, **[gideonrap.vercel.app](https://gideonrap.vercel.app)**.

I'm a software engineer in Jakarta, Indonesia, building full-stack business applications with Laravel, Vue and React. This site is where I play: a hand-written WebGL surface flows behind every page and reshapes itself as you move around.

## Highlights

- **A living WebGL background.** One raymarched surface, written directly in GLSL with no 3D library, sits behind the whole site. Each page has its own scene: the home page gently follows your cursor, the projects page drifts sideways with the carousel, and About and Contact fold the same surface into ordered patterns. Changing pages morphs the surface instead of swapping it.
- **Ripples on the projects carousel.** Switching projects sends a ripple across the surface, and each project tints the scene with its own accent colour.
- **A custom mark.** The G logo with its spark is drawn inline from a shared path, so it picks up the site's colours.
- **Something hidden on the home page.** Not everything there is decoration: if something looks like it could cast a spell, try it. ✨

## Tech stack

| Area | Tools |
|---|---|
| Framework | [Nuxt 3](https://nuxt.com) / Vue 3 |
| Graphics | WebGL 1 with hand-written GLSL shaders |
| Animation | [GSAP](https://gsap.com) (incl. Draggable / Inertia), AOS |
| Styling | SCSS, Bootstrap 5 grid & utilities |
| Icons | Font Awesome Free, self-hosted |
| Hosting | Vercel |

Project data lives in a JSON file and media in `public/`, so there's no CMS or external API to set up.

## Project structure

| Path | What's there |
|---|---|
| `composables/porto.json` | The projects shown in the carousel |
| `pages/` | Home, projects, About, Contact and the 404 page |
| `components/Hero.vue` | The WebGL background: per-page scenes, transitions, ripples |
| `shaders/hero/fragment.js` | The GLSL fragment shader that draws the surface |
| `composables/useTheme.js` | Colour themes and their shader settings |
| `utils/logo.js` | The logo's shapes, shared by the inline logo and the favicon |

### Adding a project

Add an entry to `composables/porto.json` and put its cover image (and an optional `.webm` preview) in `public/`:

```json
{
  "title": "Project name",
  "listed": true,
  "slug": "https://link-to-the-project",
  "type": "Experienced Project",
  "videoWebm": "/portN.webm",
  "cover": "/portN.png",
  "stack": [{"name": "Vue", "color": "green"}],
  "lead": "One or two sentences about what it does."
}
```

## Running it locally

Requires **Node.js 22.22+** and npm 10.6+.

```bash
npm install
npm run dev        # dev server with hot reload on http://localhost:3000
```

```bash
npm run build      # production build
npm run preview    # preview the production build
npm run generate   # static export
```

> **Windows:** start the dev server from a path with an upper-case drive letter (`C:\portfolio-web`, not `c:\portfolio-web`). With a lower-case drive letter, Nuxt 3.13 fails to resolve some internal modules and every page returns a 500 error. Some editors open folders that way, so `cd C:\...` first if you run into it.

## Credits

This site started from the open-source portfolio by [Marchant Web](https://marchantweb.com), and has since been reworked with my own content, logo, page-by-page WebGL behaviour, themes and project data. Thanks to its author for sharing it.

You're welcome to read the code and learn from it for your own creative site. Please don't publish it as your own portfolio or present yourself as me.
