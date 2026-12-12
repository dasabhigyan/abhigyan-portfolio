# CLAUDE.md — Abhigyan's 3D portfolio

## Project overview
One-page scroll-driven 3D portfolio for Abhigyan Das (college student; code, video, photo). Sections: Hero → Résumé → Works → Contact. A fixed 3D monkey character with cursor-following eyes/head and a scroll-driven orbiting camera. Design reference: about.senbuzy.com / github.com/dayinji/sen-3d-resume (experience and philosophy only; never copy its content, model or assets). Full context: `HANDOFF.md`. Technical notes: `docs/development-notes.md`.

## Technical architecture
- Everything lives in `index.html` (HTML + CSS + 3 inline script blocks). No build step, no bundler, no framework.
- Three.js **r128** (CDN) with GLTFLoader + meshopt decoder; GSAP 3.12.5 + ScrollTrigger; Lenis 1.1.18.
- One fixed canvas `#gl` behind the content; layers `#bg`, `#fade`, `#grade`, `#tone`, `#grain`.
- Model: `newmonkey.glb` is delivered as compressed hi/lo base64 files (`assets/models/compressed/`), loaded via the `ASSETS` map, with a runtime 2-bone rig and a vertex-shader eye/lid system driven by the embedded `ED` data.
- Camera: `window.__cam {az, el, zoom, sx, sy, dark}` written by GSAP, smoothed in the render loop around the head pivot.
- Face controller `face(dt,t)` exposes `window.__face`.

## Coding conventions
- Keep the single-file architecture; match existing style (compact vanilla JS, CSS custom properties in `:root`, existing class names).
- Unknown content is a visible placeholder (`.ph`, dashed underline). Never invent names, numbers, clients, reviews, links or achievements.
- Respect `prefers-reduced-motion` (GSAP `matchMedia`) and keep phones working.
- Prefer small targeted edits (Edit tool), not rewrites.

## Important restrictions (do not do without explicit request)
- Do NOT modify the monkey model, its textures/materials/identity, the loader, the `ED` eye data, the eye/head/blink code. If the model is re-compressed, `ED` becomes invalid.
- Do NOT use React / React Three Fiber. Do NOT upgrade Three.js (stay on r128), GSAP or Lenis.
- Do NOT redesign the hero (a redesign was reverted; copy in `backups/index.v14-hero.html`). Do NOT re-add the removed "Three ways I make things" or "About" sections.
- Do NOT change palette, typography, camera timings or scroll behaviour unless asked. Keep the works camera tween at position `.004` (a tween at time 0 breaks the hero at load).
- Do NOT copy the reference author's personal content, model or assets.
- Do NOT delete or overwrite `backups/` or the original files in the user's Downloads folder.

## Before editing
1. Read `HANDOFF.md` and the relevant part of `index.html` (grep first; the file is long and contains large base64 strings, so never print it whole).
2. State what you will change and which lines/sections it touches.
3. Save a copy to `backups/` before any large change.

## Preserve existing functionality
After each change, run the site on a static server, check desktop (1440×900) and phone (390×844), confirm no console errors/failed requests/horizontal overflow, and that the hero, scrolling, eye tracking, Résumé, Works and Contact still work. Report exactly which files/sections changed and confirm that nothing else did.

## Workflow
Work on ONE development task at a time, from the list in `HANDOFF.md` §11. Finish and verify it, report, then wait for the user's go-ahead before the next. For large tasks, explain the plan first. For inspection-only requests, change nothing and wait for approval.
