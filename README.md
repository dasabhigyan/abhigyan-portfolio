# Abhigyan: 3D scroll portfolio

A one-page, scroll-driven 3D portfolio by **Abhigyan Das**, a college student who writes code and edits video and photos.

**Live site: [techabhigyan.vercel.app](https://techabhigyan.vercel.app)**

A 3D monkey stays with you down the page. Its eyes and head follow your cursor while the camera moves around it as you scroll.

![The first page of the portfolio: a 3D monkey in orange glasses behind the heading "About Abhigyan"](docs/preview.jpg)

## What's on the page

| Section | What it shows |
|---|---|
| **Hero** | A short introduction in front of the 3D monkey. |
| **Résumé** | Education, experience and projects. The camera moves into the face, around to the side and then behind the head as you scroll. |
| **Works** | Three columns that slide sideways: Creative work, Content creation and Project. |
| **Contact** | Email and social links, with the monkey in its own frame. |

## Features

- **Living 3D character:** the eyes and head follow the cursor. The monkey also blinks, nods and looks around by itself.
- **Scroll-driven camera:** zoom, orbit and lighting are tied to the scroll position, in both directions.
- **Videos inside the page:** click *Music Video* or *Store Promo* to play it in the image frame. Click again to stop. It pauses when you scroll away.
- **Two-step loading:** a light version of the monkey appears first. On desktop, the detailed version replaces it once you stop scrolling.
- **Works on phones:** the layout adapts, and phones only download the light model.
- **Reduced motion:** the scroll animations are turned off for visitors who ask their device for less motion.

## Built with

| Tool | Used for |
|---|---|
| HTML, CSS and JavaScript | The whole site, in one file with no framework |
| [Three.js](https://threejs.org) r128 | 3D rendering |
| [GSAP](https://gsap.com) 3.12.5 + ScrollTrigger | Scroll animations |
| [Lenis](https://github.com/darkroomengineering/lenis) 1.1.18 | Smooth scrolling |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) decoder | Unpacking the compressed 3D model |
| Google Fonts | Gaegu, Cormorant Garamond, Nunito, Instrument Serif and Geist |

The libraries and fonts load from public CDNs, so there is nothing to install and no build step.

## Run it on your computer

You need [Git](https://git-scm.com) and [Python 3](https://www.python.org). Any other static file server also works.

```bash
git clone https://github.com/dasabhigyan/abhigyan-portfolio.git
cd abhigyan-portfolio
python -m http.server 8000
```

Then open <http://localhost:8000>.

Opening `index.html` by double-clicking won't show the monkey, because browsers block the page from loading the model file that way.

## Project structure

```
abhigyan-portfolio/
├── index.html              The whole site: HTML, CSS and JavaScript
├── assets/
│   ├── icons/              Browser tab and phone home screen icons
│   ├── images/             Works photos and character reference images
│   ├── models/
│   │   ├── newmonkey.glb   Original 3D model (about 51 MB, not loaded by the site)
│   │   └── compressed/     The light and detailed models the site loads
│   └── videos/             Music video and store promo
├── docs/                   Technical notes and the preview image
├── backups/                Earlier versions of index.html
├── CLAUDE.md               Project rules for the Claude Code assistant
└── .vercelignore           Files that are not published to the website
```

## How it works

1. **Loading:** `index.html` downloads the light model and shows it. The Works photos wait until then, or until you get close to that section, so they don't slow the first page down. Desktop browsers then fetch the detailed model.
2. **Rigging:** the model file has no skeleton. The page adds two bones (spine and head) when it loads.
3. **Eyes:** a small shader change rotates only the points that belong to the eyeballs and eyelids. The list of points is stored in `index.html` and matches these exact model files. If a model is compressed again, the list must be rebuilt.
4. **Camera:** the Hero, Résumé and Works sections each have their own camera values. Only the section on screen controls the camera, so the sections can't override each other.

More detail is in [docs/development-notes.md](docs/development-notes.md).

## Change the content

All the text is in `index.html`.

| To change | Look for |
|---|---|
| Introduction | `class="hero"` |
| Résumé entries | `class="r-item"` |
| Works columns | `class="w-col"` |
| Works photos | `data-src="assets/images/…"` |
| Videos | `data-play` links to `assets/videos/…` |
| Contact links | `class="contact__lines"` |

For videos, use `.mp4` files with H.264 video, which plays in nearly every browser.

## Put it online

The live site is hosted on [Vercel](https://vercel.com). The site is static, so any static host works. To set up your own copy on Vercel:

1. Choose **Add New… → Project** and import this repository.
2. Set **Framework Preset** to **Other**. Leave the build and output settings as they are.
3. Click **Deploy**.

After that, every push to `main` updates the site.

## Credits

- Portfolio by **Abhigyan Das**
- The scroll experience was inspired by [about.senbuzy.com](https://about.senbuzy.com) ([source](https://github.com/dayinji/sen-3d-resume)). None of its content, model or assets are used here.
- Built with help from [Claude Code](https://claude.com/claude-code)

## Contact

[GitHub](https://github.com/dasabhigyan) · [Instagram](https://www.instagram.com/abhiicapture) · [LinkedIn](https://www.linkedin.com/in/abhigyan-das-453031409/)
